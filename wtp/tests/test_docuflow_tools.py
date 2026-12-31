"""Comprehensive tests for DocPress Advanced PDF, Word (.docx), and PowerPoint (.pptx) tools."""
from __future__ import annotations

import io
import zipfile
from pathlib import Path

import pymupdf as fitz
from docx import Document
from fastapi.testclient import TestClient
from PIL import Image
from pptx import Presentation
from pptx.util import Inches

from app.main import app


client = TestClient(app)


def _make_pdf_bytes() -> bytes:
    doc = fitz.open()
    for i in range(2):
        page = doc.new_page()
        page.insert_text((72, 72), f"Hello DocPress Page {i + 1}\nSample content line.")
        page.insert_link({"kind": fitz.LINK_URI, "from": fitz.Rect(72, 100, 200, 120), "uri": "https://example.com"})
    doc.set_toc([[1, "Chapter One", 1], [1, "Chapter Two", 2]])
    doc.embfile_add("note.txt", b"embedded attachment content", filename="note.txt")
    page0 = doc[0]
    page0.add_text_annot((150, 150), "Review note")
    data = doc.tobytes()
    doc.close()
    return data


def _make_docx_bytes(text: str = "Hello Word Document") -> bytes:
    d = Document()
    d.add_heading("Sample Heading", level=1)
    d.add_paragraph(text)
    d.add_paragraph("")
    img = Image.new("RGB", (64, 64), color=(20, 120, 220))
    ib = io.BytesIO()
    img.save(ib, format="PNG")
    ib.seek(0)
    d.add_picture(ib)
    t = d.add_table(rows=2, cols=2)
    t.cell(0, 0).text = "ColA"
    t.cell(0, 1).text = "ColB"
    t.cell(1, 0).text = "Val1"
    t.cell(1, 1).text = "Val2"
    buf = io.BytesIO()
    d.save(buf)
    return buf.getvalue()


def _make_pptx_bytes() -> bytes:
    prs = Presentation()
    s1 = prs.slides.add_slide(prs.slide_layouts[0])
    s1.shapes.title.text = "Slide One Title"
    s1.notes_slide.notes_text_frame.text = "Speaker note one"
    img = Image.new("RGB", (80, 60), color=(220, 80, 40))
    ib = io.BytesIO()
    img.save(ib, format="JPEG")
    ib.seek(0)
    s1.shapes.add_picture(ib, Inches(1), Inches(2))

    s2 = prs.slides.add_slide(prs.slide_layouts[1])
    s2.shapes.title.text = "Slide Two Title"
    buf = io.BytesIO()
    prs.save(buf)
    return buf.getvalue()


def _make_png_bytes() -> bytes:
    img = Image.new("RGB", (100, 80), color=(30, 150, 90))
    b = io.BytesIO()
    img.save(b, format="PNG")
    return b.getvalue()


def test_advanced_pdf_endpoints():
    pdf = _make_pdf_bytes()
    files = {"file": ("sample.pdf", pdf, "application/pdf")}

    assert client.post("/api/tools/duplicate-pages", files=files, data={"page_ranges": "1", "copies": "2"}).status_code == 200
    assert client.post("/api/tools/remove-metadata", files=files).status_code == 200
    assert client.post("/api/tools/remove-annotations", files=files).status_code == 200
    assert client.post("/api/tools/remove-attachments", files=files).status_code == 200

    r_att = client.post("/api/tools/extract-attachments", files=files)
    assert r_att.status_code == 200
    with zipfile.ZipFile(io.BytesIO(r_att.content)) as zf:
        assert "note.txt" in zf.namelist()

    r_info = client.post("/api/tools/pdf-page-info", files=files)
    assert r_info.status_code == 200 and r_info.json()["page_count"] == 2

    r_fonts = client.post("/api/tools/pdf-font-inspector", files=files)
    assert r_fonts.status_code == 200 and "fonts" in r_fonts.json()

    assert client.post("/api/tools/extract-bookmarks", files=files, data={"fmt": "md"}).status_code == 200
    assert client.post("/api/tools/extract-bookmarks", files=files, data={"fmt": "json"}).status_code == 200
    assert client.post("/api/tools/extract-links", files=files).status_code == 200
    assert client.post("/api/tools/extract-form-fields", files=files).status_code == 200
    assert client.post("/api/tools/pdf-to-csv", files=files).status_code == 200
    assert client.post("/api/tools/pdf-to-json", files=files).status_code == 200
    assert client.post("/api/tools/pdf-to-svg", files=files).status_code == 200
    assert client.post("/api/tools/pdf-to-html", files=files).status_code == 200

    assert client.post("/api/tools/txt-to-pdf", data={"text_content": "Hello\n\nWorld"}).status_code == 200
    assert client.post("/api/tools/csv-to-pdf", files={"file": ("t.csv", b"A,B\n1,2\n3,4\n", "text/csv")}).status_code == 200
    assert client.post("/api/tools/json-to-pdf", data={"json_content": '{"ok": true, "n": 42}'}).status_code == 200


def test_word_endpoints():
    d1 = _make_docx_bytes("First doc body")
    d2 = _make_docx_bytes("Second doc body")
    f1 = {"file": ("a.docx", d1, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")}

    assert client.post("/api/tools/word-merge", files=[("files", ("a.docx", d1, "application/octet-stream")), ("files", ("b.docx", d2, "application/octet-stream"))]).status_code == 200
    assert b"First doc body" in client.post("/api/tools/word-to-txt", files=f1).content
    assert b"# Sample Heading" in client.post("/api/tools/word-to-md", files=f1).content
    assert b"<h1>Sample Heading</h1>" in client.post("/api/tools/word-to-html", files=f1).content
    assert client.post("/api/tools/word-extract-images", files=f1).status_code == 200
    r_cmp = client.post("/api/tools/word-compare", files=[("files", ("a.docx", d1, "application/octet-stream")), ("files", ("b.docx", d2, "application/octet-stream"))])
    assert r_cmp.status_code == 200 and b"First doc body" in r_cmp.content
    assert client.post("/api/tools/word-strip-format", files=f1).status_code == 200
    assert client.post("/api/tools/word-watermark", files=f1, data={"text": "DRAFT"}).status_code == 200
    assert client.post("/api/tools/word-page-numbers", files=f1).status_code == 200
    assert client.post("/api/tools/word-remove-blanks", files=f1).status_code == 200
    assert client.post("/api/tools/word-compress", files=f1, data={"quality": "60"}).status_code == 200
    assert client.post("/api/tools/txt-to-word", data={"text_content": "Paragraph 1\n\nParagraph 2"}).status_code == 200
    assert client.post("/api/tools/md-to-word", data={"text_content": "# Title\n\n- Bullet one\n- Bullet two"}).status_code == 200


def test_powerpoint_endpoints():
    pptx = _make_pptx_bytes()
    f = {"file": ("deck.pptx", pptx, "application/vnd.openxmlformats-officedocument.presentationml.presentation")}
    png = _make_png_bytes()

    r_txt = client.post("/api/tools/ppt-extract-text", files=f)
    assert r_txt.status_code == 200 and b"Slide One Title" in r_txt.content and b"Speaker note one" in r_txt.content
    assert client.post("/api/tools/ppt-extract-images", files=f).status_code == 200
    assert client.post("/api/tools/ppt-remove-slides", files=f, data={"page_ranges": "2"}).status_code == 200
    assert client.post("/api/tools/ppt-slide-numbers", files=f).status_code == 200
    assert client.post("/api/tools/ppt-compress", files=f, data={"quality": "65"}).status_code == 200
    r_info = client.post("/api/tools/ppt-info", files=f)
    assert r_info.status_code == 200 and r_info.json()["slide_count"] == 2
    assert client.post("/api/tools/images-to-pptx", files=[("files", ("s1.png", png, "image/png"))]).status_code == 200
    assert client.post("/api/tools/txt-to-pptx", data={"text_content": "Intro Slide\n- Point A\n\n---\n\nSecond Slide\n- Point B"}).status_code == 200
