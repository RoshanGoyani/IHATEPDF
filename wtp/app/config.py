from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

ALLOWED_EXTENSIONS: frozenset[str] = frozenset({".docx", ".doc", ".rtf", ".odt"})
EXCEL_EXTENSIONS: frozenset[str] = frozenset({".xlsx", ".xls", ".ods", ".csv"})
PPT_EXTENSIONS: frozenset[str] = frozenset({".pptx", ".ppt", ".odp"})
IMAGE_EXTENSIONS: frozenset[str] = frozenset({".jpg", ".jpeg", ".png", ".webp"})
PDF_EXTENSIONS: frozenset[str] = frozenset({".pdf"})
HTML_EXTENSIONS: frozenset[str] = frozenset({".html", ".htm"})
MARKDOWN_EXTENSIONS: frozenset[str] = frozenset({".md", ".markdown"})
ALL_OFFICE_EXTENSIONS: frozenset[str] = ALLOWED_EXTENSIONS | EXCEL_EXTENSIONS | PPT_EXTENSIONS


def _get_int_env(name: str, default: int, minimum: int = 1) -> int:
    raw = os.getenv(name)
    if raw is None or raw.strip() == "":
        return default
    try:
        value = int(raw)
    except ValueError:
        return default
    return max(minimum, value)


def _get_float_env(name: str, default: float, minimum: float = 0.1) -> float:
    raw = os.getenv(name)
    if raw is None or raw.strip() == "":
        return default
    try:
        value = float(raw)
    except ValueError:
        return default
    return max(minimum, value)


@dataclass(frozen=True)
class Settings:
    max_upload_bytes: int
    max_uncompressed_bytes: int
    max_zip_entries: int
    conversion_timeout_seconds: int
    max_concurrent_conversions: int
    queue_wait_timeout_seconds: float
    soffice_path: str | None
    temp_dir: Path | None
    upload_chunk_size: int = 1024 * 1024  # 1 MiB


def load_settings() -> Settings:
    max_upload_mb = _get_int_env("MAX_UPLOAD_MB", 25, minimum=1)
    max_uncompressed_mb = _get_int_env("MAX_UNCOMPRESSED_MB", 150, minimum=10)
    temp_dir_raw = os.getenv("CONVERTER_TEMP_DIR", "").strip()
    soffice_raw = os.getenv("SOFFICE_PATH", "").strip()

    return Settings(
        max_upload_bytes=max_upload_mb * 1024 * 1024,
        max_uncompressed_bytes=max_uncompressed_mb * 1024 * 1024,
        max_zip_entries=_get_int_env("MAX_ZIP_ENTRIES", 2500, minimum=10),
        conversion_timeout_seconds=_get_int_env("CONVERSION_TIMEOUT_SECONDS", 60, minimum=5),
        max_concurrent_conversions=_get_int_env("MAX_CONCURRENT_CONVERSIONS", 2, minimum=1),
        queue_wait_timeout_seconds=_get_float_env("QUEUE_WAIT_TIMEOUT_SECONDS", 10.0, minimum=0.5),
        soffice_path=soffice_raw or None,
        temp_dir=Path(temp_dir_raw) if temp_dir_raw else None,
    )
