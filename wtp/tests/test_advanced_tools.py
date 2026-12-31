from __future__ import annotations

import io
import json
import zipfile
from pathlib import Path

import pymupdf
from fastapi.testclient import TestClient
from PIL import Image

from app.advanced_tools import sanitize_html_for_conversion
from app.config import Settings
from app.main import create_app


def _make_text_pdf(lines_per_page: list[str]) -> bytes:
    doc = pymupdf.open()
    for text in lines_per_page:
        page = doc.new_page(width=595, height=842)
        page.insert_text((60, 100), text, fontsize=14)
    data = doc.tobytes()
    doc.close()
    return data


def _make_form_pdf() -> bytes:
    doc = pymupdf.open()
    page = doc.new_page(width=595, height=842)
    widget = pymupdf.Widget()
    widget.field_name = "FullName"
    widget.field_type = pymupdf.PDF_WIDGET_TYPE_TEXT
    widget.rect = pymupdf.Rect(100, 100, 320, 130)
    widget.field_value = ""
    page.add_widget(widget)
    data = doc.tobytes()
    doc.close()
    return data


def _make_png() -> bytes:
    img = Image.new("RGB", (300, 200), color=(240, 240, 240))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def _settings(tmp_path: Path) -> Settings:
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


def test_html_sanitizer_strips_scripts_and_external_refs() -> None:
    dirty = '<script>alert(1)</script><p onclick="bad()">Safe</p><img src="https://evil.test/x.png">'
    clean = sanitize_html_for_conversion(dirty)
    assert "<script" not in clean.lower()
    assert "onclick" not in clean.lower()
    assert "evil.test" not in clean.lower()
    assert "Safe" in clean


def test_inspect_extract_organize_scan_repair(tmp_path: Path) -> None:
    client = TestClient(create_app(_settings(tmp_path)))
    pdf = _make_text_pdf(["First page content.", "Second page content.", "Third page content."])

    # Inspect returns page count & thumbnails
    r_insp = client.post("/api/tools/inspect", files={"file": ("doc.pdf", pdf, "application/pdf")})
    assert r_insp.status_code == 200
    insp = r_insp.json()
    assert insp["page_count"] == 3
    assert insp["pages"][0]["thumb"].startswith("data:image/jpeg;base64,")

    # Extract pages -> separate ZIP
    r_ext = client.post(
        "/api/tools/extract-pages",
        files={"file": ("doc.pdf", pdf, "application/pdf")},
        data={"page_ranges": "1, 3", "separate": "true"},
    )
    assert r_ext.status_code == 200
    with zipfile.ZipFile(io.BytesIO(r_ext.content)) as zf:
        assert len(zf.namelist()) == 2

    # Organize (reverse pages, rotate first)
    plan = json.dumps([{"page": 3, "rotate": 90}, {"page": 1, "rotate": 0}])
    r_org = client.post(
        "/api/tools/organize",
        files={"file": ("doc.pdf", pdf, "application/pdf")},
        data={"plan_json": plan},
    )
    assert r_org.status_code == 200
    out_doc = pymupdf.open(stream=r_org.content, filetype="pdf")
    assert len(out_doc) == 2
    assert out_doc[0].rotation == 90
    out_doc.close()

    # Scan to PDF
    r_scan = client.post(
        "/api/tools/scan-to-pdf",
        files=[("files", ("scan.png", _make_png(), "image/png"))],
        data={"filter_mode": "bw"},
    )
    assert r_scan.status_code == 200
    assert r_scan.content.startswith(b"%PDF-")

    # Repair PDF
    r_rep = client.post("/api/tools/repair", files={"file": ("doc.pdf", pdf, "application/pdf")})
    assert r_rep.status_code == 200
    assert r_rep.content.startswith(b"%PDF-")


def test_convert_from_pdf_tools(tmp_path: Path) -> None:
    client = TestClient(create_app(_settings(tmp_path)))
    pdf = _make_text_pdf(["Quarterly Report Header", "Revenue grew by 25 percent in Q4."])

    # PDF to JPG -> ZIP for 2 pages
    r_jpg = client.post(
        "/api/tools/pdf-to-jpg",
        files={"file": ("doc.pdf", pdf, "application/pdf")},
        data={"img_format": "jpg", "dpi": "100"},
    )
    assert r_jpg.status_code == 200
    with zipfile.ZipFile(io.BytesIO(r_jpg.content)) as zf:
        assert len(zf.namelist()) == 2

    # PDF to Word
    r_docx = client.post("/api/tools/pdf-to-word", files={"file": ("doc.pdf", pdf, "application/pdf")})
    assert r_docx.status_code == 200
    assert r_docx.content[:2] == b"PK"

    # PDF to PowerPoint
    r_pptx = client.post(
        "/api/tools/pdf-to-powerpoint",
        files={"file": ("doc.pdf", pdf, "application/pdf")},
        data={"dpi": "100"},
    )
    assert r_pptx.status_code == 200
    assert r_pptx.content[:2] == b"PK"

    # PDF to Excel
    r_xlsx = client.post("/api/tools/pdf-to-excel", files={"file": ("doc.pdf", pdf, "application/pdf")})
    assert r_xlsx.status_code == 200
    assert r_xlsx.content[:2] == b"PK"

    # PDF to Markdown
    r_md = client.post("/api/tools/pdf-to-markdown", files={"file": ("doc.pdf", pdf, "application/pdf")})
    assert r_md.status_code == 200
    assert b"Quarterly Report" in r_md.content


def test_edit_forms_sign_redact_compare_summarize(tmp_path: Path) -> None:
    client = TestClient(create_app(_settings(tmp_path)))
    pdf_a = _make_text_pdf(["Project Alpha confidential SECRET-123 details here. Another informative sentence follows."])
    pdf_b = _make_text_pdf(["Project Beta updated details here. Another informative sentence follows."])

    # Crop
    r_crop = client.post(
        "/api/tools/crop",
        files={"file": ("a.pdf", pdf_a, "application/pdf")},
        data={"top_pt": "20", "right_pt": "20", "bottom_pt": "20", "left_pt": "20"},
    )
    assert r_crop.status_code == 200

    # Edit PDF (text stamp)
    r_edit = client.post(
        "/api/tools/edit",
        files={"file": ("a.pdf", pdf_a, "application/pdf")},
        data={"page_number": "1", "action": "text", "text": "Stamped Note", "x_pct": "10", "y_pct": "40"},
    )
    assert r_edit.status_code == 200
    d_edit = pymupdf.open(stream=r_edit.content, filetype="pdf")
    assert "Stamped Note" in d_edit[0].get_text("text")
    d_edit.close()

    # PDF Forms inspect + fill
    form_pdf = _make_form_pdf()
    r_finsp = client.post("/api/tools/inspect", files={"file": ("form.pdf", form_pdf, "application/pdf")})
    assert r_finsp.status_code == 200
    assert r_finsp.json()["form_fields"][0]["name"] == "FullName"

    r_fill = client.post(
        "/api/tools/forms",
        files={"file": ("form.pdf", form_pdf, "application/pdf")},
        data={"values_json": json.dumps({"FullName": "Roshan Kumar"}), "flatten": "true"},
    )
    assert r_fill.status_code == 200
    assert r_fill.content.startswith(b"%PDF-")

    # Sign PDF (typed signature)
    r_sign = client.post(
        "/api/tools/sign",
        files={"file": ("a.pdf", pdf_a, "application/pdf")},
        data={"page_number": "1", "position": "bottom-right", "signature_text": "A. Tester"},
    )
    assert r_sign.status_code == 200
    assert r_sign.content.startswith(b"%PDF-")

    # True permanent Redact PDF
    r_red = client.post(
        "/api/tools/redact",
        files={"file": ("a.pdf", pdf_a, "application/pdf")},
        data={"search_terms": "SECRET-123"},
    )
    assert r_red.status_code == 200
    assert int(r_red.headers["x-redaction-count"]) >= 1
    red_doc = pymupdf.open(stream=r_red.content, filetype="pdf")
    assert "SECRET-123" not in red_doc[0].get_text("text")
    red_doc.close()

    # Compare PDF
    r_cmp = client.post(
        "/api/tools/compare",
        files=[
            ("files", ("a.pdf", pdf_a, "application/pdf")),
            ("files", ("b.pdf", pdf_b, "application/pdf")),
        ],
    )
    assert r_cmp.status_code == 200
    cmp_data = r_cmp.json()
    assert cmp_data["identical"] is False
    assert cmp_data["changed_pages"] == 1

