import base64
import io
import ipaddress
import logging
import os
import posixpath
import re
import socket
import struct
import tempfile
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from typing import Iterable, List
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup
from langchain_core.documents import Document
from langchain_community.document_loaders import Docx2txtLoader, PyPDFLoader, TextLoader

logger = logging.getLogger(__name__)

IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
IMAGE_MIME_TYPES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
}
PRESENTATION_EXTENSIONS = {".ppt", ".pptx"}
SUPPORTED_EXTENSIONS = {".pdf", ".txt", ".docx", *PRESENTATION_EXTENSIONS, *IMAGE_EXTENSIONS}
MAX_UPLOAD_BYTES = 50 * 1024 * 1024
MAX_PPTX_UNCOMPRESSED_BYTES = 100 * 1024 * 1024
MAX_URL_BYTES = 5 * 1024 * 1024
MAX_REDIRECTS = 5
GEMINI_OCR_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash"]

_PPTX_NS = {
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}
_OLE2_MAGIC = b"\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1"
_FREE_SECT = 0xFFFFFFFF
_END_OF_CHAIN = 0xFFFFFFFE
_FAT_SECT = 0xFFFFFFFD
_DIFAT_SECT = 0xFFFFFFFC
_NO_STREAM = 0xFFFFFFFF


def extract_text_with_gemini_vision(
    image_bytes: bytes,
    mime_type: str = "image/png",
    file_name: str = "image",
) -> str:
    """
    Extract text, tables, and visual diagram descriptions from an image
    using Google Gemini Vision multimodal models.
    """
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        logger.warning(f"GOOGLE_API_KEY not set; skipping OCR for {file_name}")
        return ""

    if not image_bytes:
        return ""

    from langchain_google_genai import ChatGoogleGenerativeAI
    from langchain_core.messages import HumanMessage

    b64_img = base64.b64encode(image_bytes).decode("utf-8")
    data_uri = f"data:{mime_type};base64,{b64_img}"

    prompt_text = (
        "You are an advanced OCR and document understanding engine.\n"
        "Analyze this image thoroughly and extract all textual and structural information:\n"
        "1. Transcribe all printed, handwritten, or scanned text accurately and verbatim.\n"
        "2. Format all tables cleanly as Markdown tables (| Column | Column |).\n"
        "3. Describe any diagrams, charts, graphs, flowcharts, or infographics in detail within [Diagram: ...] brackets, capturing all labels, data points, flows, and relationships.\n"
        "4. Preserve reading order and section headers (using markdown headings #, ##, etc.).\n"
        "Output ONLY the extracted content. Do not include conversational remarks or preambles."
    )

    message = HumanMessage(
        content=[
            {"type": "text", "text": prompt_text},
            {"type": "image_url", "image_url": {"url": data_uri}},
        ]
    )

    last_error = None
    for model_name in GEMINI_OCR_MODELS:
        try:
            llm = ChatGoogleGenerativeAI(
                model=model_name,
                google_api_key=api_key,
                temperature=0.0,
            )
            response = llm.invoke([message])
            raw_content = response.content

            if isinstance(raw_content, list):
                extracted = "\n".join(
                    part.get("text", "") if isinstance(part, dict) else str(part)
                    for part in raw_content
                ).strip()
            else:
                extracted = str(raw_content).strip()

            if extracted:
                return extracted
        except Exception as exc:
            last_error = exc
            logger.warning(f"Gemini OCR model {model_name} failed for {file_name}: {exc}")

    if last_error:
        logger.error(f"All Gemini Vision OCR attempts failed for {file_name}: {last_error}")
    return ""


def _safe_suffix(name: str) -> str:
    suffix = Path(name or "").suffix.lower()
    if suffix not in SUPPORTED_EXTENSIONS:
        raise ValueError(f"Unsupported file type: {suffix or 'unknown'}")
    return suffix


def _ocr_pdf_scanned_pages(pdf_path: Path, file_name: str, existing_docs: List[Document]) -> List[Document]:
    """
    Check if PDF pages are scanned or have minimal text (< 30 characters).
    For any such page, render as PNG via PyMuPDF (fitz) and run Gemini Vision OCR.
    """
    try:
        import fitz  # PyMuPDF
    except ImportError:
        logger.warning("PyMuPDF (fitz) is not installed; scanned PDF OCR fallback unavailable")
        return [doc for doc in existing_docs if str(getattr(doc, "page_content", "") or "").strip()]

    try:
        pdf_doc = fitz.open(str(pdf_path))
    except Exception as exc:
        logger.warning(f"Could not open PDF with PyMuPDF for OCR fallback: {exc}")
        return [doc for doc in existing_docs if str(getattr(doc, "page_content", "") or "").strip()]

    # Map existing doc page content by page index if available
    existing_by_page: dict[int, Document] = {}
    for d in existing_docs:
        page_idx = d.metadata.get("page")
        if isinstance(page_idx, int):
            existing_by_page[page_idx] = d

    final_docs: List[Document] = []
    num_pages = len(pdf_doc)

    for page_idx in range(num_pages):
        existing_doc = existing_by_page.get(page_idx)
        text = (existing_doc.page_content if existing_doc else "").strip()

        # If digital text is missing or very sparse (< 30 chars), perform OCR
        if len(text) < 30:
            try:
                page = pdf_doc.load_page(page_idx)
                pix = page.get_pixmap(dpi=150)
                img_bytes = pix.tobytes("png")
                ocr_text = extract_text_with_gemini_vision(
                    image_bytes=img_bytes,
                    mime_type="image/png",
                    file_name=f"{file_name}#page={page_idx + 1}",
                )
                if ocr_text:
                    # If there was a little bit of text before, combine; otherwise use OCR text
                    combined = f"{text}\n\n{ocr_text}".strip() if text else ocr_text
                    final_docs.append(
                        Document(
                            page_content=combined,
                            metadata={
                                "source": file_name,
                                "source_type": "upload",
                                "page": page_idx,
                                "ocr_applied": True,
                            },
                        )
                    )
                    continue
            except Exception as exc:
                logger.warning(f"Failed to OCR PDF page {page_idx + 1} of {file_name}: {exc}")

        if existing_doc and text:
            meta = dict(existing_doc.metadata or {})
            meta["source"] = file_name
            meta["source_type"] = "upload"
            meta["page"] = page_idx
            existing_doc.metadata = meta
            final_docs.append(existing_doc)

    pdf_doc.close()
    return final_docs


def _safe_parse_xml(raw_bytes: bytes):
    try:
        from lxml import etree as lxml_etree
        parser = lxml_etree.XMLParser(resolve_entities=False, no_network=True, huge_tree=False)
        return lxml_etree.fromstring(raw_bytes, parser=parser)
    except ImportError:
        return ET.fromstring(raw_bytes)


def _local_tag(elem) -> str:
    tag = str(getattr(elem, "tag", "") or "")
    return tag.rsplit("}", 1)[-1] if "}" in tag else tag


def _extract_paragraph_text(p_elem) -> str:
    parts: list[str] = []
    for child in p_elem.iter():
        name = _local_tag(child)
        if name == "t" and child.text:
            parts.append(child.text)
        elif name == "br":
            parts.append("\n")
        elif name == "tab":
            parts.append(" ")
    return "".join(parts).strip()


def _extract_table_markdown(tbl_elem) -> str:
    rows: list[list[str]] = []
    for tr in tbl_elem:
        if _local_tag(tr) != "tr":
            continue
        cells: list[str] = []
        for tc in tr:
            if _local_tag(tc) != "tc":
                continue
            cell_lines = [_extract_paragraph_text(p) for p in tc.iter() if _local_tag(p) == "p"]
            cell_text = " ".join(line for line in cell_lines if line).replace("|", "\\|")
            cells.append(cell_text)
        if any(cells):
            rows.append(cells)
    if not rows:
        return ""
    col_count = max(len(r) for r in rows)
    normalized = [r + [""] * (col_count - len(r)) for r in rows]
    lines = [
        "| " + " | ".join(normalized[0]) + " |",
        "| " + " | ".join("---" for _ in range(col_count)) + " |",
    ]
    for row in normalized[1:]:
        lines.append("| " + " | ".join(row) + " |")
    return "\n".join(lines)


def _extract_pptx_xml_content(xml_bytes: bytes, *, skip_slide_num: bool = False) -> str:
    root = _safe_parse_xml(xml_bytes)
    blocks: list[str] = []
    seen_blocks: set[str] = set()

    def add_block(text: str) -> None:
        cleaned = re.sub(r"\n{3,}", "\n\n", text).strip()
        if cleaned and cleaned not in seen_blocks:
            seen_blocks.add(cleaned)
            blocks.append(cleaned)

    def walk(node, in_table: bool = False) -> None:
        name = _local_tag(node)
        if skip_slide_num and name == "sp":
            for ph in node.iter():
                if _local_tag(ph) == "ph" and ph.attrib.get("type") == "sldNum":
                    return
        if name == "tbl":
            table_md = _extract_table_markdown(node)
            if table_md:
                add_block(table_md)
            return
        if name == "p" and not in_table:
            para = _extract_paragraph_text(node)
            if para:
                add_block(para)
            return
        for child in node:
            walk(child, in_table=in_table or name == "tbl")

    walk(root)
    return "\n\n".join(blocks)


def _resolve_zip_target(base_dir: str, target: str) -> str:
    clean = str(target or "").replace("\\", "/")
    if clean.startswith("/"):
        return clean.lstrip("/")
    return posixpath.normpath(posixpath.join(base_dir, clean)).lstrip("/")


def _read_zip_rels(zf: zipfile.ZipFile, rels_path: str) -> dict[str, tuple[str, str]]:
    if rels_path not in zf.namelist():
        return {}
    root = _safe_parse_xml(zf.read(rels_path))
    rels: dict[str, tuple[str, str]] = {}
    for rel in root:
        if _local_tag(rel) != "Relationship":
            continue
        rid = rel.attrib.get("Id", "")
        rel_type = rel.attrib.get("Type", "")
        target = rel.attrib.get("Target", "")
        if rid and target:
            rels[rid] = (rel_type, target)
    return rels


def _ordered_pptx_slide_paths(zf: zipfile.ZipFile) -> list[str]:
    names = set(zf.namelist())
    pres_rels = _read_zip_rels(zf, "ppt/_rels/presentation.xml.rels")
    ordered: list[str] = []
    if "ppt/presentation.xml" in names and pres_rels:
        pres_root = _safe_parse_xml(zf.read("ppt/presentation.xml"))
        for elem in pres_root.iter():
            if _local_tag(elem) == "sldId":
                rid = next((v for k, v in elem.attrib.items() if k == "id" or k.endswith("}id")), "")
                rel = pres_rels.get(rid)
                if rel:
                    slide_path = _resolve_zip_target("ppt", rel[1])
                    if slide_path in names and slide_path not in ordered:
                        ordered.append(slide_path)
    if ordered:
        return ordered

    slide_entries = [name for name in names if re.fullmatch(r"ppt/slides/slide\d+\.xml", name)]
    slide_entries.sort(key=lambda p: int(re.search(r"(\d+)\.xml$", p).group(1)))
    return slide_entries


def _load_pptx_documents(content: bytes, file_name: str) -> List[Document]:
    if not zipfile.is_zipfile(io.BytesIO(content)):
        raise ValueError(f"'{file_name}' is not a valid PPTX presentation")

    documents: List[Document] = []
    with zipfile.ZipFile(io.BytesIO(content)) as zf:
        total_uncompressed = sum(info.file_size for info in zf.infolist())
        if total_uncompressed > MAX_PPTX_UNCOMPRESSED_BYTES:
            raise ValueError(f"Presentation '{file_name}' exceeds safe uncompressed size limit")

        names = set(zf.namelist())
        slide_paths = _ordered_pptx_slide_paths(zf)
        for slide_idx, slide_path in enumerate(slide_paths):
            slide_num = slide_idx + 1
            slide_text = _extract_pptx_xml_content(zf.read(slide_path))

            slide_dir = posixpath.dirname(slide_path)
            slide_file = posixpath.basename(slide_path)
            rels = _read_zip_rels(zf, f"{slide_dir}/_rels/{slide_file}.rels")

            notes_chunks: list[str] = []
            media_targets: list[str] = []
            for rel_type, target in rels.values():
                resolved = _resolve_zip_target(slide_dir, target)
                if resolved not in names:
                    continue
                if "notesSlide" in rel_type and resolved.endswith(".xml"):
                    note_text = _extract_pptx_xml_content(zf.read(resolved), skip_slide_num=True)
                    if note_text:
                        notes_chunks.append(note_text)
                elif "image" in rel_type:
                    ext = Path(resolved).suffix.lower()
                    if ext in IMAGE_EXTENSIONS:
                        media_targets.append(resolved)

            if len(slide_text) < 20 and media_targets and os.getenv("GOOGLE_API_KEY"):
                ocr_parts: list[str] = []
                for media_path in media_targets[:3]:
                    ext = Path(media_path).suffix.lower()
                    ocr_text = extract_text_with_gemini_vision(
                        image_bytes=zf.read(media_path),
                        mime_type=IMAGE_MIME_TYPES.get(ext, "image/png"),
                        file_name=f"{file_name}#slide={slide_num}",
                    )
                    if ocr_text:
                        ocr_parts.append(ocr_text)
                if ocr_parts:
                    ocr_joined = "\n\n".join(ocr_parts)
                    slide_text = f"{slide_text}\n\n{ocr_joined}".strip() if slide_text else ocr_joined

            sections = []
            if slide_text:
                sections.append(slide_text)
            if notes_chunks:
                sections.append(f"[Speaker Notes]\n" + "\n\n".join(notes_chunks))
            if not sections:
                continue

            documents.append(
                Document(
                    page_content=f"Slide {slide_num}\n\n" + "\n\n".join(sections),
                    metadata={
                        "source": file_name,
                        "source_type": "upload",
                        "page": slide_idx,
                        "slide": slide_num,
                        "file_type": "pptx",
                    },
                )
            )
    return documents


def _read_ole2_stream(content: bytes, stream_name: str) -> bytes | None:
    if len(content) < 512 or content[:8] != _OLE2_MAGIC:
        raise ValueError("Not a valid OLE2 binary .ppt file")

    sector_shift = struct.unpack_from("<H", content, 30)[0]
    mini_sector_shift = struct.unpack_from("<H", content, 32)[0]
    sector_size = 1 << sector_shift
    mini_sector_size = 1 << mini_sector_shift
    if sector_size not in (512, 4096) or mini_sector_size <= 0:
        raise ValueError("Invalid OLE2 sector size")

    num_fat_sectors = struct.unpack_from("<I", content, 44)[0]
    first_dir_sector = struct.unpack_from("<I", content, 48)[0]
    mini_cutoff = struct.unpack_from("<I", content, 56)[0]
    first_minifat_sector = struct.unpack_from("<I", content, 60)[0]
    num_minifat_sectors = struct.unpack_from("<I", content, 64)[0]
    first_difat_sector = struct.unpack_from("<I", content, 68)[0]
    num_difat_sectors = struct.unpack_from("<I", content, 72)[0]

    def sector_offset(sec_id: int) -> int:
        return (sec_id + 1) * sector_size

    fat_sectors: list[int] = []
    for i in range(109):
        sid = struct.unpack_from("<I", content, 76 + i * 4)[0]
        if sid < _DIFAT_SECT:
            fat_sectors.append(sid)

    cur_difat = first_difat_sector
    entries_per_sector = sector_size // 4
    visited_difat: set[int] = set()
    while cur_difat not in (_FREE_SECT, _END_OF_CHAIN) and len(visited_difat) < num_difat_sectors + 1:
        if cur_difat in visited_difat:
            break
        visited_difat.add(cur_difat)
        off = sector_offset(cur_difat)
        if off + sector_size > len(content):
            break
        for i in range(entries_per_sector - 1):
            sid = struct.unpack_from("<I", content, off + i * 4)[0]
            if sid < _DIFAT_SECT:
                fat_sectors.append(sid)
        cur_difat = struct.unpack_from("<I", content, off + (entries_per_sector - 1) * 4)[0]

    fat: list[int] = []
    for sid in fat_sectors[: max(num_fat_sectors, len(fat_sectors))]:
        off = sector_offset(sid)
        if off + sector_size <= len(content):
            fat.extend(struct.unpack_from(f"<{entries_per_sector}I", content, off))

    def read_chain(start_sec: int, max_bytes: int | None = None) -> bytes:
        chunks: list[bytes] = []
        seen: set[int] = set()
        sec = start_sec
        total = 0
        while sec not in (_FREE_SECT, _END_OF_CHAIN) and sec < len(fat):
            if sec in seen:
                break
            seen.add(sec)
            off = sector_offset(sec)
            if off >= len(content):
                break
            chunk = content[off : off + sector_size]
            chunks.append(chunk)
            total += len(chunk)
            if max_bytes is not None and total >= max_bytes:
                break
            sec = fat[sec]
        data = b"".join(chunks)
        return data[:max_bytes] if max_bytes is not None else data

    dir_bytes = read_chain(first_dir_sector)
    entries = []
    for i in range(0, len(dir_bytes) - 127, 128):
        name_len = struct.unpack_from("<H", dir_bytes, i + 64)[0]
        raw_name = dir_bytes[i : i + max(0, min(name_len, 64))]
        name = raw_name.decode("utf-16-le", errors="ignore").rstrip("\x00")
        obj_type = dir_bytes[i + 66]
        start_sec = struct.unpack_from("<I", dir_bytes, i + 116)[0]
        stream_size = struct.unpack_from("<Q" if sector_size >= 4096 else "<I", dir_bytes, i + 120)[0]
        entries.append((name, obj_type, start_sec, stream_size))

    target = next((e for e in entries if e[1] == 2 and e[0].casefold() == stream_name.casefold()), None)
    if target is None:
        return None
    _, _, start_sec, stream_size = target
    if stream_size == 0:
        return b""
    use_regular_fat = (
        stream_size >= mini_cutoff
        or not entries
        or entries[0][1] != 5
        or entries[0][3] == 0
        or first_minifat_sector in (_FREE_SECT, _END_OF_CHAIN)
        or num_minifat_sectors == 0
    )
    if use_regular_fat:
        return read_chain(start_sec, stream_size)

    # Small stream stored inside MiniStream (Root Entry)
    root_stream = read_chain(entries[0][2], entries[0][3])
    minifat_bytes = read_chain(first_minifat_sector) if num_minifat_sectors and first_minifat_sector != _END_OF_CHAIN else b""
    minifat = list(struct.unpack_from(f"<{len(minifat_bytes) // 4}I", minifat_bytes)) if minifat_bytes else []
    chunks: list[bytes] = []
    seen_mini: set[int] = set()
    sec = start_sec
    remaining = stream_size
    while remaining > 0 and sec not in (_FREE_SECT, _END_OF_CHAIN) and sec < len(minifat):
        if sec in seen_mini:
            break
        seen_mini.add(sec)
        off = sec * mini_sector_size
        chunks.append(root_stream[off : off + min(mini_sector_size, remaining)])
        remaining -= min(mini_sector_size, remaining)
        sec = minifat[sec]
    return b"".join(chunks)[:stream_size]


def _decode_ppt_text(raw: bytes, encoding: str) -> str:
    text = raw.decode(encoding, errors="ignore")
    lines = [line.strip() for line in re.split(r"[\r\n\x0b]+", text) if line.strip()]
    return "\n".join(lines)


def _load_ppt_documents(content: bytes, file_name: str) -> List[Document]:
    # Support .pptx files saved with a .ppt extension cleanly.
    if content[:4] == b"PK\x03\x04":
        return _load_pptx_documents(content, file_name)

    ppt_stream = _read_ole2_stream(content, "PowerPoint Document")
    if ppt_stream is None:
        raise ValueError(f"No PowerPoint Document stream found in '{file_name}'")
    if not ppt_stream:
        return []

    slides: list[list[str]] = []
    loose_texts: list[str] = []

    def walk_records(buf: bytes, start: int, end: int, current_slide: list[str] | None = None, in_slide_list: bool = False) -> None:
        pos = start
        active_slide = current_slide
        while pos + 8 <= end:
            ver_inst, rec_type, rec_len = struct.unpack_from("<HHI", buf, pos)
            payload_start = pos + 8
            payload_end = min(end, payload_start + rec_len)
            is_container = (ver_inst & 0x0F) == 0x0F

            if rec_type == 0x0FF0 and is_container:  # SlideListWithText
                walk_records(buf, payload_start, payload_end, current_slide=None, in_slide_list=True)
            elif rec_type == 0x03F3 and in_slide_list:  # SlidePersistAtom
                active_slide = []
                slides.append(active_slide)
            elif rec_type == 0x0FA0:  # TextCharsAtom (UTF-16LE)
                decoded = _decode_ppt_text(buf[payload_start:payload_end], "utf-16-le")
                if decoded:
                    (active_slide if active_slide is not None else loose_texts).append(decoded)
            elif rec_type == 0x0FA8:  # TextBytesAtom (CP1252 / Latin-1)
                decoded = _decode_ppt_text(buf[payload_start:payload_end], "cp1252")
                if decoded:
                    (active_slide if active_slide is not None else loose_texts).append(decoded)
            elif is_container:
                walk_records(buf, payload_start, payload_end, current_slide=active_slide, in_slide_list=in_slide_list)

            pos = payload_end if payload_end > payload_start or rec_len == 0 else pos + 8

    walk_records(ppt_stream, 0, len(ppt_stream))

    non_empty_slides = [list(dict.fromkeys(items)) for items in slides if items]
    if not non_empty_slides and loose_texts:
        non_empty_slides = [list(dict.fromkeys(loose_texts))]

    documents: List[Document] = []
    for slide_idx, blocks in enumerate(non_empty_slides):
        slide_num = slide_idx + 1
        body = "\n\n".join(blocks).strip()
        if not body:
            continue
        documents.append(
            Document(
                page_content=f"Slide {slide_num}\n\n{body}",
                metadata={
                    "source": file_name,
                    "source_type": "upload",
                    "page": slide_idx,
                    "slide": slide_num,
                    "file_type": "ppt",
                },
            )
        )
    return documents


def load_uploaded_file(file_name: str, content: bytes) -> List[Document]:
    suffix = _safe_suffix(file_name)
    if not content:
        return []
    if len(content) > MAX_UPLOAD_BYTES:
        raise ValueError(f"File '{file_name}' exceeds 50MB limit")

    if suffix == ".pptx":
        return _load_pptx_documents(content, file_name)
    if suffix == ".ppt":
        return _load_ppt_documents(content, file_name)

    if suffix in IMAGE_EXTENSIONS:
        mime = IMAGE_MIME_TYPES.get(suffix, "image/png")
        ocr_text = extract_text_with_gemini_vision(
            image_bytes=content,
            mime_type=mime,
            file_name=file_name,
        )
        ocr_text = ocr_text.strip()
        if not ocr_text:
            return []
        return [
            Document(
                page_content=ocr_text,
                metadata={
                    "source": file_name,
                    "source_type": "upload",
                    "page": 0,
                    "file_type": "image",
                    "mime_type": mime,
                },
            )
        ]

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp.write(content)
        tmp_path = Path(tmp.name)

    try:
        if suffix == ".pdf":
            try:
                docs = PyPDFLoader(str(tmp_path)).load()
            except Exception:
                docs = []
            return _ocr_pdf_scanned_pages(tmp_path, file_name, docs)
        elif suffix == ".txt":
            docs = TextLoader(str(tmp_path), encoding="utf-8").load()
        else:
            docs = Docx2txtLoader(str(tmp_path)).load()

        docs = [doc for doc in docs if str(getattr(doc, "page_content", "") or "").strip()]
        for doc in docs:
            meta = dict(doc.metadata or {})
            meta["source"] = file_name
            meta["source_type"] = "upload"
            doc.metadata = meta
        return docs
    finally:
        tmp_path.unlink(missing_ok=True)


def load_uploaded_files(files: Iterable[tuple[str, bytes]]) -> List[Document]:
    documents: List[Document] = []
    for file_name, content in files:
        documents.extend(load_uploaded_file(file_name=file_name, content=content))
    return documents


def validate_url(url: str) -> str:
    parsed = urlparse(url.strip())
    if parsed.scheme not in {"http", "https"}:
        raise ValueError("Only http/https URLs are supported")
    if not parsed.netloc:
        raise ValueError("Invalid URL")
    if parsed.username or parsed.password:
        raise ValueError("URLs containing credentials are not allowed")
    hostname = parsed.hostname
    if not hostname:
        raise ValueError("URL hostname is required")
    try:
        addresses = {item[4][0] for item in socket.getaddrinfo(hostname, parsed.port or (443 if parsed.scheme == "https" else 80), type=socket.SOCK_STREAM)}
    except socket.gaierror as exc:
        raise ValueError("URL hostname could not be resolved") from exc
    for address in addresses:
        ip = ipaddress.ip_address(address)
        if not ip.is_global:
            raise ValueError("Private, loopback, link-local, and reserved addresses are not allowed")
    return parsed.geturl()


def load_url_content(url: str, timeout: int = 15) -> List[Document]:
    clean_url = validate_url(url)
    response = None
    session = requests.Session()
    for _ in range(MAX_REDIRECTS + 1):
        response = session.get(clean_url, timeout=timeout, headers={"User-Agent": "ButterflyBot/1.0"}, allow_redirects=False, stream=True)
        if response.is_redirect or response.is_permanent_redirect:
            target = response.headers.get("location")
            response.close()
            if not target:
                raise ValueError("Redirect response did not include a destination")
            clean_url = validate_url(urljoin(clean_url, target))
            continue
        break
    else:
        raise ValueError("Too many redirects")
    if response is None:
        raise ValueError("URL could not be fetched")
    response.raise_for_status()
    content_type = response.headers.get("content-type", "").split(";", 1)[0].strip().lower()
    if content_type not in {"text/html", "text/plain", "application/xhtml+xml"}:
        response.close()
        raise ValueError("URL must return HTML or plain text")
    chunks = []
    total = 0
    for block in response.iter_content(chunk_size=64 * 1024):
        total += len(block)
        if total > MAX_URL_BYTES:
            response.close()
            raise ValueError("URL response exceeds 5MB limit")
        chunks.append(block)
    encoding = response.encoding or "utf-8"
    body = b"".join(chunks).decode(encoding, errors="replace")
    response.close()

    soup = BeautifulSoup(body, "html.parser")
    for tag in soup(["script", "style", "noscript", "svg"]):
        tag.extract()

    title = (soup.title.string or "").strip() if soup.title else ""
    text = "\n".join(line.strip() for line in soup.get_text("\n").splitlines() if line.strip())
    if not text:
        raise ValueError("No readable text found on the provided URL")

    content = f"Title: {title}\n\n{text}" if title else text
    return [
        Document(
            page_content=content,
            metadata={
                "source": clean_url,
                "source_type": "url",
                "title": title,
            },
        )
    ]
