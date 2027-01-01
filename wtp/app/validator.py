from __future__ import annotations

import re
import zipfile
from pathlib import Path

from app.config import (
    ALLOWED_EXTENSIONS,
    EXCEL_EXTENSIONS,
    HTML_EXTENSIONS,
    IMAGE_EXTENSIONS,
    MARKDOWN_EXTENSIONS,
    PDF_EXTENSIONS,
    PPT_EXTENSIONS,
)

OLE2_MAGIC = b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"
ZIP_MAGIC = b"PK\x03\x04"
ZIP_EMPTY_MAGIC = b"PK\x05\x06"
ZIP_SPANNED_MAGIC = b"PK\x07\x08"
PDF_MAGIC = b"%PDF-"
JPEG_MAGIC = b"\xff\xd8\xff"
PNG_MAGIC = b"\x89PNG\r\n\x1a\n"

_ENCRYPTED_PACKAGE_UTF16 = "EncryptedPackage".encode("utf-16le")
_ENCRYPTION_INFO_UTF16 = "EncryptionInfo".encode("utf-16le")

_MAX_MANIFEST_BYTES = 2 * 1024 * 1024  # 2 MiB
_MAX_MIMETYPE_BYTES = 256
_MAX_COMPRESSION_RATIO = 100
_MIN_RATIO_CHECK_SIZE = 1024 * 1024  # 1 MiB

_UNSAFE_DOWNLOAD_CHARS = re.compile(r'[\x00-\x1f\x7f<>:"/\\|?*]+')


class FileValidationError(ValueError):
    """Raised when an uploaded document fails safety or format validation."""

    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code

7283992106
def extract_safe_extension(
    filename: str | None,
    allowed: frozenset[str] = ALLOWED_EXTENSIONS,
) -> str:
    """Validate and return a lowercase allowed extension from the uploaded filename."""
    if not filename:
        raise FileValidationError("Missing filename.")
    # Strip any directory components sent by buggy or malicious clients.
    base = Path(filename.replace("\\", "/")).name.strip()
    ext = Path(base).suffix.lower()
    if ext not in allowed:
        allowed_str = ", ".join(sorted(allowed))
        raise FileValidationError(
            f"Unsupported file type '{ext or '(none)'}'. Allowed types: {allowed_str}.",
            status_code=415,
        )
    return ext


def build_safe_output_filename(original_filename: str | None, target_ext: str = ".pdf") -> tuple[str, str]:
    """Return (ascii_fallback_filename, utf8_filename) safe for Content-Disposition."""
    ext = target_ext if target_ext.startswith(".") else f".{target_ext}"
    raw_name = Path((original_filename or "document").replace("\\", "/")).name
    stem = Path(raw_name).stem.strip()
    stem = _UNSAFE_DOWNLOAD_CHARS.sub("_", stem).strip(" .")
    if not stem:
        stem = "document"
    stem = stem[:120]

    utf8_name = f"{stem}{ext}"
    ascii_stem = stem.encode("ascii", errors="ignore").decode("ascii")
    ascii_stem = re.sub(r"[^A-Za-z0-9._ -]+", "_", ascii_stem).strip(" ._")
    if not ascii_stem:
        ascii_stem = "document"
    ascii_name = f"{ascii_stem}{ext}"
    return ascii_name, utf8_name


def build_safe_pdf_filename(original_filename: str | None) -> tuple[str, str]:
    """Return (ascii_fallback_filename, utf8_filename) safe for PDF Content-Disposition."""
    return build_safe_output_filename(original_filename, ".pdf")


def validate_document_file(
    file_path: Path,
    extension: str,
    *,
    max_upload_bytes: int,
    max_uncompressed_bytes: int,
    max_zip_entries: int,
    allowed: frozenset[str] = ALLOWED_EXTENSIONS,
) -> None:
    """Verify file size, magic bytes, container structure, encryption, and zip-bomb limits."""
    ext = extension.lower()
    if ext not in allowed:
        raise FileValidationError(f"Unsupported file type '{ext}'.", status_code=415)

    try:
        size = file_path.stat().st_size
    except OSError as exc:
        raise FileValidationError("Could not read uploaded file.") from exc

    if size == 0:
        raise FileValidationError("The uploaded file is empty.")
    if size > max_upload_bytes:
        limit_mb = max(1, max_upload_bytes // (1024 * 1024))
        raise FileValidationError(
            f"File is too large. Maximum allowed size is {limit_mb} MB.",
            status_code=413,
        )

    if ext == ".docx":
        _validate_ooxml(
            file_path,
            ".docx",
            "word/document.xml",
            "word/vbaproject.bin",
            "Word (.docx)",
            max_uncompressed_bytes=max_uncompressed_bytes,
            max_zip_entries=max_zip_entries,
        )
    elif ext == ".xlsx":
        _validate_ooxml(
            file_path,
            ".xlsx",
            "xl/workbook.xml",
            "xl/vbaproject.bin",
            "Excel (.xlsx)",
            max_uncompressed_bytes=max_uncompressed_bytes,
            max_zip_entries=max_zip_entries,
        )
    elif ext == ".pptx":
        _validate_ooxml(
            file_path,
            ".pptx",
            "ppt/presentation.xml",
            "ppt/vbaproject.bin",
            "PowerPoint (.pptx)",
            max_uncompressed_bytes=max_uncompressed_bytes,
            max_zip_entries=max_zip_entries,
        )
    elif ext == ".odt":
        _validate_odf(
            file_path,
            ".odt",
            "application/vnd.oasis.opendocument.text",
            "OpenDocument Text (.odt)",
            max_uncompressed_bytes=max_uncompressed_bytes,
            max_zip_entries=max_zip_entries,
        )
    elif ext == ".ods":
        _validate_odf(
            file_path,
            ".ods",
            "application/vnd.oasis.opendocument.spreadsheet",
            "OpenDocument Spreadsheet (.ods)",
            max_uncompressed_bytes=max_uncompressed_bytes,
            max_zip_entries=max_zip_entries,
        )
    elif ext == ".odp":
        _validate_odf(
            file_path,
            ".odp",
            "application/vnd.oasis.opendocument.presentation",
            "OpenDocument Presentation (.odp)",
            max_uncompressed_bytes=max_uncompressed_bytes,
            max_zip_entries=max_zip_entries,
        )
    elif ext in {".doc", ".xls", ".ppt"}:
        _validate_ole2_office(file_path, ext)
    elif ext == ".rtf":
        _validate_rtf(file_path)
    elif ext == ".csv":
        _validate_csv(file_path)
    elif ext in HTML_EXTENSIONS:
        _validate_html(file_path)
    elif ext in MARKDOWN_EXTENSIONS:
        _validate_markdown(file_path)
    elif ext in PDF_EXTENSIONS:
        _validate_pdf(file_path)
    elif ext in IMAGE_EXTENSIONS:
        _validate_image(file_path, ext)


def _read_head(file_path: Path, length: int = 4096) -> bytes:
    with file_path.open("rb") as handle:
        return handle.read(length)


def _contains_encrypted_ooxml_markers(file_path: Path, scan_limit: int = 2 * 1024 * 1024) -> bool:
    """Check whether an OLE2 container carries OOXML encryption stream names."""
    with file_path.open("rb") as handle:
        data = handle.read(scan_limit)
    return _ENCRYPTED_PACKAGE_UTF16 in data or _ENCRYPTION_INFO_UTF16 in data


def _open_and_check_zip(
    file_path: Path,
    format_label: str,
    *,
    max_uncompressed_bytes: int,
    max_zip_entries: int,
) -> tuple[zipfile.ZipFile, set[str]]:
    head = _read_head(file_path, 8)
    if not head.startswith((ZIP_MAGIC, ZIP_EMPTY_MAGIC, ZIP_SPANNED_MAGIC)):
        raise FileValidationError(
            f"This file does not appear to be a valid {format_label} document (unexpected file header)."
        )

    try:
        zf = zipfile.ZipFile(file_path, "r")
    except zipfile.BadZipFile as exc:
        raise FileValidationError(f"This {format_label} file is corrupted or incomplete.") from exc

    infos = zf.infolist()
    if len(infos) == 0:
        zf.close()
        raise FileValidationError(f"This {format_label} file is empty or corrupted.")
    if len(infos) > max_zip_entries:
        zf.close()
        raise FileValidationError(f"This {format_label} file has too many internal entries.")

    total_uncompressed = 0
    names: set[str] = set()
    for info in infos:
        names.add(info.filename.replace("\\", "/"))
        if info.flag_bits & 0x1:
            zf.close()
            raise FileValidationError(f"This {format_label} file is password-protected.")
        total_uncompressed += info.file_size
        if total_uncompressed > max_uncompressed_bytes:
            zf.close()
            raise FileValidationError(
                f"This {format_label} file expands beyond the safe size limit.",
                status_code=413,
            )
        if info.file_size >= _MIN_RATIO_CHECK_SIZE:
            compressed = max(info.compress_size, 1)
            if info.file_size / compressed > _MAX_COMPRESSION_RATIO:
                zf.close()
                raise FileValidationError(
                    f"This {format_label} file failed the compression safety check."
                )

    return zf, names


def _validate_ooxml(
    file_path: Path,
    ext: str,
    required_entry: str,
    macro_entry_lower: str,
    friendly_name: str,
    *,
    max_uncompressed_bytes: int,
    max_zip_entries: int,
) -> None:
    head = _read_head(file_path, 8)
    if head.startswith(OLE2_MAGIC):
        if _contains_encrypted_ooxml_markers(file_path):
            raise FileValidationError(f"This {ext} file is password-protected and cannot be converted.")
        raise FileValidationError(
            f"This file looks like an old binary Office file (or encrypted file) renamed to {ext}."
        )

    zf, names = _open_and_check_zip(
        file_path,
        ext,
        max_uncompressed_bytes=max_uncompressed_bytes,
        max_zip_entries=max_zip_entries,
    )
    try:
        if "[Content_Types].xml" not in names or required_entry not in names:
            raise FileValidationError(
                f"This file is a ZIP archive, not a valid {friendly_name} document."
            )
        lower_names = {n.lower() for n in names}
        if macro_entry_lower in lower_names:
            raise FileValidationError(
                "Files containing macros are not accepted for security reasons."
            )
        if "encryptedpackage" in lower_names or "encryptioninfo" in lower_names:
            raise FileValidationError(f"This {ext} file is password-protected and cannot be converted.")
    finally:
        zf.close()


def _validate_odf(
    file_path: Path,
    ext: str,
    expected_mimetype: str,
    friendly_name: str,
    *,
    max_uncompressed_bytes: int,
    max_zip_entries: int,
) -> None:
    zf, names = _open_and_check_zip(
        file_path,
        ext,
        max_uncompressed_bytes=max_uncompressed_bytes,
        max_zip_entries=max_zip_entries,
    )
    try:
        if "mimetype" not in names or "content.xml" not in names:
            raise FileValidationError(
                f"This file is a ZIP archive, not a valid {friendly_name} file."
            )

        mimetype_info = zf.getinfo("mimetype")
        if mimetype_info.file_size > _MAX_MIMETYPE_BYTES:
            raise FileValidationError(f"This {ext} file has an invalid mimetype entry.")
        try:
            mimetype = zf.read("mimetype").decode("ascii", errors="strict").strip()
        except (UnicodeDecodeError, zipfile.BadZipFile) as exc:
            raise FileValidationError(f"This {ext} file is corrupted or invalid.") from exc

        if mimetype != expected_mimetype:
            raise FileValidationError(
                f"This OpenDocument file is not a valid {friendly_name} document."
            )

        if "META-INF/manifest.xml" in names:
            manifest_info = zf.getinfo("META-INF/manifest.xml")
            if manifest_info.file_size <= _MAX_MANIFEST_BYTES:
                try:
                    manifest_bytes = zf.read("META-INF/manifest.xml")
                except zipfile.BadZipFile as exc:
                    raise FileValidationError(f"This {ext} file is corrupted or invalid.") from exc
                if b"encryption-data" in manifest_bytes:
                    raise FileValidationError(
                        f"This {ext} file is password-protected and cannot be converted."
                    )
    finally:
        zf.close()


def _validate_ole2_office(file_path: Path, ext: str) -> None:
    size = file_path.stat().st_size
    head = _read_head(file_path, 512)
    labels = {".doc": "Word 97–2003 (.doc)", ".xls": "Excel 97–2003 (.xls)", ".ppt": "PowerPoint 97–2003 (.ppt)"}
    if size < 512 or not head.startswith(OLE2_MAGIC):
        raise FileValidationError(
            f"This file does not appear to be a valid {labels.get(ext, ext)} document."
        )
    if _contains_encrypted_ooxml_markers(file_path):
        raise FileValidationError(
            "This file is password-protected and cannot be converted."
        )


def _validate_rtf(file_path: Path) -> None:
    head = _read_head(file_path, 4096)
    stripped = head.lstrip(b"\xef\xbb\xbf").lstrip()
    if len(stripped) < 6 or not stripped.startswith(b"{\\rtf"):
        raise FileValidationError(
            "This file does not appear to be a valid Rich Text Format (.rtf) document."
        )


def _validate_csv(file_path: Path) -> None:
    head = _read_head(file_path, 4096)
    if b"\x00" in head:
        raise FileValidationError("This file appears to be binary, not a valid CSV file.")


def _validate_html(file_path: Path) -> None:
    head = _read_head(file_path, 4096)
    if b"\x00" in head:
        raise FileValidationError("This file appears to be binary, not a valid HTML document.")


def _validate_markdown(file_path: Path) -> None:
    head = _read_head(file_path, 4096)
    if b"\x00" in head:
        raise FileValidationError("This file appears to be binary, not a valid Markdown document.")


def _validate_pdf(file_path: Path) -> None:
    head = _read_head(file_path, 1024)
    # Per PDF spec, %PDF- must appear near the beginning of the file.
    if PDF_MAGIC not in head[:1024]:
        raise FileValidationError("This file does not appear to be a valid PDF document.")


def _validate_image(file_path: Path, ext: str) -> None:
    head = _read_head(file_path, 16)
    if ext in {".jpg", ".jpeg"} and not head.startswith(JPEG_MAGIC):
        raise FileValidationError("This file does not appear to be a valid JPEG image.")
    if ext == ".png" and not head.startswith(PNG_MAGIC):
        raise FileValidationError("This file does not appear to be a valid PNG image.")
    if ext == ".webp" and not (head.startswith(b"RIFF") and head[8:12] == b"WEBP"):
        raise FileValidationError("This file does not appear to be a valid WebP image.")
