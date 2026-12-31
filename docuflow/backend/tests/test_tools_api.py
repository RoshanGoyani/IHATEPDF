from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_tools_registry_has_exact_220_tools():
    res = client.get("/api/v1/tools")
    assert res.status_code == 200
    body = res.json()
    assert body["meta"]["total"] == 220
    assert body["meta"]["available"] == 151
    assert body["meta"]["planned"] == 69
    assert len(body["data"]) == 220


def test_tools_search_filter_and_categories():
    r_cat = client.get("/api/v1/tools/categories")
    assert r_cat.status_code == 200
    assert r_cat.json()["meta"]["count"] == 21

    r_ocr = client.get("/api/v1/tools?category=OCR+Tools")
    assert r_ocr.status_code == 200
    assert len(r_ocr.json()["data"]) == 15
    assert all(t["availability"] == "planned" for t in r_ocr.json()["data"])

    r_ai = client.get("/api/v1/tools?category=AI+Tools")
    assert r_ai.status_code == 200
    assert len(r_ai.json()["data"]) == 18

    r_pdf = client.get("/api/v1/tools?q=merge&availability=available")
    assert r_pdf.status_code == 200
    assert any(t["slug"] == "merge-pdf" for t in r_pdf.json()["data"])


def test_tool_detail_and_404():
    assert client.get("/api/v1/tools/merge-pdf").status_code == 200
    assert client.get("/api/v1/tools/ocr-pdf").json()["data"]["availability"] == "planned"
    assert client.get("/api/v1/tools/nonexistent-tool").status_code == 404
