from __future__ import annotations

import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.main import app
from app.url_import import normalize_share_url, validate_public_url
from app.validator import FileValidationError

client = TestClient(app)


def test_normalize_gdrive_and_dropbox_links() -> None:
    assert (
        normalize_share_url("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrSt/view?usp=sharing")
        == "https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOpQrSt"
    )
    assert (
        normalize_share_url("https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrSt")
        == "https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOpQrSt"
    )
    assert "dl=1" in normalize_share_url("https://www.dropbox.com/s/xyz123/report.pdf?dl=0")


@pytest.mark.parametrize(
    "bad_url",
    [
        "file:///etc/passwd",
        "ftp://example.com/file.pdf",
        "http://127.0.0.1:8000/api/health",
        "http://localhost:8000/",
        "http://169.254.169.254/latest/meta-data/",
        "http://192.168.1.1/",
        "http://10.0.0.1/",
    ],
)
def test_ssrf_blocks_private_and_non_http_urls(bad_url: str) -> None:
    with pytest.raises(FileValidationError):
        validate_public_url(bad_url)

    resp = client.post("/api/tools/fetch-url", data={"url": bad_url})
    assert resp.status_code == 400
