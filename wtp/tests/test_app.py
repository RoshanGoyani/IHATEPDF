from __future__ import annotations

import io
import zipfile
from pathlib import Path
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.converter import ConversionTimeoutError, ConverterUnavailableError, _write_hardened_profile
from app.main import create_app
from app.validator import (
    OLE2_MAGIC,
    FileValidationError,
    build_safe_pdf_filename,
    extract_safe_extension,
    validate_document_file,
)


def _make_docx_bytes(*, with_macro: bool = False) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", "<Types></Types>")
        zf.writestr("word/document.xml", "<w:document><w:body/></w:document>")
        if with_macro:
            zf.writestr("word/vbaProject.bin", b"fake-macro-binary")
    return buf.getvalue()


def _make_odt_bytes(*, encrypted: bool = False) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("mimetype", "application/vnd.oasis.opendocument.text")
        zf.writestr("content.xml", "<office:document-content/>")
        if encrypted:
            zf.writestr(
                "META-INF/manifest.xml",
                '<manifest:manifest><manifest:file-entry><manifest:encryption-data/></manifest:file-entry></manifest:manifest>',
            )
    return buf.getvalue()


def _make_doc_bytes(*, encrypted_ooxml: bool = False) -> bytes:
    body = bytearray(1024)
    body[: len(OLE2_MAGIC)] = OLE2_MAGIC
    if encrypted_ooxml:
        marker = "EncryptedPackage".encode("utf-16le")
        body[128 : 128 + len(marker)] = marker
    return bytes(body)


def _make_settings(tmp_path: Path, **overrides) -> Settings:
    defaults = dict(
        max_upload_bytes=1024 * 1024,  # 1 MiB
        max_uncompressed_bytes=5 * 1024 * 1024,
        max_zip_entries=100,
        conversion_timeout_seconds=10,
        max_concurrent_conversions=2,
        queue_wait_timeout_seconds=0.5,
        soffice_path=None,
        temp_dir=tmp_path / "jobs",
    )
    defaults.update(overrides)
    return Settings(**defaults)


def test_health_and_security_headers(tmp_path: Path) -> None:
    app = create_app(_make_settings(tmp_path))
    client = TestClient(app)

    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["allowed_extensions"] == [".doc", ".docx", ".odt", ".rtf"]
    assert res.headers["X-Content-Type-Options"] == "nosniff"
    assert res.headers["X-Frame-Options"] == "DENY"
    assert "Content-Security-Policy" in res.headers

    page = client.get("/")
    assert page.status_code == 200
    assert "DocPress" in page.text


def test_extract_safe_extension_and_download_name() -> None:
    assert extract_safe_extension("../../secret/report.DOCX") == ".docx"
    assert extract_safe_extension("notes.rtf") == ".rtf"

    with pytest.raises(FileValidationError) as exc:
        extract_safe_extension("malware.exe")
    assert exc.value.status_code == 415

    with pytest.raises(FileValidationError):
        extract_safe_extension("macros.docm")

    ascii_name, utf8_name = build_safe_pdf_filename("../../नमस्ते report?.docx")
    assert "/" not in ascii_name and "\\" not in ascii_name and "?" not in utf8_name
    assert ascii_name.endswith(".pdf")
    assert utf8_name == "नमस्ते report_.pdf"


def test_validators_accept_valid_formats(tmp_path: Path) -> None:
    cases = {
        "valid.docx": (_make_docx_bytes(), ".docx"),
        "valid.odt": (_make_odt_bytes(), ".odt"),
        "valid.doc": (_make_doc_bytes(), ".doc"),
        "valid.rtf": (b"{\\rtf1\\ansi Hello world}", ".rtf"),
    }
    for name, (payload, ext) in cases.items():
        path = tmp_path / name
        path.write_bytes(payload)
        validate_document_file(
            path,
            ext,
            max_upload_bytes=1024 * 1024,
            max_uncompressed_bytes=5 * 1024 * 1024,
            max_zip_entries=100,
        )


def test_validators_reject_bad_renamed_encrypted_and_macro_files(tmp_path: Path) -> None:
    # Empty file
    empty = tmp_path / "empty.docx"
    empty.write_bytes(b"")
    with pytest.raises(FileValidationError, match="empty"):
        validate_document_file(
            empty, ".docx", max_upload_bytes=1024 * 1024, max_uncompressed_bytes=5 * 1024 * 1024, max_zip_entries=100
        )

    # Plain text renamed to .docx
    fake_docx = tmp_path / "fake.docx"
    fake_docx.write_bytes(b"definitely not a word document")
    with pytest.raises(FileValidationError, match="valid .docx"):
        validate_document_file(
            fake_docx, ".docx", max_upload_bytes=1024 * 1024, max_uncompressed_bytes=5 * 1024 * 1024, max_zip_entries=100
        )

    # Arbitrary ZIP renamed to .docx
    plain_zip = tmp_path / "plain.docx"
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("hello.txt", "world")
    plain_zip.write_bytes(buf.getvalue())
    with pytest.raises(FileValidationError, match="ZIP archive"):
        validate_document_file(
            plain_zip, ".docx", max_upload_bytes=1024 * 1024, max_uncompressed_bytes=5 * 1024 * 1024, max_zip_entries=100
        )

    # Macro-enabled .docx
    macro_docx = tmp_path / "macro.docx"
    macro_docx.write_bytes(_make_docx_bytes(with_macro=True))
    with pytest.raises(FileValidationError, match="macros"):
        validate_document_file(
            macro_docx, ".docx", max_upload_bytes=1024 * 1024, max_uncompressed_bytes=5 * 1024 * 1024, max_zip_entries=100
        )

    # Encrypted OOXML disguised as .docx
    enc_docx = tmp_path / "enc.docx"
    enc_docx.write_bytes(_make_doc_bytes(encrypted_ooxml=True))
    with pytest.raises(FileValidationError, match="password-protected"):
        validate_document_file(
            enc_docx, ".docx", max_upload_bytes=1024 * 1024, max_uncompressed_bytes=5 * 1024 * 1024, max_zip_entries=100
        )

    # Password-protected .odt
    enc_odt = tmp_path / "enc.odt"
    enc_odt.write_bytes(_make_odt_bytes(encrypted=True))
    with pytest.raises(FileValidationError, match="password-protected"):
        validate_document_file(
            enc_odt, ".odt", max_upload_bytes=1024 * 1024, max_uncompressed_bytes=5 * 1024 * 1024, max_zip_entries=100
        )

    # Invalid .rtf
    bad_rtf = tmp_path / "bad.rtf"
    bad_rtf.write_bytes(b"not an rtf file at all")
    with pytest.raises(FileValidationError, match="valid Rich Text"):
        validate_document_file(
            bad_rtf, ".rtf", max_upload_bytes=1024 * 1024, max_uncompressed_bytes=5 * 1024 * 1024, max_zip_entries=100
        )


def test_hardened_libreoffice_profile(tmp_path: Path) -> None:
    profile = tmp_path / "lo_profile"
    _write_hardened_profile(profile)
    xcu = (profile / "user" / "registrymodifications.xcu").read_text(encoding="utf-8")
    assert "MacroSecurityLevel" in xcu
    assert "<value>3</value>" in xcu
    assert "BlockUntrustedRefererLinks" in xcu
    assert "<value>true</value>" in xcu


def test_convert_endpoint_sanitizes_path_and_cleans_temp_dir(tmp_path: Path) -> None:
    cfg = _make_settings(tmp_path)
    app = create_app(cfg)
    client = TestClient(app)

    seen_input_names: list[str] = []

    def fake_convert(input_path: Path, output_dir: Path, job_dir: Path, settings: Settings) -> Path:
        seen_input_names.append(input_path.name)
        output_dir.mkdir(parents=True, exist_ok=True)
        out = output_dir / f"{input_path.stem}.pdf"
        out.write_bytes(b"%PDF-1.4\n%fake pdf\n")
        return out

    with patch("app.main.convert_to_pdf", side_effect=fake_convert):
        res = client.post(
            "/api/convert",
            files={"file": ("../../हिंदी-report.docx", _make_docx_bytes(), "application/octet-stream")},
        )

    assert res.status_code == 200
    assert res.headers["content-type"] == "application/pdf"
    assert res.content.startswith(b"%PDF-")
    assert "filename*=UTF-8''" in res.headers["content-disposition"]
    assert seen_input_names == ["input.docx"]
    assert list((tmp_path / "jobs").glob("wtp_*")) == []


def test_convert_endpoint_error_status_codes(tmp_path: Path) -> None:
    cfg = _make_settings(tmp_path, max_upload_bytes=1024)
    app = create_app(cfg)
    client = TestClient(app)

    # Unsupported type -> 415
    res = client.post("/api/convert", files={"file": ("a.txt", b"hello", "text/plain")})
    assert res.status_code == 415

    # Oversized upload -> 413
    res = client.post(
        "/api/convert",
        files={"file": ("big.docx", b"x" * 2048, "application/octet-stream")},
    )
    assert res.status_code == 413

    # Timeout -> 504
    with patch("app.main.convert_to_pdf", side_effect=ConversionTimeoutError("Timed out.")):
        res = client.post(
            "/api/convert",
            files={"file": ("ok.docx", _make_docx_bytes(), "application/octet-stream")},
        )
    assert res.status_code == 504

    # LibreOffice missing -> 503
    with patch("app.main.convert_to_pdf", side_effect=ConverterUnavailableError("Missing.")):
        res = client.post(
            "/api/convert",
            files={"file": ("ok.docx", _make_docx_bytes(), "application/octet-stream")},
        )
    assert res.status_code == 503
