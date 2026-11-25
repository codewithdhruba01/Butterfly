import base64
import ipaddress
import logging
import os
import socket
import tempfile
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
SUPPORTED_EXTENSIONS = {".pdf", ".txt", ".docx", *IMAGE_EXTENSIONS}
MAX_UPLOAD_BYTES = 50 * 1024 * 1024
MAX_URL_BYTES = 5 * 1024 * 1024
MAX_REDIRECTS = 5
GEMINI_OCR_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash"]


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


def load_uploaded_file(file_name: str, content: bytes) -> List[Document]:
    suffix = _safe_suffix(file_name)
    if not content:
        return []
    if len(content) > MAX_UPLOAD_BYTES:
        raise ValueError(f"File '{file_name}' exceeds 50MB limit")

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
