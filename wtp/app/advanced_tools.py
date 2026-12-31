from __future__ import annotations

import base64
import difflib
import io
import json
import math
import os
import re
import shutil
import zipfile
from collections import Counter
from datetime import datetime
from pathlib import Path

import pymupdf
from docx import Document as DocxDocument
from openpyxl import Workbook
from PIL import Image, ImageEnhance, ImageOps
from pptx import Presentation
from pptx.util import Inches
from pypdf import PdfReader, PdfWriter

from app.config import Settings
from app.converter import ConverterUnavailableError, convert_to_pdf_with_filter
from app.pdf_tools import parse_page_ranges
from app.validator import FileValidationError

_STOPWORDS = frozenset({
    "the", "and", "for", "that", "this", "with", "from", "are", "was", "were",
    "have", "has", "had", "not", "but", "you", "your", "can", "will", "would",
    "could", "should", "into", "about", "their", "there", "which", "when", "where",
    "been", "also", "more", "than", "then", "them", "they", "what", "some", "such",
    "only", "over", "after", "before", "most", "other", "very", "just", "each",
    "its", "his", "her", "our", "out", "all", "any", "may", "one", "two", "new",
})

_DANGEROUS_HTML_TAGS = re.compile(
    r"<\s*(script|iframe|object|embed|applet|frame|frameset|base|form)\b[^>]*>.*?<\s*/\s*\1\s*>",
    re.IGNORECASE | re.DOTALL,
)
_SELF_CLOSING_DANGEROUS = re.compile(
    r"<\s*(script|iframe|embed|base|link|meta)\b[^>]*/?\s*>",
    re.IGNORECASE,
)
_EVENT_HANDLER_ATTR = re.compile(
    r"\s+on[a-z]+\s*=\s*(\"[^\"]*\"|'[^']*'|[^\s>]+)",
    re.IGNORECASE,
)
_EXTERNAL_URL_ATTR = re.compile(
    r"(\b(?:src|href|data)\s*=\s*[\"'])\s*(?:https?:|file:|ftp:|javascript:)[^\"']*([\"'])",
    re.IGNORECASE,
)


def _open_fitz(path: Path) -> pymupdf.Document:
    try:
        doc = pymupdf.open(str(path))
    except Exception as exc:
        raise FileValidationError("This PDF file is corrupted or could not be opened.", status_code=422) from exc
    if doc.needs_pass:
        doc.close()
        raise FileValidationError("This PDF is password-protected. Use Unlock PDF first.", status_code=400)
    if len(doc) == 0:
        doc.close()
        raise FileValidationError("This PDF has no pages.", status_code=422)
    return doc


def _safe_decode_data_url_png(data_url: str) -> bytes:
    raw = (data_url or "").strip()
    if raw.startswith("data:image/png;base64,"):
        b64 = raw.split(",", 1)[1]
    else:
        raise FileValidationError("Invalid signature image format. Expected PNG data.")
    try:
        data = base64.b64decode(b64, validate=True)
    except Exception as exc:
        raise FileValidationError("Invalid signature image encoding.") from exc
    if len(data) > 2 * 1024 * 1024:
        raise FileValidationError("Signature image is too large.")
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise FileValidationError("Signature payload is not a valid PNG image.")
    return data


def _hex_to_rgb(hex_color: str, fallback: tuple[float, float, float] = (0.1, 0.1, 0.1)) -> tuple[float, float, float]:
    val = (hex_color or "").strip().lstrip("#")
    if len(val) == 6 and re.fullmatch(r"[0-9a-fA-F]{6}", val):
        return (int(val[0:2], 16) / 255.0, int(val[2:4], 16) / 255.0, int(val[4:6], 16) / 255.0)
    return fallback


# 1. Inspect PDF (thumbnails + form fields) for Organize / Forms / Edit / Sign
def inspect_pdf(path: Path, *, max_thumbs: int = 40) -> dict[str, object]:
    doc = _open_fitz(path)
    try:
        pages: list[dict[str, object]] = []
        for idx, page in enumerate(doc):
            if idx < max_thumbs:
                rect = page.rect
                scale = min(180 / max(rect.width, 1), 230 / max(rect.height, 1), 1.0)
                pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False)
                jpg_bytes = pix.tobytes("jpeg")
                thumb_b64 = "data:image/jpeg;base64," + base64.b64encode(jpg_bytes).decode("ascii")
            else:
                thumb_b64 = ""
            pages.append({
                "page": idx + 1,
                "width": round(page.rect.width, 1),
                "height": round(page.rect.height, 1),
                "rotation": int(page.rotation),
                "thumb": thumb_b64,
            })

        fields: list[dict[str, object]] = []
        for idx, page in enumerate(doc):
            widgets = page.widgets()
            if not widgets:
                continue
            for w in widgets:
                if not w.field_name:
                    continue
                fields.append({
                    "page": idx + 1,
                    "name": str(w.field_name),
                    "type": str(w.field_type_string or "Text"),
                    "value": "" if w.field_value is None else str(w.field_value),
                })

        raw_meta = doc.metadata or {}
        return {
            "page_count": len(doc),
            "pages": pages,
            "form_fields": fields,
            "metadata": {
                "title": str(raw_meta.get("title") or ""),
                "author": str(raw_meta.get("author") or ""),
                "subject": str(raw_meta.get("subject") or ""),
                "keywords": str(raw_meta.get("keywords") or ""),
            },
            "is_encrypted": False,
        }
    finally:
        doc.close()


# 2. Extract pages (single PDF or ZIP)
def extract_pages(input_path: Path, output_dir: Path, *, page_ranges: str, separate: bool = False) -> tuple[Path, str]:
    reader = PdfReader(str(input_path), strict=False)
    if reader.is_encrypted:
        raise FileValidationError("This PDF is password-protected. Use Unlock PDF first.")
    total = len(reader.pages)
    if total == 0:
        raise FileValidationError("This PDF has no pages.", status_code=422)
    indices = parse_page_ranges(page_ranges, total)
    output_dir.mkdir(parents=True, exist_ok=True)

    if separate:
        zip_path = output_dir / "extracted_pages.zip"
        with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for idx in indices:
                w = PdfWriter()
                w.add_page(reader.pages[idx])
                buf = io.BytesIO()
                w.write(buf)
                zf.writestr(f"page_{idx + 1:03d}.pdf", buf.getvalue())
        return zip_path, ".zip"

    writer = PdfWriter()
    for idx in indices:
        writer.add_page(reader.pages[idx])
    out = output_dir / "extracted.pdf"
    with out.open("wb") as handle:
        writer.write(handle)
    return out, ".pdf"


# 3. Organize PDF (reorder, rotate, delete pages)
def organize_pdf(input_path: Path, output_path: Path, plan_json: str) -> Path:
    try:
        plan = json.loads(plan_json)
    except (json.JSONDecodeError, TypeError) as exc:
        raise FileValidationError("Invalid page organization data.") from exc
    if not isinstance(plan, list) or len(plan) == 0:
        raise FileValidationError("Keep at least one page in the organized PDF.")

    doc = _open_fitz(input_path)
    out = pymupdf.open()
    try:
        total = len(doc)
        for item in plan:
            if not isinstance(item, dict):
                raise FileValidationError("Invalid page entry.")
            page_num = int(item.get("page", 0))
            rot = int(item.get("rotate", 0)) % 360
            if page_num < 1 or page_num > total:
                raise FileValidationError(f"Page {page_num} is out of range (1–{total}).")
            out.insert_pdf(doc, from_page=page_num - 1, to_page=page_num - 1)
            if rot in {90, 180, 270}:
                out[-1].set_rotation((out[-1].rotation + rot) % 360)
        output_path.parent.mkdir(parents=True, exist_ok=True)
        out.save(str(output_path), garbage=3, deflate=True)
        return output_path
    finally:
        out.close()
        doc.close()


# 4. Scan to PDF (enhance contrast / grayscale / B&W threshold)
def scan_to_pdf(image_paths: list[Path], output_path: Path, *, filter_mode: str = "enhanced") -> Path:
    if not image_paths:
        raise FileValidationError("Please upload at least one scanned photo or image.")
    mode = (filter_mode or "enhanced").lower()
    doc = pymupdf.open()
    try:
        for img_path in image_paths:
            try:
                with Image.open(img_path) as raw:
                    img = ImageOps.exif_transpose(raw).convert("RGB")
                    if mode == "bw":
                        gray = ImageOps.autocontrast(img.convert("L"), cutoff=1)
                        gray = ImageEnhance.Contrast(gray).enhance(2.0)
                        img = gray.point(lambda x: 255 if x > 165 else 0, mode="L").convert("RGB")
                    elif mode == "grayscale":
                        gray = ImageOps.autocontrast(img.convert("L"), cutoff=1)
                        img = ImageEnhance.Sharpness(gray).enhance(1.3).convert("RGB")
                    elif mode == "enhanced":
                        img = ImageOps.autocontrast(img, cutoff=1)
                        img = ImageEnhance.Contrast(img).enhance(1.25)
                        img = ImageEnhance.Sharpness(img).enhance(1.35)
                    buf = io.BytesIO()
                    img.save(buf, format="JPEG", quality=88)
                    img_bytes = buf.getvalue()
                    w_pt = 595.28
                    h_pt = w_pt * (img.height / max(img.width, 1))
            except Exception as exc:
                raise FileValidationError("Could not read one of the uploaded images.", status_code=422) from exc

            page = doc.new_page(width=w_pt, height=h_pt)
            page.insert_image(page.rect, stream=img_bytes)

        output_path.parent.mkdir(parents=True, exist_ok=True)
        doc.save(str(output_path), garbage=3, deflate=True)
        return output_path
    finally:
        doc.close()


# 5. Repair PDF
def repair_pdf(input_path: Path, output_path: Path) -> Path:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    try:
        doc = pymupdf.open(str(input_path))
        if doc.needs_pass:
            doc.close()
            raise FileValidationError("This PDF is password-protected. Use Unlock PDF first.")
        doc.save(str(output_path), garbage=4, deflate=True, clean=True)
        doc.close()
        return output_path
    except FileValidationError:
        raise
    except Exception:
        # Fallback to strict=False pypdf rewrite
        try:
            reader = PdfReader(str(input_path), strict=False)
            writer = PdfWriter()
            for page in reader.pages:
                writer.add_page(page)
            with output_path.open("wb") as handle:
                writer.write(handle)
            return output_path
        except Exception as exc:
            raise FileValidationError("This PDF is too damaged to repair automatically.", status_code=422) from exc


# 7. HTML to PDF (sanitized + LibreOffice headless)
def sanitize_html_for_conversion(raw_html: str) -> str:
    cleaned = _DANGEROUS_HTML_TAGS.sub("", raw_html)
    cleaned = _SELF_CLOSING_DANGEROUS.sub("", cleaned)
    cleaned = _EVENT_HANDLER_ATTR.sub("", cleaned)
    cleaned = _EXTERNAL_URL_ATTR.sub(r"\1#\2", cleaned)
    if "<html" not in cleaned.lower():
        cleaned = (
            "<!doctype html><html><head><meta charset='utf-8'></head>"
            f"<body>{cleaned}</body></html>"
        )
    return cleaned


def html_to_pdf(html_content: str, output_dir: Path, job_dir: Path, settings: Settings) -> Path:
    if not html_content or not html_content.strip():
        raise FileValidationError("Please upload an HTML file or paste HTML content.")
    safe_html = sanitize_html_for_conversion(html_content)
    html_path = job_dir / "input_sanitized.html"
    html_path.write_text(safe_html, encoding="utf-8")
    return convert_to_pdf_with_filter(
        html_path, output_dir, job_dir, settings, "pdf:writer_web_pdf_Export"
    )


# 8. PDF to JPG / PNG
def pdf_to_images(input_path: Path, output_dir: Path, *, img_format: str = "jpg", dpi: int = 150) -> tuple[Path, str, str]:
    fmt = "png" if img_format.lower() == "png" else "jpg"
    dpi = max(72, min(300, int(dpi)))
    doc = _open_fitz(input_path)
    output_dir.mkdir(parents=True, exist_ok=True)
    zoom = dpi / 72.0
    mat = pymupdf.Matrix(zoom, zoom)

    try:
        if len(doc) == 1:
            pix = doc[0].get_pixmap(matrix=mat, alpha=False)
            out_path = output_dir / f"page_001.{fmt}"
            pix.save(str(out_path))
            media = "image/png" if fmt == "png" else "image/jpeg"
            return out_path, f".{fmt}", media

        zip_path = output_dir / f"pdf_images_{fmt}.zip"
        with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for idx, page in enumerate(doc, start=1):
                pix = page.get_pixmap(matrix=mat, alpha=False)
                img_bytes = pix.tobytes("png" if fmt == "png" else "jpeg")
                zf.writestr(f"page_{idx:03d}.{fmt}", img_bytes)
        return zip_path, ".zip", "application/zip"
    finally:
        doc.close()


# 9. PDF to Word (.docx)
def pdf_to_word(input_path: Path, output_path: Path) -> Path:
    doc = _open_fitz(input_path)
    word = DocxDocument()
    try:
        for page_idx, page in enumerate(doc):
            if page_idx > 0:
                word.add_page_break()

            # Compute median font size to spot headings
            data = page.get_text("dict")
            sizes: list[float] = []
            for block in data.get("blocks", []):
                for line in block.get("lines", []):
                    for span in line.get("spans", []):
                        txt = span.get("text", "").strip()
                        if txt:
                            sizes.append(float(span.get("size", 11)))
            base_size = sorted(sizes)[len(sizes) // 2] if sizes else 11.0

            # Extract tables first
            tables = []
            try:
                finder = page.find_tables()
                tables = list(finder.tables) if finder else []
            except Exception:
                tables = []

            table_rects = [pymupdf.Rect(t.bbox) for t in tables]

            for block in data.get("blocks", []):
                if block.get("type") != 0:
                    continue
                brect = pymupdf.Rect(block.get("bbox", (0, 0, 0, 0)))
                if any(brect.intersects(tr) for tr in table_rects):
                    continue
                lines_text: list[str] = []
                max_size = base_size
                for line in block.get("lines", []):
                    parts = []
                    for span in line.get("spans", []):
                        t = span.get("text", "")
                        if t:
                            parts.append(t)
                            max_size = max(max_size, float(span.get("size", base_size)))
                    joined = "".join(parts).strip()
                    if joined:
                        lines_text.append(joined)
                para_text = " ".join(lines_text).strip()
                if not para_text:
                    continue
                if max_size >= base_size * 1.45 and len(para_text) < 120:
                    word.add_heading(para_text, level=1)
                elif max_size >= base_size * 1.2 and len(para_text) < 140:
                    word.add_heading(para_text, level=2)
                else:
                    word.add_paragraph(para_text)

            for t in tables:
                rows = t.extract()
                if not rows:
                    continue
                ncols = max(len(r) for r in rows)
                if ncols == 0:
                    continue
                wtable = word.add_table(rows=len(rows), cols=ncols)
                wtable.style = "Table Grid"
                for r_idx, row in enumerate(rows):
                    for c_idx in range(ncols):
                        val = row[c_idx] if c_idx < len(row) and row[c_idx] is not None else ""
                        wtable.cell(r_idx, c_idx).text = str(val).strip()

        output_path.parent.mkdir(parents=True, exist_ok=True)
        word.save(str(output_path))
        return output_path
    finally:
        doc.close()


# 10. PDF to PowerPoint (.pptx) — faithful visual slides
def pdf_to_powerpoint(input_path: Path, output_path: Path, *, dpi: int = 150) -> Path:
    dpi = max(96, min(220, int(dpi)))
    doc = _open_fitz(input_path)
    try:
        first_rect = doc[0].rect
        prs = Presentation()
        prs.slide_width = Inches(first_rect.width / 72.0)
        prs.slide_height = Inches(first_rect.height / 72.0)
        blank_layout = prs.slide_layouts[6]

        for page in doc:
            pix = page.get_pixmap(matrix=pymupdf.Matrix(dpi / 72.0, dpi / 72.0), alpha=False)
            img_stream = io.BytesIO(pix.tobytes("png"))
            slide = prs.slides.add_slide(blank_layout)
            slide.shapes.add_picture(img_stream, 0, 0, width=prs.slide_width, height=prs.slide_height)

        output_path.parent.mkdir(parents=True, exist_ok=True)
        prs.save(str(output_path))
        return output_path
    finally:
        doc.close()


# 11. PDF to Excel (.xlsx)
def pdf_to_excel(input_path: Path, output_path: Path) -> Path:
    doc = _open_fitz(input_path)
    wb = Workbook()
    default_sheet = wb.active
    sheet_count = 0

    try:
        for page_idx, page in enumerate(doc, start=1):
            found = []
            try:
                finder = page.find_tables()
                found = list(finder.tables) if finder else []
            except Exception:
                found = []

            for t_idx, table in enumerate(found, start=1):
                rows = table.extract()
                if not rows:
                    continue
                sheet_count += 1
                title = f"P{page_idx}_T{t_idx}"[:31]
                ws = default_sheet if sheet_count == 1 else wb.create_sheet(title=title)
                ws.title = title
                for row in rows:
                    ws.append([("" if c is None else str(c).strip()) for c in row])

        if sheet_count == 0:
            default_sheet.title = "Extracted_Text"
            default_sheet.append(["Page", "Line"])
            for page_idx, page in enumerate(doc, start=1):
                for line in page.get_text("text").splitlines():
                    cleaned = line.strip()
                    if cleaned:
                        default_sheet.append([page_idx, cleaned])

        output_path.parent.mkdir(parents=True, exist_ok=True)
        wb.save(str(output_path))
        return output_path
    finally:
        doc.close()


# 12. PDF to PDF/A (LibreOffice archival export with PDF/A-2b flag)
def pdf_to_pdfa(input_path: Path, output_dir: Path, job_dir: Path, settings: Settings) -> Path:
    filter_spec = (
        'pdf:draw_pdf_Export:{"SelectPdfVersion":{"type":"long","value":"2"},'
        '"UseTaggedPDF":{"type":"boolean","value":"true"}}'
    )
    return convert_to_pdf_with_filter(
        input_path,
        output_dir,
        job_dir,
        settings,
        filter_spec,
        infilter="writer_pdf_import",
    )


# 13. Crop PDF
def crop_pdf(
    input_path: Path,
    output_path: Path,
    *,
    top_pt: float = 0,
    right_pt: float = 0,
    bottom_pt: float = 0,
    left_pt: float = 0,
    page_ranges: str = "",
) -> Path:
    doc = _open_fitz(input_path)
    try:
        total = len(doc)
        target_set = set(parse_page_ranges(page_ranges, total)) if page_ranges.strip() else set(range(total))
        for idx in target_set:
            page = doc[idx]
            rect = page.rect
            new_rect = pymupdf.Rect(
                rect.x0 + max(0.0, float(left_pt)),
                rect.y0 + max(0.0, float(top_pt)),
                rect.x1 - max(0.0, float(right_pt)),
                rect.y1 - max(0.0, float(bottom_pt)),
            )
            if new_rect.width < 36 or new_rect.height < 36:
                raise FileValidationError(
                    f"Crop margins are too large for page {idx + 1}. Remaining area must be at least 36 pt."
                )
            page.set_cropbox(new_rect)

        output_path.parent.mkdir(parents=True, exist_ok=True)
        doc.save(str(output_path), garbage=3, deflate=True)
        return output_path
    finally:
        doc.close()


# 14. Edit PDF (add text note, box, or highlight)
def edit_pdf(
    input_path: Path,
    output_path: Path,
    *,
    page_number: int = 1,
    action: str = "text",
    text: str = "",
    x_pct: float = 10.0,
    y_pct: float = 10.0,
    width_pct: float = 30.0,
    height_pct: float = 8.0,
    font_size: int = 16,
    color_hex: str = "#e5322d",
) -> Path:
    doc = _open_fitz(input_path)
    try:
        if page_number < 1 or page_number > len(doc):
            raise FileValidationError(f"Page {page_number} is out of range (1–{len(doc)}).")
        page = doc[page_number - 1]
        r = page.rect
        x = r.x0 + (max(0.0, min(98.0, float(x_pct))) / 100.0) * r.width
        y = r.y0 + (max(0.0, min(98.0, float(y_pct))) / 100.0) * r.height
        rgb = _hex_to_rgb(color_hex)

        act = (action or "text").lower()
        if act == "text":
            clean = (text or "").strip()
            if not clean:
                raise FileValidationError("Please enter text to add to the PDF.")
            page.insert_text(
                pymupdf.Point(x, y + font_size),
                clean[:500],
                fontsize=max(8, min(72, int(font_size))),
                color=rgb,
            )
        elif act in {"box", "highlight"}:
            w = (max(2.0, min(100.0, float(width_pct))) / 100.0) * r.width
            h = (max(2.0, min(100.0, float(height_pct))) / 100.0) * r.height
            rect = pymupdf.Rect(x, y, min(r.x1, x + w), min(r.y1, y + h))
            shape = page.new_shape()
            shape.draw_rect(rect)
            if act == "highlight":
                shape.finish(color=None, fill=rgb, fill_opacity=0.28)
            else:
                shape.finish(color=rgb, width=1.8, fill=rgb, fill_opacity=0.08)
            shape.commit()
        else:
            raise FileValidationError("Unknown edit action.")

        output_path.parent.mkdir(parents=True, exist_ok=True)
        doc.save(str(output_path), garbage=3, deflate=True)
        return output_path
    finally:
        doc.close()


# 15. Fill PDF Forms
def fill_pdf_form(input_path: Path, output_path: Path, *, values_json: str, flatten: bool = False) -> Path:
    try:
        values = json.loads(values_json) if values_json.strip() else {}
    except (json.JSONDecodeError, TypeError) as exc:
        raise FileValidationError("Invalid form field values.") from exc
    if not isinstance(values, dict):
        raise FileValidationError("Form field values must be an object.")

    doc = _open_fitz(input_path)
    try:
        for page in doc:
            widgets = page.widgets()
            if not widgets:
                continue
            for w in widgets:
                if w.field_name in values:
                    raw_val = values[w.field_name]
                    if str(w.field_type_string).lower() == "checkbox":
                        w.field_value = bool(raw_val)
                    else:
                        w.field_value = str(raw_val)
                    w.update()
        if flatten:
            doc.bake(annots=True, widgets=True)
        output_path.parent.mkdir(parents=True, exist_ok=True)
        doc.save(str(output_path), garbage=3, deflate=True)
        return output_path
    finally:
        doc.close()


# 16. Sign PDF (drawn PNG canvas or typed signature)
def sign_pdf(
    input_path: Path,
    output_path: Path,
    *,
    page_number: int = 1,
    position: str = "bottom-right",
    signature_data_url: str = "",
    signature_text: str = "",
    include_date: bool = True,
) -> Path:
    doc = _open_fitz(input_path)
    try:
        if page_number < 1 or page_number > len(doc):
            raise FileValidationError(f"Page {page_number} is out of range (1–{len(doc)}).")
        page = doc[page_number - 1]
        r = page.rect

        box_w = 180.0
        box_h = 60.0
        margin = 36.0
        if position == "bottom-left":
            x0, y0 = r.x0 + margin, r.y1 - margin - box_h
        elif position == "bottom-center":
            x0, y0 = (r.width - box_w) / 2, r.y1 - margin - box_h
        elif position == "top-right":
            x0, y0 = r.x1 - margin - box_w, r.y0 + margin
        else:
            x0, y0 = r.x1 - margin - box_w, r.y1 - margin - box_h

        sig_rect = pymupdf.Rect(x0, y0, x0 + box_w, y0 + box_h)

        if signature_data_url.strip():
            png_bytes = _safe_decode_data_url_png(signature_data_url)
            page.insert_image(sig_rect, stream=png_bytes, keep_proportion=True)
        elif signature_text.strip():
            page.insert_text(
                pymupdf.Point(x0, y0 + 34),
                signature_text.strip()[:80],
                fontsize=22,
                fontname="times-italic",
                color=(0.08, 0.16, 0.42),
            )
        else:
            raise FileValidationError("Please draw or type a signature first.")

        if include_date:
            date_str = datetime.now().strftime("Signed %Y-%m-%d")
            page.insert_text(
                pymupdf.Point(x0, y0 + box_h + 10),
                date_str,
                fontsize=8.5,
                color=(0.35, 0.38, 0.45),
            )

        output_path.parent.mkdir(parents=True, exist_ok=True)
        doc.save(str(output_path), garbage=3, deflate=True)
        return output_path
    finally:
        doc.close()


# 17. True Permanent Redact PDF
def redact_pdf(input_path: Path, output_path: Path, *, search_terms: str) -> tuple[Path, int]:
    terms = [t.strip() for t in re.split(r"[\n,;]+", search_terms or "") if t.strip()]
    if not terms:
        raise FileValidationError("Please enter one or more words or phrases to permanently redact.")

    doc = _open_fitz(input_path)
    total_hits = 0
    try:
        for page in doc:
            page_hits = 0
            for term in terms:
                rects = page.search_for(term)
                for rect in rects:
                    page.add_redact_annot(rect, fill=(0, 0, 0))
                    page_hits += 1
            if page_hits:
                page.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE)
                total_hits += page_hits

        output_path.parent.mkdir(parents=True, exist_ok=True)
        doc.save(str(output_path), garbage=4, deflate=True, clean=True)
        return output_path, total_hits
    finally:
        doc.close()


# 18. Compare two PDFs (text + page count diff)
def compare_pdfs(path_a: Path, path_b: Path) -> dict[str, object]:
    doc_a = _open_fitz(path_a)
    doc_b = _open_fitz(path_b)
    try:
        pages_a = len(doc_a)
        pages_b = len(doc_b)
        text_a = [p.get_text("text") for p in doc_a]
        text_b = [p.get_text("text") for p in doc_b]
        max_pages = max(pages_a, pages_b)

        page_diffs: list[dict[str, object]] = []
        changed_pages = 0
        for i in range(max_pages):
            ta = text_a[i] if i < pages_a else ""
            tb = text_b[i] if i < pages_b else ""
            if ta.strip() == tb.strip():
                continue
            changed_pages += 1
            diff_lines = list(
                difflib.unified_diff(
                    ta.splitlines(),
                    tb.splitlines(),
                    fromfile=f"File A (p.{i + 1})",
                    tofile=f"File B (p.{i + 1})",
                    lineterm="",
                    n=1,
                )
            )
            page_diffs.append({
                "page": i + 1,
                "lines": diff_lines[:60],
                "truncated": len(diff_lines) > 60,
            })

        return {
            "pages_a": pages_a,
            "pages_b": pages_b,
            "changed_pages": changed_pages,
            "identical": changed_pages == 0 and pages_a == pages_b,
            "diffs": page_diffs[:25],
        }
    finally:
        doc_a.close()
        doc_b.close()


# 21. PDF to Markdown (.md)
def pdf_to_markdown(input_path: Path, output_path: Path) -> tuple[Path, str]:
    doc = _open_fitz(input_path)
    md_parts: list[str] = []
    try:
        for page_idx, page in enumerate(doc, start=1):
            if page_idx > 1:
                md_parts.append(f"\n---\n\n<!-- Page {page_idx} -->\n")

            data = page.get_text("dict")
            sizes: list[float] = []
            for block in data.get("blocks", []):
                for line in block.get("lines", []):
                    for span in line.get("spans", []):
                        if span.get("text", "").strip():
                            sizes.append(float(span.get("size", 11)))
            base_size = sorted(sizes)[len(sizes) // 2] if sizes else 11.0

            tables = []
            try:
                finder = page.find_tables()
                tables = list(finder.tables) if finder else []
            except Exception:
                tables = []
            table_rects = [pymupdf.Rect(t.bbox) for t in tables]

            for block in data.get("blocks", []):
                if block.get("type") != 0:
                    continue
                brect = pymupdf.Rect(block.get("bbox", (0, 0, 0, 0)))
                if any(brect.intersects(tr) for tr in table_rects):
                    continue
                lines_text: list[str] = []
                max_size = base_size
                for line in block.get("lines", []):
                    txt = "".join(span.get("text", "") for span in line.get("spans", [])).strip()
                    if txt:
                        lines_text.append(txt)
                        for span in line.get("spans", []):
                            max_size = max(max_size, float(span.get("size", base_size)))
                para = " ".join(lines_text).strip()
                if not para:
                    continue
                if max_size >= base_size * 1.55 and len(para) < 120:
                    md_parts.append(f"# {para}\n")
                elif max_size >= base_size * 1.3 and len(para) < 140:
                    md_parts.append(f"## {para}\n")
                elif max_size >= base_size * 1.15 and len(para) < 140:
                    md_parts.append(f"### {para}\n")
                elif para.startswith(("- ", "• ", "* ")):
                    md_parts.append(f"- {para[2:].strip()}\n")
                else:
                    md_parts.append(f"{para}\n")

            for t in tables:
                rows = t.extract()
                if not rows:
                    continue
                ncols = max(len(r) for r in rows)
                if ncols == 0:
                    continue
                norm = [
                    [str(r[c] if c < len(r) and r[c] is not None else "").replace("\n", " ").strip() for c in range(ncols)]
                    for r in rows
                ]
                md_parts.append("| " + " | ".join(norm[0]) + " |")
                md_parts.append("| " + " | ".join(["---"] * ncols) + " |")
                for row in norm[1:]:
                    md_parts.append("| " + " | ".join(row) + " |")
                md_parts.append("")

        markdown_text = "\n".join(md_parts).strip() + "\n"
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(markdown_text, encoding="utf-8")
        return output_path, markdown_text
    finally:
        doc.close()
