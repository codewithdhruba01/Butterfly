"""Container entrypoint that repairs mounted volume permissions and launches Uvicorn."""

import os
import sys
from pathlib import Path

try:
    import pwd
except ImportError:
    pwd = None

DATA_SUBDIRS = ("", "chroma_store", "huggingface", "ingestion_jobs")


def _target_ids() -> tuple[int, int, str]:
    """Return the unprivileged uid, gid, and home directory for the app user."""
    if pwd is None:
        return 1000, 1000, "/home/butterfly"
    try:
        entry = pwd.getpwnam("butterfly")
        return entry.pw_uid, entry.pw_gid, entry.pw_dir
    except Exception:
        return 1000, 1000, "/home/butterfly"


def _ensure_chown(path: Path, uid: int, gid: int) -> None:
    try:
        st = path.lstat()
        if st.st_uid != uid or st.st_gid != gid:
            os.chown(path, uid, gid)
    except OSError:
        pass


def prepare_data_dir(data_root: Path, uid: int = 1000, gid: int = 1000, is_root: bool = False) -> None:
    """Create persistent subdirectories and ensure ownership when started as root."""
    for sub in DATA_SUBDIRS:
        target = data_root / sub if sub else data_root
        target.mkdir(parents=True, exist_ok=True)
        if is_root:
            _ensure_chown(target, uid, gid)

    if is_root and hasattr(os, "chown"):
        for root, dirs, files in os.walk(data_root):
            root_path = Path(root)
            _ensure_chown(root_path, uid, gid)
            for name in dirs:
                _ensure_chown(root_path / name, uid, gid)
            for name in files:
                _ensure_chown(root_path / name, uid, gid)


def drop_privileges(uid: int, gid: int, home_dir: str) -> None:
    """Drop root privileges in POSIX order before executing the server."""
    os.environ["HOME"] = home_dir
    os.environ["USER"] = "butterfly"
    if hasattr(os, "setgroups"):
        os.setgroups([])
    if hasattr(os, "setgid"):
        os.setgid(gid)
    if hasattr(os, "setuid"):
        os.setuid(uid)


def main() -> None:
    port = str(int(os.getenv("PORT", "7860")))
    data_root = Path(os.getenv("BUTTERFLY_DATA_DIR", "/data")).expanduser()
    is_root = hasattr(os, "geteuid") and os.geteuid() == 0

    uid, gid, home_dir = _target_ids() if is_root else (1000, 1000, os.getenv("HOME", ""))
    prepare_data_dir(data_root, uid=uid, gid=gid, is_root=is_root)
    if is_root:
        drop_privileges(uid, gid, home_dir)

    uvicorn_bin = Path(sys.executable).with_name("uvicorn")
    args = [
        str(uvicorn_bin),
        "backend.main:app",
        "--host",
        "0.0.0.0",
        "--port",
        port,
        "--workers",
        "1",
        "--timeout-keep-alive",
        "30",
        "--proxy-headers",
        "--forwarded-allow-ips=*",
    ]
    if uvicorn_bin.exists():
        os.execv(str(uvicorn_bin), args)

    import uvicorn

    uvicorn.run(
        "backend.main:app",
        host="0.0.0.0",
        port=int(port),
        workers=1,
        timeout_keep_alive=30,
        proxy_headers=True,
        forwarded_allow_ips="*",
    )


if __name__ == "__main__":
    main()
