# Word to PDF Converter

Web app built with **FastAPI** and **LibreOffice headless** that converts `.docx`, `.doc`, `.rtf`, and `.odt` files to PDF.

## What's included

- **Browser UI** ([app/static/index.html](app/static/index.html)): drag-and-drop upload, live engine status, progress timer, PDF download, and optional inline preview (zero external CDN dependencies).
- **Deep file validation** ([app/validator.py](app/validator.py)):
  - Rejects unsupported extensions, empty files, and oversized uploads (streaming limit while saving to disk).
  - Checks real file headers and internal structure (catches renamed `.exe`/`.png`/`.txt`/`.zip` files).
  - Protects against ZIP bombs (entry count, total uncompressed size, and compression ratio checks for `.docx`/`.odt`).
  - Detects password-protected `.docx`/`.odt` files and rejects `.docx` files containing embedded macros (`word/vbaProject.bin`).
- **Hardened LibreOffice runner** ([app/converter.py](app/converter.py)):
  - Uses safe generated filenames (`input.docx`) inside an isolated per-job temp directory — the uploaded filename is never passed into a path or command.
  - Creates a dedicated LibreOffice user profile per job (`-env:UserInstallation=...`) so concurrent conversions never collide.
  - Sets `MacroSecurityLevel=3` and `BlockUntrustedRefererLinks=true` in `registrymodifications.xcu`.
  - Runs with `shell=False`, sanitized environment variables, concurrency semaphore, hard timeout, and process-tree kill on timeout.
  - Deletes uploaded and converted files immediately after the download finishes (or on error).
- **Containerized deployment** ([Dockerfile](Dockerfile), [docker-compose.yml](docker-compose.yml)): non-root user, read-only root filesystem, `tmpfs` scratch space, dropped capabilities, resource limits, and pre-installed **Hindi/Devanagari** and **Calibri/Cambria metric-compatible** fonts (`fonts-noto-core`, `fonts-lohit-deva`, `fonts-crosextra-carlito`, `fonts-crosextra-caladea`, `fonts-liberation`).

## Run with Docker (recommended)

Docker includes LibreOffice and all required fonts out of the box:

```bash
docker compose up --build
```

Open `http://127.0.0.1:8000`.

## Run locally (Python)

1. Install **LibreOffice** (ensure `soffice` is on `PATH`, or set `SOFFICE_PATH`).
2. Create a virtual environment and install dependencies:

```bash
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements-dev.txt
```

3. Start the server:

```bash
uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000`.

## Configuration (environment variables)

| Variable | Default | Description |
|---|---|---|
| `MAX_UPLOAD_MB` | `25` | Maximum uploaded file size (MB) |
| `MAX_UNCOMPRESSED_MB` | `150` | Maximum expanded size for `.docx`/`.odt` ZIP archives (MB) |
| `MAX_ZIP_ENTRIES` | `2500` | Maximum ZIP entries inside `.docx`/`.odt` |
| `CONVERSION_TIMEOUT_SECONDS` | `60` | Hard timeout per LibreOffice conversion |
| `MAX_CONCURRENT_CONVERSIONS` | `2` | Maximum simultaneous conversions |
| `QUEUE_WAIT_TIMEOUT_SECONDS` | `10` | How long a request waits for a free slot before returning HTTP 503 |
| `SOFFICE_PATH` | *(auto-detect)* | Explicit path to `soffice` / `libreoffice` |
| `CONVERTER_TEMP_DIR` | *(system temp)* | Directory for per-job isolated temp folders |

## Tests

```bash
pytest
```

## Production checklist notes

- **HTTPS:** Terminate TLS in front of this app using a reverse proxy (Caddy, Nginx, or Traefik).
- **Egress blocking:** For untrusted public uploads, run the converter container on a network without outbound internet access so even unexpected external references cannot phone home.
- **Custom fonts:** Copy any licensed/proprietary `.ttf`/`.otf` fonts your users rely on into `/usr/local/share/fonts/` in the `Dockerfile` and re-run `fc-cache -fv`, then test with 10–20 real documents (especially Hindi/non-English text, multi-page tables, headers/footers, equations, and tracked changes).
