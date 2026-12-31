from __future__ import annotations

import io
import zipfile
from pathlib import Path

from fastapi.testclient import TestClient
from PIL import Image
from pypdf import PdfReader, PdfWriter

from app.config import Settings
from app.main import create_app


def _make_pdf_bytes(num_pages: int = 3) -> bytes:
    writer = PdfWriter()
    for _ in range(num_pages):
        writer.add_blank_page(width=595, height=842)
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


def _make_png_bytes(color: tuple[int, int, int] = (229, 50, 45)) -> bytes:
    img = Image.new("RGB", (320, 200), color=color)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def _make_settings(tmp_path: Path) -> Settings:
    return Settings(
        max_upload_bytes=10 * 1024 * 1024,
        max_uncompressed_bytes=20 * 1024 * 1024,
        max_zip_entries=200,
        conversion_timeout_seconds=30,
        max_concurrent_conversions=2,
        queue_wait_timeout_seconds=2.0,
        soffice_path=None,
        temp_dir=tmp_path / "jobs",
    )


def test_merge_split_remove_rotate(tmp_path: Path) -> None:
    client = TestClient(create_app(_make_settings(tmp_path)))
    pdf2 = _make_pdf_bytes(2)
    pdf3 = _make_pdf_bytes(3)

    # Merge (2 + 3 = 5 pages)
    r = client.post(
        "/api/tools/merge",
        files=[
            ("files", ("a.pdf", pdf2, "application/pdf")),
            ("files", ("b.pdf", pdf3, "application/pdf")),
        ],
    )
    assert r.status_code == 200
    assert len(PdfReader(io.BytesIO(r.content)).pages) == 5

    # Split range (1-2, 5 -> 3 pages)
    r_split = client.post(
        "/api/tools/split",
        files={"file": ("merged.pdf", r.content, "application/pdf")},
        data={"mode": "range", "page_ranges": "1-2, 5"},
    )
    assert r_split.status_code == 200
    assert len(PdfReader(io.BytesIO(r_split.content)).pages) == 3

    # Split all pages -> ZIP with 5 PDFs
    r_zip = client.post(
        "/api/tools/split",
        files={"file": ("merged.pdf", r.content, "application/pdf")},
        data={"mode": "all"},
    )
    assert r_zip.status_code == 200
    assert r_zip.headers["content-type"] == "application/zip"
    with zipfile.ZipFile(io.BytesIO(r_zip.content)) as zf:
        assert len(zf.namelist()) == 5

    # Remove pages (remove 2, 4 -> 3 left)
    r_rem = client.post(
        "/api/tools/remove-pages",
        files={"file": ("merged.pdf", r.content, "application/pdf")},
        data={"page_ranges": "2, 4"},
    )
    assert r_rem.status_code == 200
    assert len(PdfReader(io.BytesIO(r_rem.content)).pages) == 3

    # Rotate 90 degrees on page 1 only
    r_rot = client.post(
        "/api/tools/rotate",
        files={"file": ("doc.pdf", pdf2, "application/pdf")},
        data={"angle": "90", "page_ranges": "1"},
    )
    assert r_rot.status_code == 200
    rot_reader = PdfReader(io.BytesIO(r_rot.content))
    assert rot_reader.pages[0].rotation == 90
    assert rot_reader.pages[1].rotation == 0


def test_compress_protect_unlock_roundtrip(tmp_path: Path) -> None:
    client = TestClient(create_app(_make_settings(tmp_path)))
    pdf = _make_pdf_bytes(2)

    # Compress returns before/after byte headers
    r_comp = client.post(
        "/api/tools/compress",
        files={"file": ("sample.pdf", pdf, "application/pdf")},
        data={"strip_metadata": "true"},
    )
    assert r_comp.status_code == 200
    assert int(r_comp.headers["x-original-bytes"]) > 0
    assert int(r_comp.headers["x-compressed-bytes"]) > 0

    # Protect with password
    r_prot = client.post(
        "/api/tools/protect",
        files={"file": ("sample.pdf", pdf, "application/pdf")},
        data={"password": "secret-pass"},
    )
    assert r_prot.status_code == 200
    assert PdfReader(io.BytesIO(r_prot.content)).is_encrypted is True

    # Unlock with wrong password -> 400
    r_bad = client.post(
        "/api/tools/unlock",
        files={"file": ("sample.pdf", r_prot.content, "application/pdf")},
        data={"password": "wrong"},
    )
    assert r_bad.status_code == 400

    # Unlock with correct password -> decrypted PDF
    r_ok = client.post(
        "/api/tools/unlock",
        files={"file": ("sample.pdf", r_prot.content, "application/pdf")},
        data={"password": "secret-pass"},
    )
    assert r_ok.status_code == 200
    assert PdfReader(io.BytesIO(r_ok.content)).is_encrypted is False


def test_images_page_numbers_and_watermark(tmp_path: Path) -> None:
    client = TestClient(create_app(_make_settings(tmp_path)))

    # Images to PDF (2 PNGs -> 2-page PDF)
    r_img = client.post(
        "/api/tools/images-to-pdf",
        files=[
            ("files", ("one.png", _make_png_bytes((229, 50, 45)), "image/png")),
            ("files", ("two.png", _make_png_bytes((37, 99, 235)), "image/png")),
        ],
        data={"page_size": "a4", "orientation": "auto", "margin": "small"},
    )
    assert r_img.status_code == 200
    assert len(PdfReader(io.BytesIO(r_img.content)).pages) == 2

    # Page numbers
    r_num = client.post(
        "/api/tools/page-numbers",
        files={"file": ("doc.pdf", r_img.content, "application/pdf")},
        data={"position": "bottom-center", "label_format": "page-of", "font_size": "12"},
    )
    assert r_num.status_code == 200
    assert r_num.content.startswith(b"%PDF-")

    # Watermark
    r_wm = client.post(
        "/api/tools/watermark",
        files={"file": ("doc.pdf", r_img.content, "application/pdf")},
        data={"text": "CONFIDENTIAL", "opacity": "0.3", "angle": "45", "font_size": "40"},
    )
    assert r_wm.status_code == 200
    assert r_wm.content.startswith(b"%PDF-")

    # Reject fake file renamed to .pdf
    r_fake = client.post(
        "/api/tools/rotate",
        files={"file": ("fake.pdf", b"not a pdf at all", "application/pdf")},
        data={"angle": "90"},
    )
    assert r_fake.status_code == 400
