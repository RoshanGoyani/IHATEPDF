from __future__ import annotations

import ipaddress
import re
import socket
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from app.validator import FileValidationError

_GDRIVE_FILE_RE = re.compile(r"https?://drive\.google\.com/file/d/([A-Za-z0-9_-]{10,})", re.IGNORECASE)
_GDRIVE_OPEN_RE = re.compile(r"[?&]id=([A-Za-z0-9_-]{10,})")
_CONTENT_TYPE_TO_EXT = {
    "application/pdf": ".pdf",
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/webp": ".webp",
    "text/html": ".html",
    "text/markdown": ".md",
    "text/csv": ".csv",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
    "application/msword": ".doc",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
    "application/vnd.ms-excel": ".xls",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": ".pptx",
    "application/vnd.ms-powerpoint": ".ppt",
    "application/rtf": ".rtf",
}


def normalize_share_url(raw_url: str) -> str:
    """Convert common public Google Drive / Dropbox share URLs into direct download links."""
    url = (raw_url or "").strip()
    if not url:
        raise FileValidationError("Please paste a valid file URL.", status_code=400)

    m = _GDRIVE_FILE_RE.match(url)
    if m:
        return f"https://drive.google.com/uc?export=download&id={m.group(1)}"

    parsed = urllib.parse.urlparse(url)
    host = (parsed.hostname or "").lower()

    if host == "drive.google.com" and parsed.path.startswith("/open"):
        qm = _GDRIVE_OPEN_RE.search("?" + (parsed.query or ""))
        if qm:
            return f"https://drive.google.com/uc?export=download&id={qm.group(1)}"

    if host in {"www.dropbox.com", "dropbox.com"}:
        qs = urllib.parse.parse_qs(parsed.query, keep_blank_values=True)
        qs["dl"] = ["1"]
        new_query = urllib.parse.urlencode(qs, doseq=True)
        return urllib.parse.urlunparse(parsed._replace(query=new_query))

    return url


def validate_public_url(url: str) -> urllib.parse.ParseResult:
    """Reject non-HTTP(S) schemes and any host resolving to a non-global IP (SSRF defense)."""
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme not in {"http", "https"}:
        raise FileValidationError("Only http:// and https:// URLs are allowed.", status_code=400)
    host = parsed.hostname
    if not host:
        raise FileValidationError("The URL is missing a valid hostname.", status_code=400)
    if host.lower() in {"localhost"} or host.lower().endswith(".local"):
        raise FileValidationError("Local/private network addresses are blocked for security.", status_code=400)

    try:
        infos = socket.getaddrinfo(host, parsed.port or (443 if parsed.scheme == "https" else 80), type=socket.SOCK_STREAM)
    except socket.gaierror as exc:
        raise FileValidationError(f"Could not resolve hostname '{host}'.", status_code=400) from exc

    if not infos:
        raise FileValidationError("Could not resolve target host.", status_code=400)

    for info in infos:
        ip_str = info[4][0]
        try:
            ip_obj = ipaddress.ip_address(ip_str)
        except ValueError as exc:
            raise FileValidationError("Invalid resolved IP address.", status_code=400) from exc
        if not ip_obj.is_global:
            raise FileValidationError("Private, loopback, or reserved network addresses are blocked.", status_code=400)

    return parsed


class _SafeRedirectHandler(urllib.request.HTTPRedirectHandler):
    max_redirections = 5

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        abs_url = urllib.parse.urljoin(req.full_url, newurl)
        validate_public_url(abs_url)
        return super().redirect_request(req, fp, code, msg, headers, abs_url)


def _guess_filename(final_url: str, headers, fallback_ext: str = ".pdf") -> str:
    cd = headers.get("Content-Disposition") or ""
    m_utf8 = re.search(r"filename\*=UTF-8''([^;]+)", cd, re.IGNORECASE)
    if m_utf8:
        name = urllib.parse.unquote(m_utf8.group(1).strip().strip('"'))
        name = Path(name.replace("\\", "/")).name
        if name:
            return name
    m_plain = re.search(r'filename="?([^";]+)"?', cd, re.IGNORECASE)
    if m_plain:
        name = Path(m_plain.group(1).replace("\\", "/")).name.strip()
        if name:
            return name

    path_name = Path(urllib.parse.unquote(urllib.parse.urlparse(final_url).path)).name
    if path_name and "." in path_name and path_name.lower() not in {"uc", "download"}:
        return path_name

    ctype = (headers.get("Content-Type") or "").split(";", 1)[0].strip().lower()
    ext = _CONTENT_TYPE_TO_EXT.get(ctype, fallback_ext)
    return f"imported_file{ext}"


def fetch_remote_file(
    raw_url: str,
    dest_path: Path,
    *,
    max_bytes: int,
    timeout_seconds: float = 20.0,
) -> tuple[Path, str, str]:
    """Safely download a public URL into dest_path with SSRF checks and size limit."""
    target_url = normalize_share_url(raw_url)
    validate_public_url(target_url)

    opener = urllib.request.build_opener(_SafeRedirectHandler)
    req = urllib.request.Request(
        target_url,
        headers={"User-Agent": "DocPress-Fetcher/1.0"},
        method="GET",
    )

    try:
        with opener.open(req, timeout=timeout_seconds) as resp:
            final_url = resp.geturl()
            content_type = (resp.headers.get("Content-Type") or "application/octet-stream").split(";", 1)[0].strip()
            cl = resp.headers.get("Content-Length")
            if cl and cl.isdigit() and int(cl) > max_bytes:
                limit_mb = max(1, max_bytes // (1024 * 1024))
                raise FileValidationError(f"Remote file exceeds the {limit_mb} MB limit.", status_code=413)

            written = 0
            dest_path.parent.mkdir(parents=True, exist_ok=True)
            with dest_path.open("wb") as out:
                while True:
                    chunk = resp.read(256 * 1024)
                    if not chunk:
                        break
                    written += len(chunk)
                    if written > max_bytes:
                        limit_mb = max(1, max_bytes // (1024 * 1024))
                        raise FileValidationError(f"Remote file exceeds the {limit_mb} MB limit.", status_code=413)
                    out.write(chunk)

            if written == 0:
                raise FileValidationError("The remote URL returned an empty file.", status_code=400)

            filename = _guess_filename(final_url, resp.headers)
            if content_type == "text/html" and "drive.google.com" in final_url:
                raise FileValidationError(
                    "This Google Drive link is private or requires confirmation. Make sure sharing is set to 'Anyone with the link'.",
                    status_code=400,
                )
            return dest_path, filename, content_type
    except FileValidationError:
        raise
    except urllib.error.HTTPError as exc:
        raise FileValidationError(f"Could not download file (remote server returned HTTP {exc.code}).", status_code=400) from exc
    except urllib.error.URLError as exc:
        raise FileValidationError(f"Could not reach URL: {exc.reason}", status_code=400) from exc
    except TimeoutError as exc:
        raise FileValidationError("Timed out while downloading the remote file.", status_code=504) from exc
