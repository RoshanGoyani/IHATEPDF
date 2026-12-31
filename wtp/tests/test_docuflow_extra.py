"""Tests for the 23 extra zero-install real DocPress tools."""
from __future__ import annotations

import io
import zipfile

import pymupdf as fitz
from docx import Document
from fastapi.testclient import TestClient
from openpyxl import Workbook
from pptx import Presentation

from app.main import app

client = TestClient(app)


def _pdf() -> bytes:
    doc = fitz.open()
    for i in range(2):
        p = doc.new_page()
        p.insert_text((72, 72), f"Page {i + 1} content")
    doc.set_metadata({"title": "Audit Doc"})
    data = doc.tobytes()
    doc.close()
    return data


def _docx() -> bytes:
    d = Document()
    d.add_paragraph("Hello {{name}}, welcome on {{date}}!")
    for i in range(5):
        d.add_paragraph(f"Paragraph {i + 1}")
    buf = io.BytesIO()
    d.save(buf)
    return buf.getvalue()


def _xlsx() -> bytes:
    wb = Workbook()
    ws = wb.active
    ws.title = "Sales"
    ws.append(["Month", "Revenue"])
    ws.append(["Jan", 100])
    ws.append(["Feb", 250])
    ws.append(["Total", "=SUM(B2:B3)"])
    ws2 = wb.create_sheet("Expenses")
    ws2.append(["Month", "Cost"])
    ws2.append(["Jan", 40])
    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()


def _pptx() -> bytes:
    prs = Presentation()
    for title in ["One", "Two", "Three"]:
        s = prs.slides.add_slide(prs.slide_layouts[0])
        s.shapes.title.text = title
    buf = io.BytesIO()
    prs.save(buf)
    return buf.getvalue()


def test_extra_pdf_tools():
    pdf = _pdf()
    f = {"file": ("a.pdf", pdf, "application/pdf")}

    assert client.post("/api/tools/pdf-add-pages", files=f, data={"count": "2", "position": "end"}).status_code == 200
    assert client.post("/api/tools/pdf-overlay", files=[("files", ("base.pdf", pdf, "application/pdf")), ("files", ("ov.pdf", pdf, "application/pdf"))]).status_code == 200
    assert client.post("/api/tools/pdf-color-inspector", files=f).status_code == 200
    assert client.post("/api/tools/pdf-bookmark-editor", files=f, data={"bookmarks_text": "1 | Start | 1\n1 | End | 2"}).status_code == 200
    r_diag = client.post("/api/tools/pdf-diagnostics", files=f)
    assert r_diag.status_code == 200 and r_diag.json()["page_count"] == 2
    r_a11y = client.post("/api/tools/pdf-accessibility", files=f)
    assert r_a11y.status_code == 200 and "score" in r_a11y.json()
    assert b"<document" in client.post("/api/tools/pdf-to-xml", files=f).content
    assert client.post("/api/tools/xml-to-pdf", data={"xml_content": "<root><item>OK</item></root>"}).status_code == 200
    assert client.post("/api/tools/pdf-permissions", files=f, data={"owner_password": "secret", "user_password": "", "allow_print": "true"}).status_code == 200


def test_extra_word_excel_ppt_tools():
    docx = _docx()
    fd = {"file": ("t.docx", docx, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")}
    r_sp = client.post("/api/tools/word-split", files=fd, data={"paragraphs_per_file": "2"})
    assert r_sp.status_code == 200
    with zipfile.ZipFile(io.BytesIO(r_sp.content)) as zf:
        assert len(zf.namelist()) >= 2

    r_tpl = client.post("/api/tools/word-template", files=fd, data={"values_json": '{"name":"Roshan","date":"2026-12-31"}'})
    assert r_tpl.status_code == 200
    out_doc = Document(io.BytesIO(r_tpl.content))
    assert "Roshan" in out_doc.paragraphs[0].text

    xlsx = _xlsx()
    fx = {"file": ("book.xlsx", xlsx, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")}
    r_f = client.post("/api/tools/xl-formula-viewer", files=fx)
    assert r_f.status_code == 200 and r_f.json()["formula_count"] == 1
    assert b"<table>" in client.post("/api/tools/xl-to-html", files=fx).content
    assert client.post("/api/tools/xl-merge-sheets", files=fx, data={"add_sheet_col": "true"}).status_code == 200
    r_xs = client.post("/api/tools/xl-split-sheets", files=fx)
    assert r_xs.status_code == 200
    with zipfile.ZipFile(io.BytesIO(r_xs.content)) as zf:
        assert len(zf.namelist()) == 2
    assert client.post("/api/tools/xl-chart", files=fx, data={"chart_type": "bar", "label_col": "1", "value_col": "2"}).status_code == 200

    pptx = _pptx()
    fp = {"file": ("deck.pptx", pptx, "application/vnd.openxmlformats-officedocument.presentationml.presentation")}
    r_ps = client.post("/api/tools/ppt-split", files=fp)
    assert r_ps.status_code == 200
    with zipfile.ZipFile(io.BytesIO(r_ps.content)) as zf:
        assert len(zf.namelist()) == 3
    r_pr = client.post("/api/tools/ppt-reorder", files=fp, data={"order_spec": "3,1,2"})
    assert r_pr.status_code == 200
    re_prs = Presentation(io.BytesIO(r_pr.content))
    assert re_prs.slides[0].shapes.title.text == "Three"
