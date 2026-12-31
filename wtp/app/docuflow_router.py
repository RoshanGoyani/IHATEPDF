"""FastAPI router exposing DocPress Advanced PDF, Word (.docx), and PowerPoint (.pptx) tools."""
from __future__ import annotations

import asyncio
import json
import shutil
import tempfile
from pathlib import Path
from urllib.parse import quote

from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from starlette.background import BackgroundTask

from app.config import IMAGE_EXTENSIONS, PDF_EXTENSIONS, PPT_EXTENSIONS
from app.converter import ConversionError
from app.docuflow_extra import (
    add_blank_pages,
    doc_to_docx,
    docx_to_doc,
    fill_word_template,
    inspect_pdf_colors,
    overlay_pdfs,
    pdf_accessibility_check,
    pdf_repair_diagnostics,
    pdf_to_rtf,
    pdf_to_xml,
    ppt_reorder_slides,
    ppt_split_deck,
    ppt_to_pptx,
    rtf_to_pdf,
    set_pdf_bookmarks,
    set_pdf_permissions,
    split_word_doc,
    xl_add_chart,
    xl_formula_viewer,
    xl_merge_worksheets,
    xl_split_worksheets,
    xl_to_html,
    xml_to_pdf,
)
from app.docuflow_office import (
    compare_word_docs,
    images_to_pptx,
    md_to_word,
    merge_word_docs,
    ppt_add_slide_numbers,
    ppt_compress_images,
    ppt_extract_images,
    ppt_extract_text,
    ppt_inspector,
    ppt_remove_slides,
    ppt_to_images,
    txt_to_pptx,
    txt_to_word,
    word_add_page_numbers,
    word_add_watermark,
    word_compress_images,
    word_extract_images,
    word_remove_blank_paragraphs,
    word_strip_formatting,
    word_to_html,
    word_to_markdown,
    word_to_txt,
)
from app.docuflow_pdf import (
    csv_to_pdf,
    duplicate_pdf_pages,
    extract_pdf_attachments,
    extract_pdf_bookmarks,
    extract_pdf_form_fields,
    extract_pdf_links,
    get_pdf_page_info,
    inspect_pdf_fonts,
    json_to_pdf,
    pdf_to_csv,
    pdf_to_html,
    pdf_to_json,
    pdf_to_svg_zip,
    remove_pdf_annotations,
    remove_pdf_attachments,
    remove_pdf_metadata,
    txt_to_pdf,
)
from app.validator import (
    FileValidationError,
    build_safe_output_filename,
    extract_safe_extension,
    validate_document_file,
)

DOCX_ONLY = frozenset({".docx"})
DOC_ONLY = frozenset({".doc"})
RTF_ONLY = frozenset({".rtf"})
XLSX_ONLY = frozenset({".xlsx", ".xlsm"})
PPT_LEGACY = frozenset({".ppt"})
PPTX_ONLY = frozenset({".pptx"})
TEXT_ONLY = frozenset({".txt", ".md", ".markdown"})
XML_ONLY = frozenset({".xml", ".txt"})
CSV_ONLY = frozenset({".csv", ".tsv", ".txt"})
JSON_ONLY = frozenset({".json", ".txt"})


def _cleanup_dir(path: Path) -> None:
    shutil.rmtree(path, ignore_errors=True)


def _cleanup_and_release(job_dir: Path, sem: asyncio.Semaphore) -> None:
    try:
        _cleanup_dir(job_dir)
    finally:
        sem.release()


def _cd_header(original: str | None, ext: str) -> str:
    ascii_name, utf8_name = build_safe_output_filename(original, ext)
    return f'attachment; filename="{ascii_name}"; filename*=UTF-8\'\'{quote(utf8_name, safe="")}'


async def _save_checked(
    upload: UploadFile,
    dest: Path,
    *,
    allowed: frozenset[str],
    settings,
) -> tuple[str, Path]:
    ext = extract_safe_extension(upload.filename, allowed)
    target = dest.with_suffix(ext)
    total = 0
    with target.open("wb") as fh:
        while True:
            chunk = await upload.read(settings.upload_chunk_size)
            if not chunk:
                break
            total += len(chunk)
            if total > settings.max_upload_bytes:
                limit_mb = max(1, settings.max_upload_bytes // (1024 * 1024))
                raise HTTPException(status_code=413, detail=f"File exceeds {limit_mb} MB limit.")
            fh.write(chunk)
    await upload.close()
    if ext in (".txt", ".md", ".markdown", ".csv", ".tsv", ".json", ".xml"):
        if total == 0:
            raise HTTPException(status_code=400, detail="The uploaded file is empty.")
        return ext, target
    validate_document_file(
        target,
        ext,
        max_upload_bytes=settings.max_upload_bytes,
        max_uncompressed_bytes=settings.max_uncompressed_bytes,
        max_zip_entries=settings.max_zip_entries,
        allowed=allowed,
    )
    return ext, target


async def _acquire(request: Request):
    settings = request.app.state.settings
    sem: asyncio.Semaphore = request.app.state.semaphore
    await sem.acquire()
    try:
        tmp_root = str(settings.temp_dir) if settings.temp_dir else None
        if tmp_root:
            Path(tmp_root).mkdir(parents=True, exist_ok=True)
        job_dir = Path(tempfile.mkdtemp(prefix="df_", dir=tmp_root))
    except Exception:
        sem.release()
        raise
    return settings, sem, job_dir


def _send_file(out_path: Path, orig_name: str | None, ext: str, media_type: str, job_dir: Path, sem: asyncio.Semaphore) -> FileResponse:
    return FileResponse(
        path=str(out_path),
        media_type=media_type,
        headers={
            "Content-Disposition": _cd_header(orig_name, ext),
            "Cache-Control": "no-store",
        },
        background=BackgroundTask(_cleanup_and_release, job_dir, sem),
    )


def create_docuflow_router() -> APIRouter:
    router = APIRouter(prefix="/api/tools", tags=["docuflow"])

    # ---- Helper for single-file binary tools ----
    async def _single_file_job(
        request: Request,
        upload: UploadFile,
        allowed: frozenset[str],
        out_ext: str,
        media_type: str,
        fn,
    ):
        settings, sem, job_dir = await _acquire(request)
        try:
            _, src = await _save_checked(upload, job_dir / "in", allowed=allowed, settings=settings)
            dst = job_dir / f"out{out_ext}"
            res = await asyncio.to_thread(fn, src, dst)
            out_path = res[0] if isinstance(res, tuple) else res
            final_ext = out_path.suffix or out_ext
            final_mime = "application/zip" if final_ext == ".zip" else media_type
            return _send_file(out_path, upload.filename, final_ext, final_mime, job_dir, sem)
        except FileValidationError as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=exc.status_code, detail=exc.message)
        except HTTPException:
            _cleanup_and_release(job_dir, sem)
            raise
        except (ValueError, ConversionError) as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=400, detail=str(exc))
        except Exception as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=500, detail=f"Processing failed: {exc}")

    async def _single_json_job(request: Request, upload: UploadFile, allowed: frozenset[str], fn):
        settings, sem, job_dir = await _acquire(request)
        try:
            _, src = await _save_checked(upload, job_dir / "in", allowed=allowed, settings=settings)
            data = await asyncio.to_thread(fn, src)
            _cleanup_and_release(job_dir, sem)
            return JSONResponse(data)
        except FileValidationError as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=exc.status_code, detail=exc.message)
        except HTTPException:
            _cleanup_and_release(job_dir, sem)
            raise
        except ValueError as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=400, detail=str(exc))
        except Exception as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=500, detail=f"Inspection failed: {exc}")

    # =========================================================================
    # ADVANCED PDF & CONVERSION ENDPOINTS (17)
    # =========================================================================
    @router.post("/duplicate-pages")
    async def api_dup_pages(
        request: Request,
        file: UploadFile = File(...),
        page_ranges: str = Form(""),
        copies: int = Form(2),
    ):
        return await _single_file_job(
            request, file, PDF_EXTENSIONS, ".pdf", "application/pdf",
            lambda s, d: duplicate_pdf_pages(s, d, page_ranges, copies),
        )

    @router.post("/remove-metadata")
    async def api_rm_meta(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".pdf", "application/pdf", remove_pdf_metadata)

    @router.post("/remove-annotations")
    async def api_rm_annots(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".pdf", "application/pdf", remove_pdf_annotations)

    @router.post("/remove-attachments")
    async def api_rm_attach(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".pdf", "application/pdf", remove_pdf_attachments)

    @router.post("/extract-attachments")
    async def api_ext_attach(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".zip", "application/zip", extract_pdf_attachments)

    @router.post("/pdf-page-info")
    async def api_page_info(request: Request, file: UploadFile = File(...)):
        return await _single_json_job(request, file, PDF_EXTENSIONS, get_pdf_page_info)

    @router.post("/pdf-font-inspector")
    async def api_font_inspector(request: Request, file: UploadFile = File(...)):
        return await _single_json_job(request, file, PDF_EXTENSIONS, inspect_pdf_fonts)

    @router.post("/extract-bookmarks")
    async def api_ext_bookmarks(request: Request, file: UploadFile = File(...), fmt: str = Form("md")):
        ext = ".json" if fmt == "json" else ".txt" if fmt == "txt" else ".md"
        mime = "application/json" if fmt == "json" else "text/plain; charset=utf-8"
        return await _single_file_job(request, file, PDF_EXTENSIONS, ext, mime, lambda s, d: extract_pdf_bookmarks(s, d, fmt))

    @router.post("/extract-links")
    async def api_ext_links(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".json", "application/json", extract_pdf_links)

    @router.post("/extract-form-fields")
    async def api_ext_forms(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".json", "application/json", extract_pdf_form_fields)

    @router.post("/pdf-to-csv")
    async def api_pdf_to_csv(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".csv", "text/csv; charset=utf-8", lambda s, d: pdf_to_csv(s, d.parent))

    @router.post("/pdf-to-json")
    async def api_pdf_to_json(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".json", "application/json", pdf_to_json)

    @router.post("/pdf-to-svg")
    async def api_pdf_to_svg(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".zip", "application/zip", pdf_to_svg_zip)

    @router.post("/pdf-to-html")
    async def api_pdf_to_html(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(
            request, file, PDF_EXTENSIONS, ".html", "text/html; charset=utf-8",
            lambda s, d: pdf_to_html(s, d, title=Path(file.filename or "document").stem),
        )

    @router.post("/txt-to-pdf")
    async def api_txt_to_pdf(
        request: Request,
        file: UploadFile = File(None),
        text_content: str = Form(""),
        page_size: str = Form("a4"),
        font_size: int = Form(10),
    ):
        settings, sem, job_dir = await _acquire(request)
        try:
            if file is not None and file.filename:
                _, src = await _save_checked(file, job_dir / "in", allowed=TEXT_ONLY, settings=settings)
                content = src.read_text(encoding="utf-8-sig", errors="replace")
                orig = file.filename
            else:
                content = text_content
                orig = "text.txt"
            if not content.strip():
                raise HTTPException(status_code=400, detail="Please upload a text file or paste some text.")
            dst = job_dir / "out.pdf"
            await asyncio.to_thread(txt_to_pdf, content, dst, page_size, font_size)
            return _send_file(dst, orig, ".pdf", "application/pdf", job_dir, sem)
        except HTTPException:
            _cleanup_and_release(job_dir, sem)
            raise
        except Exception as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=400, detail=str(exc))

    @router.post("/csv-to-pdf")
    async def api_csv_to_pdf(request: Request, file: UploadFile = File(...), orientation: str = Form("landscape")):
        return await _single_file_job(
            request, file, CSV_ONLY, ".pdf", "application/pdf",
            lambda s, d: csv_to_pdf(s, d, orientation),
        )

    @router.post("/json-to-pdf")
    async def api_json_to_pdf(request: Request, file: UploadFile = File(None), json_content: str = Form("")):
        settings, sem, job_dir = await _acquire(request)
        try:
            if file is not None and file.filename:
                _, src = await _save_checked(file, job_dir / "in", allowed=JSON_ONLY, settings=settings)
                content = src.read_text(encoding="utf-8-sig", errors="replace")
                orig = file.filename
            else:
                content = json_content
                orig = "data.json"
            if not content.strip():
                raise HTTPException(status_code=400, detail="Please upload a JSON file or paste JSON.")
            dst = job_dir / "out.pdf"
            await asyncio.to_thread(json_to_pdf, content, dst)
            return _send_file(dst, orig, ".pdf", "application/pdf", job_dir, sem)
        except HTTPException:
            _cleanup_and_release(job_dir, sem)
            raise
        except ValueError as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=400, detail=str(exc))

    # =========================================================================
    # WORD (.docx) ENDPOINTS (13)
    # =========================================================================
    @router.post("/word-merge")
    async def api_word_merge(request: Request, files: list[UploadFile] = File(...)):
        if len(files) < 2:
            raise HTTPException(status_code=400, detail="Upload at least 2 .docx files to merge.")
        settings, sem, job_dir = await _acquire(request)
        try:
            paths = []
            for idx, uf in enumerate(files[:20]):
                _, p = await _save_checked(uf, job_dir / f"in_{idx}", allowed=DOCX_ONLY, settings=settings)
                paths.append(p)
            dst = job_dir / "merged.docx"
            await asyncio.to_thread(merge_word_docs, paths, dst)
            return _send_file(dst, "merged.docx", ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", job_dir, sem)
        except FileValidationError as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=exc.status_code, detail=exc.message)
        except HTTPException:
            _cleanup_and_release(job_dir, sem)
            raise
        except Exception as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=400, detail=str(exc))

    @router.post("/word-to-txt")
    async def api_word_to_txt(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, DOCX_ONLY, ".txt", "text/plain; charset=utf-8", word_to_txt)

    @router.post("/word-to-md")
    async def api_word_to_md(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, DOCX_ONLY, ".md", "text/markdown; charset=utf-8", word_to_markdown)

    @router.post("/word-to-html")
    async def api_word_to_html(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(
            request, file, DOCX_ONLY, ".html", "text/html; charset=utf-8",
            lambda s, d: word_to_html(s, d, title=Path(file.filename or "document").stem),
        )

    @router.post("/word-extract-images")
    async def api_word_ext_img(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, DOCX_ONLY, ".zip", "application/zip", word_extract_images)

    @router.post("/word-compare")
    async def api_word_compare(request: Request, files: list[UploadFile] = File(...)):
        if len(files) != 2:
            raise HTTPException(status_code=400, detail="Please upload exactly 2 .docx files to compare.")
        settings, sem, job_dir = await _acquire(request)
        try:
            _, p1 = await _save_checked(files[0], job_dir / "a", allowed=DOCX_ONLY, settings=settings)
            _, p2 = await _save_checked(files[1], job_dir / "b", allowed=DOCX_ONLY, settings=settings)
            dst = job_dir / "diff.txt"
            await asyncio.to_thread(compare_word_docs, p1, p2, dst, files[0].filename or "file1.docx", files[1].filename or "file2.docx")
            return _send_file(dst, "word-diff.txt", ".txt", "text/plain; charset=utf-8", job_dir, sem)
        except FileValidationError as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=exc.status_code, detail=exc.message)
        except Exception as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=400, detail=str(exc))

    @router.post("/word-strip-format")
    async def api_word_strip(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(
            request, file, DOCX_ONLY, ".docx",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            word_strip_formatting,
        )

    @router.post("/word-watermark")
    async def api_word_wm(request: Request, file: UploadFile = File(...), text: str = Form("CONFIDENTIAL")):
        return await _single_file_job(
            request, file, DOCX_ONLY, ".docx",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            lambda s, d: word_add_watermark(s, d, text),
        )

    @router.post("/word-page-numbers")
    async def api_word_pn(request: Request, file: UploadFile = File(...), include_total: bool = Form(True)):
        return await _single_file_job(
            request, file, DOCX_ONLY, ".docx",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            lambda s, d: word_add_page_numbers(s, d, include_total),
        )

    @router.post("/word-remove-blanks")
    async def api_word_blanks(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(
            request, file, DOCX_ONLY, ".docx",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            word_remove_blank_paragraphs,
        )

    @router.post("/word-compress")
    async def api_word_compress(request: Request, file: UploadFile = File(...), quality: int = Form(72)):
        return await _single_file_job(
            request, file, DOCX_ONLY, ".docx",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            lambda s, d: word_compress_images(s, d, quality),
        )

    @router.post("/txt-to-word")
    async def api_txt_to_word(request: Request, file: UploadFile = File(None), text_content: str = Form("")):
        settings, sem, job_dir = await _acquire(request)
        try:
            if file is not None and file.filename:
                _, src = await _save_checked(file, job_dir / "in", allowed=TEXT_ONLY, settings=settings)
                content = src.read_text(encoding="utf-8-sig", errors="replace")
                orig = file.filename
            else:
                content = text_content
                orig = "document.txt"
            if not content.strip():
                raise HTTPException(status_code=400, detail="Please upload a text file or paste some text.")
            dst = job_dir / "out.docx"
            await asyncio.to_thread(txt_to_word, content, dst)
            return _send_file(dst, orig, ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", job_dir, sem)
        except HTTPException:
            _cleanup_and_release(job_dir, sem)
            raise

    @router.post("/md-to-word")
    async def api_md_to_word(request: Request, file: UploadFile = File(None), text_content: str = Form("")):
        settings, sem, job_dir = await _acquire(request)
        try:
            if file is not None and file.filename:
                _, src = await _save_checked(file, job_dir / "in", allowed=TEXT_ONLY, settings=settings)
                content = src.read_text(encoding="utf-8-sig", errors="replace")
                orig = file.filename
            else:
                content = text_content
                orig = "document.md"
            if not content.strip():
                raise HTTPException(status_code=400, detail="Please upload a Markdown file or paste Markdown.")
            dst = job_dir / "out.docx"
            await asyncio.to_thread(md_to_word, content, dst)
            return _send_file(dst, orig, ".docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", job_dir, sem)
        except HTTPException:
            _cleanup_and_release(job_dir, sem)
            raise

    # =========================================================================
    # POWERPOINT (.pptx) ENDPOINTS (9)
    # =========================================================================
    @router.post("/ppt-to-images")
    async def api_ppt_to_img(request: Request, file: UploadFile = File(...), fmt: str = Form("png"), dpi: int = Form(150)):
        settings = request.app.state.settings
        return await _single_file_job(
            request, file, PPT_EXTENSIONS, ".zip", "application/zip",
            lambda s, d: ppt_to_images(s, d.parent, fmt=fmt, dpi=dpi, timeout_seconds=settings.conversion_timeout_seconds),
        )

    @router.post("/images-to-pptx")
    async def api_img_to_pptx(request: Request, files: list[UploadFile] = File(...)):
        if not files:
            raise HTTPException(status_code=400, detail="Please upload at least 1 image.")
        settings, sem, job_dir = await _acquire(request)
        try:
            paths = []
            for idx, uf in enumerate(files[:40]):
                _, p = await _save_checked(uf, job_dir / f"img_{idx}", allowed=IMAGE_EXTENSIONS, settings=settings)
                paths.append(p)
            dst = job_dir / "slides.pptx"
            await asyncio.to_thread(images_to_pptx, paths, dst)
            return _send_file(dst, "slides.pptx", ".pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation", job_dir, sem)
        except FileValidationError as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=exc.status_code, detail=exc.message)
        except Exception as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=400, detail=str(exc))

    @router.post("/ppt-extract-text")
    async def api_ppt_ext_text(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PPTX_ONLY, ".txt", "text/plain; charset=utf-8", ppt_extract_text)

    @router.post("/ppt-extract-images")
    async def api_ppt_ext_img(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PPTX_ONLY, ".zip", "application/zip", ppt_extract_images)

    @router.post("/ppt-remove-slides")
    async def api_ppt_rm_slides(request: Request, file: UploadFile = File(...), page_ranges: str = Form("1")):
        return await _single_file_job(
            request, file, PPTX_ONLY, ".pptx",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            lambda s, d: ppt_remove_slides(s, d, page_ranges),
        )

    @router.post("/ppt-slide-numbers")
    async def api_ppt_nums(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(
            request, file, PPTX_ONLY, ".pptx",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            ppt_add_slide_numbers,
        )

    @router.post("/ppt-compress")
    async def api_ppt_compress(request: Request, file: UploadFile = File(...), quality: int = Form(72)):
        return await _single_file_job(
            request, file, PPTX_ONLY, ".pptx",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            lambda s, d: ppt_compress_images(s, d, quality),
        )

    @router.post("/ppt-info")
    async def api_ppt_info(request: Request, file: UploadFile = File(...)):
        return await _single_json_job(request, file, PPTX_ONLY, ppt_inspector)

    @router.post("/txt-to-pptx")
    async def api_txt_to_pptx(request: Request, file: UploadFile = File(None), text_content: str = Form("")):
        settings, sem, job_dir = await _acquire(request)
        try:
            if file is not None and file.filename:
                _, src = await _save_checked(file, job_dir / "in", allowed=TEXT_ONLY, settings=settings)
                content = src.read_text(encoding="utf-8-sig", errors="replace")
                orig = file.filename
            else:
                content = text_content
                orig = "deck.txt"
            if not content.strip():
                raise HTTPException(status_code=400, detail="Please upload a text file or paste slide text.")
            dst = job_dir / "out.pptx"
            await asyncio.to_thread(txt_to_pptx, content, dst)
            return _send_file(dst, orig, ".pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation", job_dir, sem)
        except HTTPException:
            _cleanup_and_release(job_dir, sem)
            raise

    # =========================================================================
    # EXTRA 23 ZERO-INSTALL REAL TOOLS (PDF + Word + Excel + PowerPoint)
    # =========================================================================
    @router.post("/pdf-add-pages")
    async def api_pdf_add_pages(request: Request, file: UploadFile = File(...), count: int = Form(1), position: str = Form("end"), after_page: int = Form(1)):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".pdf", "application/pdf", lambda s, d: add_blank_pages(s, d, count, position, after_page))

    @router.post("/pdf-overlay")
    async def api_pdf_overlay(request: Request, files: list[UploadFile] = File(...), page_ranges: str = Form("")):
        if len(files) != 2:
            raise HTTPException(status_code=400, detail="Upload 2 PDFs: base PDF first, overlay/letterhead PDF second.")
        settings, sem, job_dir = await _acquire(request)
        try:
            _, base_p = await _save_checked(files[0], job_dir / "base", allowed=PDF_EXTENSIONS, settings=settings)
            _, ov_p = await _save_checked(files[1], job_dir / "ov", allowed=PDF_EXTENSIONS, settings=settings)
            dst = job_dir / "overlaid.pdf"
            await asyncio.to_thread(overlay_pdfs, base_p, ov_p, dst, page_ranges)
            return _send_file(dst, files[0].filename, ".pdf", "application/pdf", job_dir, sem)
        except Exception as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=400, detail=str(exc))

    @router.post("/pdf-color-inspector")
    async def api_pdf_colors(request: Request, file: UploadFile = File(...)):
        return await _single_json_job(request, file, PDF_EXTENSIONS, inspect_pdf_colors)

    @router.post("/pdf-bookmark-editor")
    async def api_pdf_bm_edit(request: Request, file: UploadFile = File(...), bookmarks_text: str = Form("")):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".pdf", "application/pdf", lambda s, d: set_pdf_bookmarks(s, d, bookmarks_text))

    @router.post("/pdf-diagnostics")
    async def api_pdf_diag(request: Request, file: UploadFile = File(...)):
        return await _single_json_job(request, file, PDF_EXTENSIONS, pdf_repair_diagnostics)

    @router.post("/pdf-accessibility")
    async def api_pdf_a11y(request: Request, file: UploadFile = File(...)):
        return await _single_json_job(request, file, PDF_EXTENSIONS, pdf_accessibility_check)

    @router.post("/pdf-to-xml")
    async def api_pdf_to_xml(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".xml", "application/xml; charset=utf-8", pdf_to_xml)

    @router.post("/xml-to-pdf")
    async def api_xml_to_pdf(request: Request, file: UploadFile = File(None), xml_content: str = Form("")):
        settings, sem, job_dir = await _acquire(request)
        try:
            if file is not None and file.filename:
                _, src = await _save_checked(file, job_dir / "in", allowed=XML_ONLY, settings=settings)
                content = src.read_text(encoding="utf-8-sig", errors="replace")
                orig = file.filename
            else:
                content = xml_content
                orig = "data.xml"
            if not content.strip():
                raise HTTPException(status_code=400, detail="Please upload an XML file or paste XML.")
            dst = job_dir / "out.pdf"
            await asyncio.to_thread(xml_to_pdf, content, dst)
            return _send_file(dst, orig, ".pdf", "application/pdf", job_dir, sem)
        except Exception as exc:
            _cleanup_and_release(job_dir, sem)
            raise HTTPException(status_code=400, detail=str(exc))

    @router.post("/pdf-permissions")
    async def api_pdf_perms(
        request: Request,
        file: UploadFile = File(...),
        user_password: str = Form(""),
        owner_password: str = Form(...),
        allow_print: bool = Form(True),
        allow_copy: bool = Form(False),
        allow_modify: bool = Form(False),
        allow_annotate: bool = Form(False),
    ):
        return await _single_file_job(
            request, file, PDF_EXTENSIONS, ".pdf", "application/pdf",
            lambda s, d: set_pdf_permissions(s, d, user_password, owner_password, allow_print, allow_copy, allow_modify, allow_annotate),
        )

    @router.post("/rtf-to-pdf")
    async def api_rtf_to_pdf(request: Request, file: UploadFile = File(...)):
        settings = request.app.state.settings
        return await _single_file_job(request, file, RTF_ONLY, ".pdf", "application/pdf", lambda s, d: rtf_to_pdf(s, d.parent, settings.conversion_timeout_seconds))

    @router.post("/pdf-to-rtf")
    async def api_pdf_to_rtf(request: Request, file: UploadFile = File(...)):
        settings = request.app.state.settings
        return await _single_file_job(request, file, PDF_EXTENSIONS, ".rtf", "application/rtf", lambda s, d: pdf_to_rtf(s, d.parent, settings.conversion_timeout_seconds))

    @router.post("/word-split")
    async def api_word_split(request: Request, file: UploadFile = File(...), paragraphs_per_file: int = Form(10)):
        return await _single_file_job(request, file, DOCX_ONLY, ".zip", "application/zip", lambda s, d: split_word_doc(s, d, paragraphs_per_file))

    @router.post("/word-template")
    async def api_word_tpl(request: Request, file: UploadFile = File(...), values_json: str = Form("{}")):
        return await _single_file_job(
            request, file, DOCX_ONLY, ".docx",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            lambda s, d: fill_word_template(s, d, values_json),
        )

    @router.post("/doc-to-docx")
    async def api_doc_to_docx(request: Request, file: UploadFile = File(...)):
        settings = request.app.state.settings
        return await _single_file_job(
            request, file, DOC_ONLY, ".docx",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            lambda s, d: doc_to_docx(s, d.parent, settings.conversion_timeout_seconds),
        )

    @router.post("/docx-to-doc")
    async def api_docx_to_doc(request: Request, file: UploadFile = File(...)):
        settings = request.app.state.settings
        return await _single_file_job(request, file, DOCX_ONLY, ".doc", "application/msword", lambda s, d: docx_to_doc(s, d.parent, settings.conversion_timeout_seconds))

    @router.post("/xl-formula-viewer")
    async def api_xl_formulas(request: Request, file: UploadFile = File(...)):
        return await _single_json_job(request, file, XLSX_ONLY, xl_formula_viewer)

    @router.post("/xl-to-html")
    async def api_xl_to_html(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, XLSX_ONLY, ".html", "text/html; charset=utf-8", lambda s, d: xl_to_html(s, d, Path(file.filename or "workbook").stem))

    @router.post("/xl-merge-sheets")
    async def api_xl_merge_sheets(request: Request, file: UploadFile = File(...), add_sheet_col: bool = Form(True)):
        return await _single_file_job(
            request, file, XLSX_ONLY, ".xlsx",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            lambda s, d: xl_merge_worksheets(s, d, add_sheet_col),
        )

    @router.post("/xl-split-sheets")
    async def api_xl_split_sheets(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, XLSX_ONLY, ".zip", "application/zip", xl_split_worksheets)

    @router.post("/xl-chart")
    async def api_xl_chart(request: Request, file: UploadFile = File(...), chart_type: str = Form("bar"), label_col: int = Form(1), value_col: int = Form(2)):
        return await _single_file_job(
            request, file, XLSX_ONLY, ".xlsx",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            lambda s, d: xl_add_chart(s, d, chart_type, label_col, value_col),
        )

    @router.post("/ppt-to-pptx")
    async def api_ppt_to_pptx(request: Request, file: UploadFile = File(...)):
        settings = request.app.state.settings
        return await _single_file_job(
            request, file, PPT_LEGACY, ".pptx",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            lambda s, d: ppt_to_pptx(s, d.parent, settings.conversion_timeout_seconds),
        )

    @router.post("/ppt-split")
    async def api_ppt_split(request: Request, file: UploadFile = File(...)):
        return await _single_file_job(request, file, PPTX_ONLY, ".zip", "application/zip", ppt_split_deck)

    @router.post("/ppt-reorder")
    async def api_ppt_reorder(request: Request, file: UploadFile = File(...), order_spec: str = Form("1")):
        return await _single_file_job(
            request, file, PPTX_ONLY, ".pptx",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            lambda s, d: ppt_reorder_slides(s, d, order_spec),
        )

    return router
