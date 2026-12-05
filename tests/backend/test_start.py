from pathlib import Path
import importlib


def test_prepare_data_dir_creates_required_subdirs(tmp_path):
    start_mod = importlib.import_module("backend.start")
    data_root = tmp_path / "volume_data"

    start_mod.prepare_data_dir(data_root, uid=1000, gid=1000, is_root=False)

    for sub in ("chroma_store", "huggingface", "ingestion_jobs"):
        assert (data_root / sub).is_dir()
