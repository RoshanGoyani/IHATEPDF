from __future__ import annotations

import io
import json
import sys
import zipfile
from pathlib import Path

import pymupdf
from fastapi.testclient import TestClient
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.main import app

client = TestClient(app)


def _make_pdf(texts: list[str], *, rotate: int = 0) -> bytes:
    doc = pymupdf.open()
    for t in texts:
        page = doc.new_page(width=595, height=842)
        if t:
            page.insert_textbox(pymupdf.Rect(50, 50, 540, 750), t, fontsize=12)
        if rotate:
            page.set_rotation(rotate)
    data = doc.tobytes()
    doc.close()
    return data


def _make_pdf_with_image_and_alpha() -> bytes:
    doc = pymupdf.open()
    page = doc.new_page(width=595, height=842)
    img = Image.new("RGBA", (120, 120), (220, 50, 40, 180))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    png = buf.getvalue()
    # Insert twice to confirm xref deduplication
    page.insert_image(pymupdf.Rect(50, 50, 170, 170), stream=png)
    page.insert_image(pymupdf.Rect(200, 50, 320, 170), stream=png)
    data = doc.tobytes()
    doc.close()
    return data


def _make_png(size=(160, 80), color=(20, 60, 180)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, color).save(buf, format="PNG")
    return buf.getvalue()


def _make_encrypted_pdf() -> bytes:
    doc = pymupdf.open()
    p = doc.new_page()
    p.insert_text((72, 72), "Secret content")
    data = doc.tobytes(encryption=pymupdf.PDF_ENCRYPT_AES_256, user_pw="pw123", owner_pw="pw123")
    doc.close()
    return data


def test_pdf_to_text_and_scanned_guard() -> None:
    pdf = _make_pdf(["Hello page one", "Second page text"])
    r = client.post(
        "/api/tools/pdf-to-text",
        files={"file": ("doc.pdf", pdf, "application/pdf")},
        data={"page_ranges": "", "include_separators": "true"},
    )
    assert r.status_code == 200
    assert "--- Page 1 ---" in r.text
    assert "Second page text" in r.text

    # No separators + single page range
    r2 = client.post(
        "/api/tools/pdf-to-text",
        files={"file": ("doc.pdf", pdf, "application/pdf")},
        data={"page_ranges": "2", "include_separators": "false"},
    )
    assert r2.status_code == 200
    assert "--- Page" not in r2.text
    assert "Second page text" in r2.text

    # Blank / scanned PDF error
    blank = _make_pdf([""])
    rb = client.post("/api/tools/pdf-to-text", files={"file": ("scan.pdf", blank, "application/pdf")})
    assert rb.status_code == 400
    assert "scanned" in rb.json()["detail"].lower()


def test_extract_images_dedupe_and_empty_guard() -> None:
    pdf_img = _make_pdf_with_image_and_alpha()
    r = client.post(
        "/api/tools/extract-images",
        files={"file": ("imgs.pdf", pdf_img, "application/pdf")},
        data={"min_width": "50", "min_height": "50"},
    )
    assert r.status_code == 200
    assert r.headers.get("X-Image-Count") == "1"
    with zipfile.ZipFile(io.BytesIO(r.content)) as zf:
        assert len(zf.namelist()) == 1

    # No matching images when filter is huge
    r_none = client.post(
        "/api/tools/extract-images",
        files={"file": ("imgs.pdf", pdf_img, "application/pdf")},
        data={"min_width": "999", "min_height": "999"},
    )
    assert r_none.status_code == 400


def test_edit_metadata_syncs_docinfo_and_xmp_and_clear() -> None:
    pdf = _make_pdf(["Metadata test"])
    r = client.post(
        "/api/tools/metadata",
        files={"file": ("m.pdf", pdf, "application/pdf")},
        data={"title": "DocPress Spec", "author": "Roshan", "subject": "Tools", "keywords": "pdf,docpress", "clear_all": "false"},
    )
    assert r.status_code == 200

    # Confirm /api/tools/inspect prefills updated metadata
    insp = client.post("/api/tools/inspect", files={"file": ("m.pdf", r.content, "application/pdf")})
    assert insp.status_code == 200
    meta = insp.json()["metadata"]
    assert meta["title"] == "DocPress Spec"
    assert meta["author"] == "Roshan"

    # Confirm XMP synced
    d = pymupdf.open(stream=r.content, filetype="pdf")
    xmp = d.get_xml_metadata()
    d.close()
    assert "DocPress Spec" in xmp
    assert "Roshan" in xmp

    # Clear all
    rc = client.post(
        "/api/tools/metadata",
        files={"file": ("m.pdf", r.content, "application/pdf")},
        data={"clear_all": "true"},
    )
    assert rc.status_code == 200
    d2 = pymupdf.open(stream=rc.content, filetype="pdf")
    assert not (d2.metadata or {}).get("title")
    d2.close()


def test_flatten_and_sanitize_pdf() -> None:
    pdf = _make_pdf(["Interactive test"])
    rf = client.post(
        "/api/tools/flatten",
        files={"file": ("f.pdf", pdf, "application/pdf")},
        data={"target": "both"},
    )
    assert rf.status_code == 200
    assert rf.content.startswith(b"%PDF-")

    rs = client.post(
        "/api/tools/sanitize",
        files={"file": ("f.pdf", pdf, "application/pdf")},
        data={
            "remove_javascript": "true",
            "remove_attachments": "true",
            "remove_metadata": "true",
            "remove_hidden_text": "false",
        },
    )
    assert rs.status_code == 200
    removed = rs.headers.get("X-Sanitize-Removed", "")
    assert "JavaScript" in removed
    assert "Hidden text" not in removed


def test_alternate_merge_reverse_and_leftovers() -> None:
    pdf_a = _make_pdf(["A1", "A2", "A3"])
    pdf_b = _make_pdf(["B1", "B2"])
    r = client.post(
        "/api/tools/alternate-merge",
        files=[("files", ("a.pdf", pdf_a, "application/pdf")), ("files", ("b.pdf", pdf_b, "application/pdf"))],
        data={"reverse_second": "true", "chunk_size": "1"},
    )
    assert r.status_code == 200
    d = pymupdf.open(stream=r.content, filetype="pdf")
    texts = [p.get_text("text").strip() for p in d]
    d.close()
    assert texts == ["A1", "B2", "A2", "B1", "A3"]


def test_nup_and_resize_preserve_rotation_and_links() -> None:
    pdf = _make_pdf(["P1", "P2", "P3", "P4", "P5"], rotate=90)
    r_nup = client.post(
        "/api/tools/n-up",
        files={"file": ("n.pdf", pdf, "application/pdf")},
        data={"pages_per_sheet": "4", "page_size": "a4", "margin_pt": "16", "show_border": "true"},
    )
    assert r_nup.status_code == 200
    dn = pymupdf.open(stream=r_nup.content, filetype="pdf")
    assert len(dn) == 2
    dn.close()

    # Add a link and verify resize copies it
    doc = pymupdf.open()
    pg = doc.new_page(width=595, height=842)
    pg.insert_text((72, 72), "Link page")
    pg.insert_link({"kind": pymupdf.LINK_URI, "from": pymupdf.Rect(50, 50, 200, 90), "uri": "https://example.com"})
    link_pdf = doc.tobytes()
    doc.close()

    r_res = client.post(
        "/api/tools/resize",
        files={"file": ("l.pdf", link_pdf, "application/pdf")},
        data={"page_size": "letter", "mode": "fit"},
    )
    assert r_res.status_code == 200
    dr = pymupdf.open(stream=r_res.content, filetype="pdf")
    assert abs(dr[0].rect.width - 612.0) < 1.0
    assert len(dr[0].get_links()) == 1
    dr.close()


def test_header_footer_bates_and_image_watermark() -> None:
    pdf = _make_pdf(["Page A", "Page B"], rotate=90)
    r_hf = client.post(
        "/api/tools/header-footer",
        files={"file": ("hf.pdf", pdf, "application/pdf")},
        data={
            "header_center": "Confidential",
            "footer_center": "Page {page} of {total}",
            "include_date": "true",
            "bates_prefix": "CASE-",
            "bates_start": "10",
            "bates_digits": "5",
            "font_size": "9",
        },
    )
    assert r_hf.status_code == 200
    dh = pymupdf.open(stream=r_hf.content, filetype="pdf")
    txt = dh[0].get_text("text")
    dh.close()
    assert "CASE-00010" in txt

    logo = _make_png()
    r_iw = client.post(
        "/api/tools/image-watermark",
        files={"pdf_file": ("hf.pdf", pdf, "application/pdf"), "image_file": ("logo.png", logo, "image/png")},
        data={"position": "center", "scale_pct": "35", "opacity": "0.4", "layer": "over"},
    )
    assert r_iw.status_code == 200
    assert r_iw.content.startswith(b"%PDF-")


def test_markdown_to_pdf_and_blank_pages() -> None:
    md_text = "# DocPress Report\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n```python\nprint('ok')\n```\n"
    r_md = client.post(
        "/api/tools/markdown-to-pdf",
        data={"markdown_text": md_text, "page_size": "a4", "margin_mm": "18"},
    )
    assert r_md.status_code == 200
    assert r_md.content.startswith(b"%PDF-")

    mixed_pdf = _make_pdf(["Real content page 1", "", "Real content page 3"])
    rd = client.post(
        "/api/tools/detect-blank",
        files={"file": ("mix.pdf", mixed_pdf, "application/pdf")},
        data={"threshold": "0.001"},
    )
    assert rd.status_code == 200
    assert rd.json()["blank_pages"] == [2]

    rr = client.post(
        "/api/tools/remove-blank-pages",
        files={"file": ("mix.pdf", mixed_pdf, "application/pdf")},
        data={"remove_pages_json": json.dumps([2])},
    )
    assert rr.status_code == 200
    assert rr.headers.get("X-Removed-Count") == "1"
    dc = pymupdf.open(stream=rr.content, filetype="pdf")
    assert len(dc) == 2
    dc.close()


def test_encrypted_and_damaged_pdf_rejected_on_new_tools() -> None:
    enc = _make_encrypted_pdf()
    r_enc = client.post("/api/tools/pdf-to-text", files={"file": ("enc.pdf", enc, "application/pdf")})
    assert r_enc.status_code == 400
    assert "unlock pdf" in r_enc.json()["detail"].lower()

    r_bad = client.post("/api/tools/flatten", files={"file": ("bad.pdf", b"not a pdf", "application/pdf")})
    assert r_bad.status_code == 400
