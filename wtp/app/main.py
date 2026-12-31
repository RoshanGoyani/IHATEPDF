from __future__ import annotations

import asyncio
import json
import logging
import os
import shutil
import tempfile
import zipfile
from pathlib import Path
from urllib.parse import quote

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.background import BackgroundTask

from app.config import (
    ALL_OFFICE_EXTENSIONS,
    ALLOWED_EXTENSIONS,
    EXCEL_EXTENSIONS,
    HTML_EXTENSIONS,
    IMAGE_EXTENSIONS,
    MARKDOWN_EXTENSIONS,
    PDF_EXTENSIONS,
    PPT_EXTENSIONS,
    Settings,
    load_settings,
)
from app.advanced_tools import (
    compare_pdfs,
    crop_pdf,
    edit_pdf,
    extract_pages,
    fill_pdf_form,
    html_to_pdf,
    inspect_pdf,
    organize_pdf,
    pdf_to_excel,
    pdf_to_images,
    pdf_to_markdown,
    pdf_to_pdfa,
    pdf_to_powerpoint,
    pdf_to_word,
    redact_pdf,
    repair_pdf,
    scan_to_pdf,
    sign_pdf,
)
from app.extra_tools import (
    add_header_footer_bates,
    add_image_watermark,
    alternate_merge_pdfs,
    detect_blank_pages,
    edit_metadata,
    extract_images,
    flatten_pdf,
    markdown_to_pdf,
    n_up_pdf,
    pdf_to_text,
    remove_blank_pages,
    resize_pdf_pages,
    sanitize_pdf,
)
from app.url_import import fetch_remote_file
from app.docuflow_router import create_docuflow_router
from app.converter import ConversionError, convert_to_pdf, find_soffice
from app.pdf_tools import (
    add_page_numbers,
    add_watermark,
    compress_pdf,
    images_to_pdf,
    merge_pdfs,
    protect_pdf,
    remove_pages,
    rotate_pdf,
    split_pdf,
    unlock_pdf,
)
from app.validator import (
    FileValidationError,
    build_safe_output_filename,
    build_safe_pdf_filename,
    extract_safe_extension,
    validate_document_file,
)

logger = logging.getLogger("docpress")
STATIC_DIR = Path(__file__).parent / "static"


def _cleanup_dir(path: Path) -> None:
    shutil.rmtree(path, ignore_errors=True)


def _cleanup_and_release(job_dir: Path, semaphore: asyncio.Semaphore) -> None:
    try:
        _cleanup_dir(job_dir)
    finally:
        semaphore.release()


def _content_disposition_attachment(original_filename: str | None, target_ext: str = ".pdf") -> str:
    ascii_name, utf8_name = build_safe_output_filename(original_filename, target_ext)
    encoded = quote(utf8_name, safe="")
    return f'attachment; filename="{ascii_name}"; filename*=UTF-8\'\'{encoded}'


async def _save_upload_stream(
    upload: UploadFile,
    dest_path: Path,
    *,
    max_bytes: int,
    chunk_size: int,
) -> int:
    total = 0
    with dest_path.open("wb") as handle:
        while True:
            chunk = await upload.read(chunk_size)
            if not chunk:
                break
            total += len(chunk)
            if total > max_bytes:
                limit_mb = max(1, max_bytes // (1024 * 1024))
                raise FileValidationError(
                    f"File is too large. Maximum allowed size is {limit_mb} MB.",
                    status_code=413,
                )
            handle.write(chunk)
    return total


def _office_allowed_for_kind(kind: str) -> frozenset[str]:
    normalized = (kind or "word").lower()
    if normalized == "excel":
        return EXCEL_EXTENSIONS
    if normalized == "powerpoint":
        return PPT_EXTENSIONS
    if normalized == "word":
        return ALLOWED_EXTENSIONS
    return ALL_OFFICE_EXTENSIONS


def create_app(settings: Settings | None = None) -> FastAPI:
    cfg = settings or load_settings()
    semaphore = asyncio.Semaphore(cfg.max_concurrent_conversions)

    app = FastAPI(
        title="DocPress PDF Suite",
        version="2.0.0",
        docs_url="/docs",
        redoc_url=None,
    )
    app.state.settings = cfg
    app.state.semaphore = semaphore
    app.include_router(create_docuflow_router())

    @app.middleware("http")
    async def add_security_headers(request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "no-referrer"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        if not request.url.path.startswith("/docs"):
            response.headers["Content-Security-Policy"] = (
                "default-src 'self'; "
                "script-src 'self'; "
                "style-src 'self'; "
                "img-src 'self' data: blob:; "
                "connect-src 'self'; "
                "frame-src 'self' blob:; "
                "object-src 'none'; "
                "base-uri 'self'; "
                "frame-ancestors 'none'"
            )
        return response

    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

    async def _run_job(
        uploads: list[UploadFile],
        *,
        allowed: frozenset[str],
        min_files: int,
        max_files: int,
        worker,
    ):
        if len(uploads) < min_files:
            for u in uploads:
                await u.close()
            raise HTTPException(
                status_code=400,
                detail=f"Please upload at least {min_files} file(s).",
            )
        if len(uploads) > max_files:
            for u in uploads:
                await u.close()
            raise HTTPException(
                status_code=400,
                detail=f"Too many files. Maximum allowed per request is {max_files}.",
            )

        # Validate extensions before acquiring semaphore.
        extensions: list[str] = []
        try:
            for u in uploads:
                extensions.append(extract_safe_extension(u.filename, allowed))
        except FileValidationError as exc:
            for u in uploads:
                await u.close()
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

        acquired = False
        try:
            await asyncio.wait_for(semaphore.acquire(), timeout=cfg.queue_wait_timeout_seconds)
            acquired = True
        except TimeoutError as exc:
            for u in uploads:
                await u.close()
            raise HTTPException(
                status_code=503,
                detail="Server is busy processing other documents. Please try again shortly.",
            ) from exc

        job_dir: Path | None = None
        cleanup_scheduled = False
        try:
            parent_dir = str(cfg.temp_dir) if cfg.temp_dir else None
            if parent_dir:
                Path(parent_dir).mkdir(parents=True, exist_ok=True)
            job_dir = Path(tempfile.mkdtemp(prefix="wtp_", dir=parent_dir))
            output_dir = job_dir / "output"
            output_dir.mkdir(parents=True, exist_ok=True)

            saved_items: list[tuple[Path, str | None]] = []
            max_total_bytes = cfg.max_upload_bytes * 4
            running_total = 0
            for idx, (upload, ext) in enumerate(zip(uploads, extensions), start=1):
                # Never use user-provided filenames in filesystem paths or commands.
                dest = job_dir / f"input_{idx:03d}{ext}"
                written = await _save_upload_stream(
                    upload,
                    dest,
                    max_bytes=cfg.max_upload_bytes,
                    chunk_size=cfg.upload_chunk_size,
                )
                running_total += written
                if running_total > max_total_bytes:
                    limit_mb = max(1, max_total_bytes // (1024 * 1024))
                    raise FileValidationError(
                        f"Combined upload size exceeds {limit_mb} MB.",
                        status_code=413,
                    )
                await asyncio.to_thread(
                    validate_document_file,
                    dest,
                    ext,
                    max_upload_bytes=cfg.max_upload_bytes,
                    max_uncompressed_bytes=cfg.max_uncompressed_bytes,
                    max_zip_entries=cfg.max_zip_entries,
                    allowed=allowed,
                )
                saved_items.append((dest, upload.filename))

            out_path, download_name, media_type, extra_headers = await asyncio.to_thread(
                worker, saved_items, output_dir, job_dir
            )

            target_ext = Path(download_name).suffix or ".pdf"
            headers = {
                "Content-Disposition": _content_disposition_attachment(download_name, target_ext),
                "Cache-Control": "no-store",
            }
            if extra_headers:
                headers.update(extra_headers)

            cleanup_scheduled = True
            return FileResponse(
                path=out_path,
                media_type=media_type,
                headers=headers,
                background=BackgroundTask(_cleanup_and_release, job_dir, semaphore),
            )
        except FileValidationError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except ConversionError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except Exception as exc:
            logger.exception("Unexpected error during document processing")
            raise HTTPException(
                status_code=500,
                detail="An unexpected error occurred while processing the file.",
            ) from exc
        finally:
            for u in uploads:
                await u.close()
            if not cleanup_scheduled:
                if job_dir is not None:
                    _cleanup_dir(job_dir)
                if acquired:
                    semaphore.release()

    async def _run_json_job(
        uploads: list[UploadFile],
        *,
        allowed: frozenset[str],
        min_files: int,
        max_files: int,
        worker,
    ):
        if len(uploads) < min_files or len(uploads) > max_files:
            for u in uploads:
                await u.close()
            raise HTTPException(
                status_code=400,
                detail=f"Please upload between {min_files} and {max_files} file(s).",
            )
        extensions: list[str] = []
        try:
            for u in uploads:
                extensions.append(extract_safe_extension(u.filename, allowed))
        except FileValidationError as exc:
            for u in uploads:
                await u.close()
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

        acquired = False
        try:
            await asyncio.wait_for(semaphore.acquire(), timeout=cfg.queue_wait_timeout_seconds)
            acquired = True
        except TimeoutError as exc:
            for u in uploads:
                await u.close()
            raise HTTPException(
                status_code=503,
                detail="Server is busy processing other documents. Please try again shortly.",
            ) from exc

        job_dir: Path | None = None
        try:
            parent_dir = str(cfg.temp_dir) if cfg.temp_dir else None
            if parent_dir:
                Path(parent_dir).mkdir(parents=True, exist_ok=True)
            job_dir = Path(tempfile.mkdtemp(prefix="wtp_", dir=parent_dir))
            saved_paths: list[Path] = []
            for idx, (upload, ext) in enumerate(zip(uploads, extensions), start=1):
                dest = job_dir / f"input_{idx:03d}{ext}"
                await _save_upload_stream(
                    upload,
                    dest,
                    max_bytes=cfg.max_upload_bytes,
                    chunk_size=cfg.upload_chunk_size,
                )
                await asyncio.to_thread(
                    validate_document_file,
                    dest,
                    ext,
                    max_upload_bytes=cfg.max_upload_bytes,
                    max_uncompressed_bytes=cfg.max_uncompressed_bytes,
                    max_zip_entries=cfg.max_zip_entries,
                    allowed=allowed,
                )
                saved_paths.append(dest)
            payload = await asyncio.to_thread(worker, saved_paths)
            return JSONResponse(payload)
        except FileValidationError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except ConversionError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except Exception as exc:
            logger.exception("Unexpected error during JSON document job")
            raise HTTPException(status_code=500, detail="An unexpected error occurred.") from exc
        finally:
            for u in uploads:
                await u.close()
            if job_dir is not None:
                _cleanup_dir(job_dir)
            if acquired:
                semaphore.release()

    @app.get("/", response_class=HTMLResponse)
    async def index() -> FileResponse:
        return FileResponse(STATIC_DIR / "index.html", media_type="text/html")

    @app.get("/api/health")
    async def health() -> JSONResponse:
        soffice = find_soffice(cfg.soffice_path)
        return JSONResponse(
            {
                "status": "ok" if soffice else "degraded",
                "libreoffice_available": bool(soffice),
                "gdrive_configured": bool(os.getenv("GOOGLE_DRIVE_API_KEY", "").strip() and os.getenv("GOOGLE_DRIVE_CLIENT_ID", "").strip()),
                "dropbox_configured": bool(os.getenv("DROPBOX_APP_KEY", "").strip()),
                "allowed_extensions": sorted(ALLOWED_EXTENSIONS),
                "excel_extensions": sorted(EXCEL_EXTENSIONS),
                "powerpoint_extensions": sorted(PPT_EXTENSIONS),
                "image_extensions": sorted(IMAGE_EXTENSIONS),
                "html_extensions": sorted(HTML_EXTENSIONS),
                "pdf_extensions": sorted(PDF_EXTENSIONS),
                "max_upload_mb": cfg.max_upload_bytes // (1024 * 1024),
                "timeout_seconds": cfg.conversion_timeout_seconds,
                "max_concurrent_conversions": cfg.max_concurrent_conversions,
            }
        )

    # Backwards-compatible single Word-to-PDF endpoint.
    @app.post("/api/convert")
    async def convert_endpoint(file: UploadFile = File(...)):
        try:
            ext = extract_safe_extension(file.filename, ALLOWED_EXTENSIONS)
        except FileValidationError as exc:
            await file.close()
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

        acquired = False
        try:
            await asyncio.wait_for(semaphore.acquire(), timeout=cfg.queue_wait_timeout_seconds)
            acquired = True
        except TimeoutError as exc:
            await file.close()
            raise HTTPException(
                status_code=503,
                detail="Server is busy converting other documents. Please try again shortly.",
            ) from exc

        job_dir: Path | None = None
        cleanup_scheduled = False
        try:
            parent_dir = str(cfg.temp_dir) if cfg.temp_dir else None
            if parent_dir:
                Path(parent_dir).mkdir(parents=True, exist_ok=True)
            job_dir = Path(tempfile.mkdtemp(prefix="wtp_", dir=parent_dir))
            input_path = job_dir / f"input{ext}"
            output_dir = job_dir / "output"

            await _save_upload_stream(
                file,
                input_path,
                max_bytes=cfg.max_upload_bytes,
                chunk_size=cfg.upload_chunk_size,
            )
            await asyncio.to_thread(
                validate_document_file,
                input_path,
                ext,
                max_upload_bytes=cfg.max_upload_bytes,
                max_uncompressed_bytes=cfg.max_uncompressed_bytes,
                max_zip_entries=cfg.max_zip_entries,
            )
            pdf_path = await asyncio.to_thread(
                convert_to_pdf, input_path, output_dir, job_dir, cfg
            )

            ascii_name, utf8_name = build_safe_pdf_filename(file.filename)
            encoded = quote(utf8_name, safe="")
            disposition = f'attachment; filename="{ascii_name}"; filename*=UTF-8\'\'{encoded}'
            cleanup_scheduled = True
            return FileResponse(
                path=pdf_path,
                media_type="application/pdf",
                headers={
                    "Content-Disposition": disposition,
                    "Cache-Control": "no-store",
                },
                background=BackgroundTask(_cleanup_and_release, job_dir, semaphore),
            )
        except FileValidationError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except ConversionError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except Exception as exc:
            logger.exception("Unexpected error during document conversion")
            raise HTTPException(
                status_code=500,
                detail="An unexpected error occurred while converting the file.",
            ) from exc
        finally:
            await file.close()
            if not cleanup_scheduled:
                if job_dir is not None:
                    _cleanup_dir(job_dir)
                if acquired:
                    semaphore.release()

    @app.post("/api/tools/office-to-pdf")
    async def office_to_pdf_tool(
        files: list[UploadFile] = File(...),
        kind: str = Form("word"),
    ):
        allowed = _office_allowed_for_kind(kind)

        def worker(items: list[tuple[Path, str | None]], output_dir: Path, job_dir: Path):
            if len(items) == 1:
                src, orig_name = items[0]
                pdf_path = convert_to_pdf(src, output_dir, job_dir, cfg)
                return pdf_path, f"{Path(orig_name or 'document').stem}.pdf", "application/pdf", None

            zip_path = output_dir / "converted_pdfs.zip"
            used_names: dict[str, int] = {}
            with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
                for idx, (src, orig_name) in enumerate(items, start=1):
                    sub_job = job_dir / f"sub_{idx:03d}"
                    sub_out = sub_job / "output"
                    sub_job.mkdir(parents=True, exist_ok=True)
                    pdf_path = convert_to_pdf(src, sub_out, sub_job, cfg)
                    _, utf8_name = build_safe_pdf_filename(orig_name or f"document_{idx}")
                    count = used_names.get(utf8_name, 0)
                    used_names[utf8_name] = count + 1
                    entry_name = (
                        f"{Path(utf8_name).stem}_{count + 1}.pdf" if count > 0 else utf8_name
                    )
                    zf.write(pdf_path, arcname=entry_name)
            return zip_path, "converted_pdfs.zip", "application/zip", None

        return await _run_job(files, allowed=allowed, min_files=1, max_files=15, worker=worker)

    @app.post("/api/tools/merge")
    async def merge_tool(files: list[UploadFile] = File(...)):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            out = merge_pdfs([p for p, _ in items], output_dir / "merged.pdf")
            return out, "merged.pdf", "application/pdf", None

        return await _run_job(files, allowed=PDF_EXTENSIONS, min_files=2, max_files=20, worker=worker)

    @app.post("/api/tools/split")
    async def split_tool(
        file: UploadFile = File(...),
        mode: str = Form("range"),
        page_ranges: str = Form(""),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path, ext = split_pdf(src, output_dir, mode=mode.lower(), page_ranges=page_ranges)
            stem = Path(orig_name or "document").stem
            media = "application/zip" if ext == ".zip" else "application/pdf"
            dl_name = f"{stem}_split{ext}" if ext == ".zip" else f"{stem}_extracted{ext}"
            return out_path, dl_name, media, None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/remove-pages")
    async def remove_pages_tool(
        file: UploadFile = File(...),
        page_ranges: str = Form(...),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = remove_pages(src, output_dir / "cleaned.pdf", page_ranges)
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_removed.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/rotate")
    async def rotate_tool(
        file: UploadFile = File(...),
        angle: int = Form(90),
        page_ranges: str = Form(""),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = rotate_pdf(src, output_dir / "rotated.pdf", angle=angle, page_ranges=page_ranges)
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_rotated.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/compress")
    async def compress_tool(
        file: UploadFile = File(...),
        strip_metadata: bool = Form(False),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path, before_b, after_b = compress_pdf(
                src, output_dir / "compressed.pdf", strip_metadata=strip_metadata
            )
            stem = Path(orig_name or "document").stem
            headers = {
                "X-Original-Bytes": str(before_b),
                "X-Compressed-Bytes": str(after_b),
            }
            return out_path, f"{stem}_compressed.pdf", "application/pdf", headers

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/protect")
    async def protect_tool(
        file: UploadFile = File(...),
        password: str = Form(...),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = protect_pdf(src, output_dir / "protected.pdf", password=password)
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_protected.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/unlock")
    async def unlock_tool(
        file: UploadFile = File(...),
        password: str = Form(...),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = unlock_pdf(src, output_dir / "unlocked.pdf", password=password)
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_unlocked.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/images-to-pdf")
    async def images_to_pdf_tool(
        files: list[UploadFile] = File(...),
        page_size: str = Form("a4"),
        orientation: str = Form("auto"),
        margin: str = Form("small"),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            out_path = images_to_pdf(
                [p for p, _ in items],
                output_dir / "images.pdf",
                page_size=page_size,
                orientation=orientation,
                margin=margin,
            )
            dl_name = f"{Path(items[0][1] or 'images').stem}.pdf" if len(items) == 1 else "images.pdf"
            return out_path, dl_name, "application/pdf", None

        return await _run_job(files, allowed=IMAGE_EXTENSIONS, min_files=1, max_files=30, worker=worker)

    @app.post("/api/tools/page-numbers")
    async def page_numbers_tool(
        file: UploadFile = File(...),
        position: str = Form("bottom-center"),
        label_format: str = Form("number"),
        font_size: int = Form(11),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = add_page_numbers(
                src,
                output_dir / "numbered.pdf",
                position=position,
                label_format=label_format,
                font_size=font_size,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_numbered.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/watermark")
    async def watermark_tool(
        file: UploadFile = File(...),
        text: str = Form(...),
        opacity: float = Form(0.25),
        angle: int = Form(45),
        font_size: int = Form(44),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = add_watermark(
                src,
                output_dir / "watermarked.pdf",
                text=text,
                opacity=opacity,
                angle=angle,
                font_size=font_size,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_watermarked.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/inspect")
    async def inspect_tool(file: UploadFile = File(...)):
        return await _run_json_job(
            [file],
            allowed=PDF_EXTENSIONS,
            min_files=1,
            max_files=1,
            worker=lambda paths: inspect_pdf(paths[0]),
        )

    @app.post("/api/tools/extract-pages")
    async def extract_pages_tool(
        file: UploadFile = File(...),
        page_ranges: str = Form(...),
        separate: bool = Form(False),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path, ext = extract_pages(src, output_dir, page_ranges=page_ranges, separate=separate)
            stem = Path(orig_name or "document").stem
            media = "application/zip" if ext == ".zip" else "application/pdf"
            return out_path, f"{stem}_extracted{ext}", media, None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/organize")
    async def organize_tool(
        file: UploadFile = File(...),
        plan_json: str = Form(...),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = organize_pdf(src, output_dir / "organized.pdf", plan_json)
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_organized.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/scan-to-pdf")
    async def scan_to_pdf_tool(
        files: list[UploadFile] = File(...),
        filter_mode: str = Form("enhanced"),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            out_path = scan_to_pdf([p for p, _ in items], output_dir / "scanned.pdf", filter_mode=filter_mode)
            return out_path, "scanned.pdf", "application/pdf", None

        return await _run_job(files, allowed=IMAGE_EXTENSIONS, min_files=1, max_files=30, worker=worker)

    @app.post("/api/tools/repair")
    async def repair_tool(file: UploadFile = File(...)):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = repair_pdf(src, output_dir / "repaired.pdf")
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_repaired.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/html-to-pdf")
    async def html_to_pdf_tool(
        file: UploadFile | None = File(None),
        html_text: str = Form(""),
    ):
        if file is not None and file.filename:
            def worker(items: list[tuple[Path, str | None]], output_dir: Path, job_dir: Path):
                src, orig_name = items[0]
                raw = src.read_text(encoding="utf-8", errors="replace")
                out_path = html_to_pdf(raw, output_dir, job_dir, cfg)
                stem = Path(orig_name or "page").stem
                return out_path, f"{stem}.pdf", "application/pdf", None

            return await _run_job([file], allowed=HTML_EXTENSIONS, min_files=1, max_files=1, worker=worker)

        if not html_text.strip():
            raise HTTPException(status_code=400, detail="Please upload an HTML file or paste HTML content.")
        if len(html_text.encode("utf-8")) > cfg.max_upload_bytes:
            raise HTTPException(status_code=413, detail="HTML input is too large.")

        acquired = False
        try:
            await asyncio.wait_for(semaphore.acquire(), timeout=cfg.queue_wait_timeout_seconds)
            acquired = True
        except TimeoutError as exc:
            raise HTTPException(status_code=503, detail="Server is busy. Please try again shortly.") from exc

        job_dir: Path | None = None
        cleanup_scheduled = False
        try:
            parent_dir = str(cfg.temp_dir) if cfg.temp_dir else None
            if parent_dir:
                Path(parent_dir).mkdir(parents=True, exist_ok=True)
            job_dir = Path(tempfile.mkdtemp(prefix="wtp_", dir=parent_dir))
            output_dir = job_dir / "output"
            out_path = await asyncio.to_thread(html_to_pdf, html_text, output_dir, job_dir, cfg)
            cleanup_scheduled = True
            return FileResponse(
                path=out_path,
                media_type="application/pdf",
                headers={
                    "Content-Disposition": _content_disposition_attachment("webpage.pdf", ".pdf"),
                    "Cache-Control": "no-store",
                },
                background=BackgroundTask(_cleanup_and_release, job_dir, semaphore),
            )
        except (FileValidationError, ConversionError) as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        finally:
            if not cleanup_scheduled:
                if job_dir is not None:
                    _cleanup_dir(job_dir)
                if acquired:
                    semaphore.release()

    @app.post("/api/tools/pdf-to-jpg")
    async def pdf_to_jpg_tool(
        file: UploadFile = File(...),
        img_format: str = Form("jpg"),
        dpi: int = Form(150),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path, ext, media = pdf_to_images(src, output_dir, img_format=img_format, dpi=dpi)
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_images{ext}", media, None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/pdf-to-word")
    async def pdf_to_word_tool(file: UploadFile = File(...)):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = pdf_to_word(src, output_dir / "converted.docx")
            stem = Path(orig_name or "document").stem
            media = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            return out_path, f"{stem}.docx", media, None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/pdf-to-powerpoint")
    async def pdf_to_powerpoint_tool(
        file: UploadFile = File(...),
        dpi: int = Form(150),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = pdf_to_powerpoint(src, output_dir / "slides.pptx", dpi=dpi)
            stem = Path(orig_name or "document").stem
            media = "application/vnd.openxmlformats-officedocument.presentationml.presentation"
            return out_path, f"{stem}.pptx", media, None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/pdf-to-excel")
    async def pdf_to_excel_tool(file: UploadFile = File(...)):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = pdf_to_excel(src, output_dir / "tables.xlsx")
            stem = Path(orig_name or "document").stem
            media = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            return out_path, f"{stem}.xlsx", media, None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/pdf-to-pdfa")
    async def pdf_to_pdfa_tool(file: UploadFile = File(...)):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, job_dir: Path):
            src, orig_name = items[0]
            out_path = pdf_to_pdfa(src, output_dir, job_dir, cfg)
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_pdfa.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/crop")
    async def crop_tool(
        file: UploadFile = File(...),
        top_pt: float = Form(0),
        right_pt: float = Form(0),
        bottom_pt: float = Form(0),
        left_pt: float = Form(0),
        page_ranges: str = Form(""),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = crop_pdf(
                src,
                output_dir / "cropped.pdf",
                top_pt=top_pt,
                right_pt=right_pt,
                bottom_pt=bottom_pt,
                left_pt=left_pt,
                page_ranges=page_ranges,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_cropped.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/edit")
    async def edit_tool(
        file: UploadFile = File(...),
        page_number: int = Form(1),
        action: str = Form("text"),
        text: str = Form(""),
        x_pct: float = Form(10),
        y_pct: float = Form(10),
        width_pct: float = Form(30),
        height_pct: float = Form(8),
        font_size: int = Form(16),
        color_hex: str = Form("#e5322d"),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = edit_pdf(
                src,
                output_dir / "edited.pdf",
                page_number=page_number,
                action=action,
                text=text,
                x_pct=x_pct,
                y_pct=y_pct,
                width_pct=width_pct,
                height_pct=height_pct,
                font_size=font_size,
                color_hex=color_hex,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_edited.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/forms")
    async def forms_tool(
        file: UploadFile = File(...),
        values_json: str = Form("{}"),
        flatten: bool = Form(False),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = fill_pdf_form(
                src, output_dir / "filled.pdf", values_json=values_json, flatten=flatten
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_filled.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/sign")
    async def sign_tool(
        file: UploadFile = File(...),
        page_number: int = Form(1),
        position: str = Form("bottom-right"),
        signature_data_url: str = Form(""),
        signature_text: str = Form(""),
        include_date: bool = Form(True),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = sign_pdf(
                src,
                output_dir / "signed.pdf",
                page_number=page_number,
                position=position,
                signature_data_url=signature_data_url,
                signature_text=signature_text,
                include_date=include_date,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_signed.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/redact")
    async def redact_tool(
        file: UploadFile = File(...),
        search_terms: str = Form(...),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path, hits = redact_pdf(src, output_dir / "redacted.pdf", search_terms=search_terms)
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_redacted.pdf", "application/pdf", {"X-Redaction-Count": str(hits)}

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/compare")
    async def compare_tool(files: list[UploadFile] = File(...)):
        return await _run_json_job(
            files,
            allowed=PDF_EXTENSIONS,
            min_files=2,
            max_files=2,
            worker=lambda paths: compare_pdfs(paths[0], paths[1]),
        )

    @app.post("/api/tools/pdf-to-markdown")
    async def pdf_to_markdown_tool(file: UploadFile = File(...)):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path, _md = pdf_to_markdown(src, output_dir / "document.md")
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}.md", "text/markdown; charset=utf-8", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    # ---- 12 New Tools (DocPress 30 -> 42) ----

    @app.post("/api/tools/pdf-to-text")
    async def pdf_to_text_tool(
        file: UploadFile = File(...),
        page_ranges: str = Form(""),
        include_separators: bool = Form(True),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path, _txt, pages = pdf_to_text(
                src, output_dir / "document.txt",
                page_ranges=page_ranges,
                include_separators=include_separators,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}.txt", "text/plain; charset=utf-8", {"X-Page-Count": str(pages)}

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/extract-images")
    async def extract_images_tool(
        file: UploadFile = File(...),
        min_width: int = Form(50),
        min_height: int = Form(50),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path, count = extract_images(
                src, output_dir / "images.zip",
                min_width=min_width,
                min_height=min_height,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_images.zip", "application/zip", {"X-Image-Count": str(count)}

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/metadata")
    async def metadata_tool(
        file: UploadFile = File(...),
        title: str = Form(""),
        author: str = Form(""),
        subject: str = Form(""),
        keywords: str = Form(""),
        clear_all: bool = Form(False),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = edit_metadata(
                src, output_dir / "metadata.pdf",
                title=title,
                author=author,
                subject=subject,
                keywords=keywords,
                clear_all=clear_all,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_metadata.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/flatten")
    async def flatten_tool(
        file: UploadFile = File(...),
        target: str = Form("both"),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = flatten_pdf(src, output_dir / "flattened.pdf", target=target)
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_flattened.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/sanitize")
    async def sanitize_tool(
        file: UploadFile = File(...),
        remove_javascript: bool = Form(True),
        remove_attachments: bool = Form(True),
        remove_metadata: bool = Form(True),
        remove_hidden_text: bool = Form(True),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path, removed = sanitize_pdf(
                src, output_dir / "sanitized.pdf",
                remove_javascript=remove_javascript,
                remove_attachments=remove_attachments,
                remove_metadata=remove_metadata,
                remove_hidden_text=remove_hidden_text,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_sanitized.pdf", "application/pdf", {"X-Sanitize-Removed": ", ".join(removed)}

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/alternate-merge")
    async def alternate_merge_tool(
        files: list[UploadFile] = File(...),
        reverse_second: bool = Form(False),
        chunk_size: int = Form(1),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            out_path = alternate_merge_pdfs(
                items[0][0], items[1][0], output_dir / "mixed.pdf",
                reverse_second=reverse_second,
                chunk_size=chunk_size,
            )
            return out_path, "mixed.pdf", "application/pdf", None

        return await _run_job(files, allowed=PDF_EXTENSIONS, min_files=2, max_files=2, worker=worker)

    @app.post("/api/tools/n-up")
    async def n_up_tool(
        file: UploadFile = File(...),
        pages_per_sheet: int = Form(4),
        page_size: str = Form("a4"),
        margin_pt: float = Form(20.0),
        show_border: bool = Form(True),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = n_up_pdf(
                src, output_dir / "nup.pdf",
                pages_per_sheet=pages_per_sheet,
                page_size=page_size,
                margin_pt=margin_pt,
                show_border=show_border,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_{pages_per_sheet}up.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/resize")
    async def resize_tool(
        file: UploadFile = File(...),
        page_size: str = Form("a4"),
        custom_width_pt: float = Form(595.28),
        custom_height_pt: float = Form(841.89),
        mode: str = Form("fit"),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = resize_pdf_pages(
                src, output_dir / "resized.pdf",
                page_size=page_size,
                custom_width_pt=custom_width_pt,
                custom_height_pt=custom_height_pt,
                mode=mode,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_resized.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/header-footer")
    async def header_footer_tool(
        file: UploadFile = File(...),
        header_left: str = Form(""),
        header_center: str = Form(""),
        header_right: str = Form(""),
        footer_left: str = Form(""),
        footer_center: str = Form(""),
        footer_right: str = Form(""),
        include_date: bool = Form(False),
        bates_prefix: str = Form(""),
        bates_start: int = Form(1),
        bates_digits: int = Form(6),
        font_size: int = Form(9),
        page_ranges: str = Form(""),
    ):
        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path = add_header_footer_bates(
                src, output_dir / "header_footer.pdf",
                header_left=header_left,
                header_center=header_center,
                header_right=header_right,
                footer_left=footer_left,
                footer_center=footer_center,
                footer_right=footer_right,
                include_date=include_date,
                bates_prefix=bates_prefix,
                bates_start=bates_start,
                bates_digits=bates_digits,
                font_size=font_size,
                page_ranges=page_ranges,
            )
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_stamped.pdf", "application/pdf", None

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/image-watermark")
    async def image_watermark_tool(
        pdf_file: UploadFile = File(...),
        image_file: UploadFile = File(...),
        position: str = Form("center"),
        scale_pct: float = Form(40.0),
        opacity: float = Form(0.35),
        layer: str = Form("over"),
        page_ranges: str = Form(""),
    ):
        try:
            pdf_ext = extract_safe_extension(pdf_file.filename, PDF_EXTENSIONS)
            img_ext = extract_safe_extension(image_file.filename, IMAGE_EXTENSIONS)
        except FileValidationError as exc:
            await pdf_file.close()
            await image_file.close()
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

        acquired = False
        try:
            await asyncio.wait_for(semaphore.acquire(), timeout=cfg.queue_wait_timeout_seconds)
            acquired = True
        except TimeoutError as exc:
            await pdf_file.close()
            await image_file.close()
            raise HTTPException(status_code=503, detail="Server is busy. Please try again shortly.") from exc

        job_dir: Path | None = None
        cleanup_scheduled = False
        try:
            parent_dir = str(cfg.temp_dir) if cfg.temp_dir else None
            if parent_dir:
                Path(parent_dir).mkdir(parents=True, exist_ok=True)
            job_dir = Path(tempfile.mkdtemp(prefix="wtp_", dir=parent_dir))
            output_dir = job_dir / "output"
            output_dir.mkdir(parents=True, exist_ok=True)

            pdf_dest = job_dir / f"input_pdf{pdf_ext}"
            img_dest = job_dir / f"input_img{img_ext}"
            await _save_upload_stream(pdf_file, pdf_dest, max_bytes=cfg.max_upload_bytes, chunk_size=cfg.upload_chunk_size)
            await _save_upload_stream(image_file, img_dest, max_bytes=cfg.max_upload_bytes, chunk_size=cfg.upload_chunk_size)

            await asyncio.to_thread(
                validate_document_file, pdf_dest, pdf_ext,
                max_upload_bytes=cfg.max_upload_bytes,
                max_uncompressed_bytes=cfg.max_uncompressed_bytes,
                max_zip_entries=cfg.max_zip_entries,
                allowed=PDF_EXTENSIONS,
            )
            await asyncio.to_thread(
                validate_document_file, img_dest, img_ext,
                max_upload_bytes=cfg.max_upload_bytes,
                max_uncompressed_bytes=cfg.max_uncompressed_bytes,
                max_zip_entries=cfg.max_zip_entries,
                allowed=IMAGE_EXTENSIONS,
            )

            out_path = await asyncio.to_thread(
                add_image_watermark,
                pdf_dest,
                img_dest,
                output_dir / "watermarked.pdf",
                position=position,
                scale_pct=scale_pct,
                opacity=opacity,
                layer=layer,
                page_ranges=page_ranges,
            )
            stem = Path(pdf_file.filename or "document").stem
            download_name = f"{stem}_img_watermarked.pdf"
            headers = {
                "Content-Disposition": _content_disposition_attachment(download_name, ".pdf"),
                "Cache-Control": "no-store",
            }
            cleanup_scheduled = True
            return FileResponse(
                path=out_path,
                media_type="application/pdf",
                headers=headers,
                background=BackgroundTask(_cleanup_and_release, job_dir, semaphore),
            )
        except FileValidationError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except Exception as exc:
            logger.exception("Image watermark job failed")
            raise HTTPException(status_code=500, detail="Could not apply image watermark.") from exc
        finally:
            await pdf_file.close()
            await image_file.close()
            if not cleanup_scheduled:
                if job_dir is not None:
                    shutil.rmtree(job_dir, ignore_errors=True)
                if acquired:
                    semaphore.release()

    @app.post("/api/tools/markdown-to-pdf")
    async def markdown_to_pdf_tool(
        file: UploadFile | None = File(None),
        markdown_text: str = Form(""),
        page_size: str = Form("a4"),
        margin_mm: int = Form(18),
    ):
        if file is not None and file.filename:
            def worker(items: list[tuple[Path, str | None]], output_dir: Path, job_dir: Path):
                src, orig_name = items[0]
                text = src.read_text(encoding="utf-8", errors="replace")
                out_path = markdown_to_pdf(text, output_dir, job_dir, cfg, page_size=page_size, margin_mm=margin_mm)
                stem = Path(orig_name or "document").stem
                return out_path, f"{stem}.pdf", "application/pdf", None

            return await _run_job([file], allowed=MARKDOWN_EXTENSIONS, min_files=1, max_files=1, worker=worker)

        raw = (markdown_text or "").strip()
        if not raw:
            raise HTTPException(status_code=400, detail="Upload a Markdown file or paste some Markdown text.")
        if len(raw.encode("utf-8")) > 2 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="Pasted Markdown exceeds the 2 MB limit.")

        acquired = False
        try:
            await asyncio.wait_for(semaphore.acquire(), timeout=cfg.queue_wait_timeout_seconds)
            acquired = True
        except TimeoutError as exc:
            raise HTTPException(status_code=503, detail="Server is busy. Please try again shortly.") from exc

        job_dir: Path | None = None
        cleanup_scheduled = False
        try:
            parent_dir = str(cfg.temp_dir) if cfg.temp_dir else None
            if parent_dir:
                Path(parent_dir).mkdir(parents=True, exist_ok=True)
            job_dir = Path(tempfile.mkdtemp(prefix="wtp_", dir=parent_dir))
            output_dir = job_dir / "output"
            output_dir.mkdir(parents=True, exist_ok=True)

            out_path = await asyncio.to_thread(
                markdown_to_pdf, raw, output_dir, job_dir, cfg,
                page_size=page_size, margin_mm=margin_mm,
            )
            cleanup_scheduled = True
            return FileResponse(
                path=out_path,
                media_type="application/pdf",
                headers={
                    "Content-Disposition": _content_disposition_attachment("document.pdf", ".pdf"),
                    "Cache-Control": "no-store",
                },
                background=BackgroundTask(_cleanup_and_release, job_dir, semaphore),
            )
        except FileValidationError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except ConversionError as exc:
            raise HTTPException(status_code=500, detail=str(exc)) from exc
        finally:
            if not cleanup_scheduled:
                if job_dir is not None:
                    shutil.rmtree(job_dir, ignore_errors=True)
                if acquired:
                    semaphore.release()

    @app.post("/api/tools/detect-blank")
    async def detect_blank_tool(
        file: UploadFile = File(...),
        threshold: float = Form(0.001),
    ):
        return await _run_json_job(
            [file],
            allowed=PDF_EXTENSIONS,
            min_files=1,
            max_files=1,
            worker=lambda paths: detect_blank_pages(paths[0], threshold=threshold),
        )

    @app.post("/api/tools/remove-blank-pages")
    async def remove_blank_pages_tool(
        file: UploadFile = File(...),
        remove_pages_json: str = Form("[]"),
    ):
        try:
            parsed = json.loads(remove_pages_json or "[]")
            drop_list = [int(x) for x in parsed if isinstance(x, (int, float, str)) and str(x).isdigit()]
        except Exception as exc:
            await file.close()
            raise HTTPException(status_code=400, detail="Invalid page selection payload.") from exc

        def worker(items: list[tuple[Path, str | None]], output_dir: Path, _job_dir: Path):
            src, orig_name = items[0]
            out_path, removed_count = remove_blank_pages(src, output_dir / "cleaned.pdf", remove_pages=drop_list)
            stem = Path(orig_name or "document").stem
            return out_path, f"{stem}_no_blanks.pdf", "application/pdf", {"X-Removed-Count": str(removed_count)}

        return await _run_job([file], allowed=PDF_EXTENSIONS, min_files=1, max_files=1, worker=worker)

    @app.post("/api/tools/fetch-url")
    async def fetch_url_tool(url: str = Form("")):
        acquired = False
        try:
            await asyncio.wait_for(semaphore.acquire(), timeout=cfg.queue_wait_timeout_seconds)
            acquired = True
        except TimeoutError as exc:
            raise HTTPException(status_code=503, detail="Server is busy. Please try again shortly.") from exc

        job_dir: Path | None = None
        cleanup_scheduled = False
        try:
            parent_dir = str(cfg.temp_dir) if cfg.temp_dir else None
            if parent_dir:
                Path(parent_dir).mkdir(parents=True, exist_ok=True)
            job_dir = Path(tempfile.mkdtemp(prefix="wtp_", dir=parent_dir))
            dest = job_dir / "fetched_file"
            out_path, filename, content_type = await asyncio.to_thread(
                fetch_remote_file,
                url,
                dest,
                max_bytes=cfg.max_upload_bytes,
                timeout_seconds=20.0,
            )
            ext = Path(filename).suffix or ".pdf"
            cleanup_scheduled = True
            return FileResponse(
                path=out_path,
                media_type=content_type or "application/octet-stream",
                headers={
                    "Content-Disposition": _content_disposition_attachment(filename, ext),
                    "Cache-Control": "no-store",
                },
                background=BackgroundTask(_cleanup_and_release, job_dir, semaphore),
            )
        except FileValidationError as exc:
            raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
        except Exception as exc:
            logger.exception("URL fetch failed")
            raise HTTPException(status_code=400, detail="Could not download file from that URL.") from exc
        finally:
            if not cleanup_scheduled:
                if job_dir is not None:
                    shutil.rmtree(job_dir, ignore_errors=True)
                if acquired:
                    semaphore.release()

    return app


app = create_app()
