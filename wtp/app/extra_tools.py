from __future__ import annotations

import base64
import io
import re
import zipfile
from datetime import datetime
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

import pymupdf
from markdown_it import MarkdownIt
from PIL import Image
from pypdf import PdfReader, PdfWriter

from app.advanced_tools import _open_fitz, html_to_pdf
from app.config import Settings
from app.pdf_tools import parse_page_ranges
from app.validator import FileValidationError

_MAX_EXTRACTED_IMAGES = 200
_MAX_EXTRACTED_ZIP_BYTES = 100 * 1024 * 1024  # 100 MiB uncompressed cap

_PAGE_SIZES_PT: dict[str, tuple[float, float]] = {
    "a3": (841.89, 1190.55),
    "a4": (595.28, 841.89),
    "a5": (419.53, 595.28),
    "letter": (612.0, 792.0),
    "legal": (612.0, 1008.0),
}

_UNICODE_FONT_CANDIDATES = (
    # Windows Devanagari / broad Unicode fonts
    r"C:\Windows\Fonts\Nirmala.ttf",
    r"C:\Windows\Fonts\Mangal.ttf",
    r"C:\Windows\Fonts\segoeui.ttf",
    # Linux / Docker container fonts
    "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
    "/usr/share/fonts/truetype/lohit-devanagari/Lohit-Devanagari.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
)


def _find_unicode_font() -> str | None:
    for candidate in _UNICODE_FONT_CANDIDATES:
        if Path(candidate).is_file():
            return candidate
    return None


def _build_xmp_metadata(title: str, author: str, subject: str, keywords: str) -> str:
    """Build clean minimal XMP metadata XML keeping Dublin Core / PDF schema in sync with docinfo."""
    kw_xml = xml_escape(keywords)
    title_xml = xml_escape(title)
    author_xml = xml_escape(author)
    subject_xml = xml_escape(subject)
    return (
        '<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?>'
        '<x:xmpmeta xmlns:x="adobe:ns:meta/">'
        '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
        '<rdf:Description rdf:about="" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/" '
        'xmlns:pdf="http://ns.adobe.com/pdf/1.3/">'
        f"<dc:title><rdf:Alt><rdf:li xml:lang=\"x-default\">{title_xml}</rdf:li></rdf:Alt></dc:title>"
        f"<dc:creator><rdf:Seq><rdf:li>{author_xml}</rdf:li></rdf:Seq></dc:creator>"
        f"<dc:description><rdf:Alt><rdf:li xml:lang=\"x-default\">{subject_xml}</rdf:li></rdf:Alt></dc:description>"
        f"<pdf:Keywords>{kw_xml}</pdf:Keywords>"
        "</rdf:Description>"
        "</rdf:RDF>"
        "</x:xmpmeta>"
        '<?xpacket end="w"?>'
    )


def _save_fitz(doc: pymupdf.Document, output_path: Path) -> Path:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(output_path), garbage=3, deflate=True)
    return output_path


def _parse_optional_ranges(page_ranges: str, total: int) -> list[int]:
    if not (page_ranges or "").strip():
        return list(range(total))
    return parse_page_ranges(page_ranges, total)


# 1. PDF to Text (.txt, UTF-8)
def pdf_to_text(
    input_path: Path,
    output_path: Path,
    *,
    page_ranges: str = "",
    include_separators: bool = True,
) -> tuple[Path, str, int]:
    doc = _open_fitz(input_path)
    try:
        indices = _parse_optional_ranges(page_ranges, len(doc))
        parts: list[str] = []
        has_text = False
        for idx in indices:
            raw = doc[idx].get_text("text", sort=True).strip()
            if raw:
                has_text = True
            if include_separators:
                parts.append(f"--- Page {idx + 1} ---\n{raw}" if raw else f"--- Page {idx + 1} ---\n(blank)")
            elif raw:
                parts.append(raw)
    finally:
        doc.close()

    if not has_text:
        raise FileValidationError(
            "No selectable text was found in this PDF. It looks scanned or image-only.",
            status_code=400,
        )

    text_out = "\n\n".join(parts) + "\n"
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(text_out, encoding="utf-8")
    return output_path, text_out, len(indices)


# 2. Extract Images (ZIP with smask recombination & deduplication)
def extract_images(
    input_path: Path,
    output_path: Path,
    *,
    min_width: int = 50,
    min_height: int = 50,
    max_images: int = _MAX_EXTRACTED_IMAGES,
    max_total_bytes: int = _MAX_EXTRACTED_ZIP_BYTES,
) -> tuple[Path, int]:
    min_w = max(1, min(10000, int(min_width)))
    min_h = max(1, min(10000, int(min_height)))
    doc = _open_fitz(input_path)
    seen_xrefs: set[int] = set()
    extracted: list[tuple[str, bytes]] = []
    running_bytes = 0
    try:
        for page_idx, page in enumerate(doc, start=1):
            for img_info in page.get_images(full=True):
                xref = int(img_info[0])
                smask = int(img_info[1]) if len(img_info) > 1 else 0
                if xref in seen_xrefs:
                    continue
                seen_xrefs.add(xref)
                try:
                    base = doc.extract_image(xref)
                except Exception:
                    continue
                if not base:
                    continue
                w = int(base.get("width") or 0)
                h = int(base.get("height") or 0)
                if w < min_w or h < min_h:
                    continue

                ext = str(base.get("ext") or "png").lower()
                raw_bytes: bytes = base["image"]

                # Recombine soft mask / transparency mask into RGBA PNG
                if smask > 0:
                    try:
                        mask_info = doc.extract_image(smask)
                        if mask_info and mask_info.get("image"):
                            with Image.open(io.BytesIO(raw_bytes)) as rgb_im:
                                rgb = rgb_im.convert("RGBA")
                            with Image.open(io.BytesIO(mask_info["image"])) as m_im:
                                alpha = m_im.convert("L")
                                if alpha.size != rgb.size:
                                    alpha = alpha.resize(rgb.size, Image.Resampling.BILINEAR)
                            rgb.putalpha(alpha)
                            buf = io.BytesIO()
                            rgb.save(buf, format="PNG")
                            raw_bytes = buf.getvalue()
                            ext = "png"
                    except Exception:
                        pass

                if ext not in {"png", "jpg", "jpeg", "webp", "bmp", "tif", "tiff"}:
                    try:
                        with Image.open(io.BytesIO(raw_bytes)) as conv:
                            buf = io.BytesIO()
                            conv.save(buf, format="PNG")
                            raw_bytes = buf.getvalue()
                            ext = "png"
                    except Exception:
                        continue

                if len(extracted) >= max_images:
                    raise FileValidationError(
                        f"This PDF contains more than {max_images} matching images (cap reached). Raise the minimum width/height to filter smaller assets.",
                        status_code=413,
                    )
                running_bytes += len(raw_bytes)
                if running_bytes > max_total_bytes:
                    raise FileValidationError(
                        "Extracted images exceed the 100 MB safety limit. Raise the minimum width/height filter.",
                        status_code=413,
                    )
                extracted.append((f"image_{len(extracted) + 1:03d}_p{page_idx}.{ext}", raw_bytes))
    finally:
        doc.close()

    if not extracted:
        raise FileValidationError(
            f"No images found matching minimum size {min_w}×{min_h} px.",
            status_code=400,
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for name, data in extracted:
            zf.writestr(name, data)
    return output_path, len(extracted)


# 3. Edit Metadata (syncs both docinfo dictionary and XMP XML metadata)
def edit_metadata(
    input_path: Path,
    output_path: Path,
    *,
    title: str = "",
    author: str = "",
    subject: str = "",
    keywords: str = "",
    clear_all: bool = False,
) -> Path:
    doc = _open_fitz(input_path)
    try:
        if clear_all:
            doc.set_metadata({})
            try:
                doc.del_xml_metadata()
            except Exception:
                doc.set_xml_metadata("")
        else:
            existing = dict(doc.metadata or {})
            new_title = title.strip()[:500]
            new_author = author.strip()[:500]
            new_subject = subject.strip()[:500]
            new_keywords = keywords.strip()[:1000]
            updated = {
                "title": new_title,
                "author": new_author,
                "subject": new_subject,
                "keywords": new_keywords,
                "creator": str(existing.get("creator") or ""),
                "producer": str(existing.get("producer") or ""),
                "creationDate": str(existing.get("creationDate") or ""),
                "modDate": datetime.now().strftime("D:%Y%m%d%H%M%S"),
            }
            doc.set_metadata(updated)
            doc.set_xml_metadata(_build_xmp_metadata(new_title, new_author, new_subject, new_keywords))
        return _save_fitz(doc, output_path)
    finally:
        doc.close()


# 4. Flatten PDF (bake annotations and/or form widgets into page content)
def flatten_pdf(input_path: Path, output_path: Path, *, target: str = "both") -> Path:
    mode = (target or "both").lower().strip()
    if mode not in {"both", "forms", "annotations"}:
        mode = "both"
    annots = mode in {"both", "annotations"}
    widgets = mode in {"both", "forms"}
    doc = _open_fitz(input_path)
    try:
        doc.bake(annots=annots, widgets=widgets)
        return _save_fitz(doc, output_path)
    finally:
        doc.close()


# 5. Sanitize PDF (explicitly sets every doc.scrub() flag)
def sanitize_pdf(
    input_path: Path,
    output_path: Path,
    *,
    remove_javascript: bool = True,
    remove_attachments: bool = True,
    remove_metadata: bool = True,
    remove_hidden_text: bool = True,
) -> tuple[Path, list[str]]:
    if not any([remove_javascript, remove_attachments, remove_metadata, remove_hidden_text]):
        raise FileValidationError("Select at least one item to remove.")
    doc = _open_fitz(input_path)
    removed: list[str] = []
    try:
        if remove_javascript:
            removed.append("JavaScript")
        if remove_attachments:
            removed.append("Embedded files")
        if remove_metadata:
            removed.append("Metadata & XMP")
        if remove_hidden_text:
            removed.append("Hidden text")

        doc.scrub(
            attached_files=bool(remove_attachments),
            clean_pages=False,
            embedded_files=bool(remove_attachments),
            hidden_text=bool(remove_hidden_text),
            javascript=bool(remove_javascript),
            metadata=bool(remove_metadata),
            redactions=0,
            redact_images=0,
            remove_links=False,
            reset_fields=False,
            reset_responses=False,
            thumbnails=False,
            xml_metadata=bool(remove_metadata),
        )
        return _save_fitz(doc, output_path), removed
    finally:
        doc.close()


# 6. Alternate & Mix (interleave 2 PDFs using pypdf)
def alternate_merge_pdfs(
    path_a: Path,
    path_b: Path,
    output_path: Path,
    *,
    reverse_second: bool = False,
    chunk_size: int = 1,
) -> Path:
    step = max(1, min(20, int(chunk_size)))
    reader_a = PdfReader(str(path_a), strict=False)
    reader_b = PdfReader(str(path_b), strict=False)
    if reader_a.is_encrypted or reader_b.is_encrypted:
        raise FileValidationError("One of the PDFs is password-protected. Use Unlock PDF first.")

    pages_a = list(reader_a.pages)
    pages_b = list(reader_b.pages)
    if reverse_second:
        pages_b.reverse()

    writer = PdfWriter()
    idx_a = 0
    idx_b = 0
    while idx_a < len(pages_a) or idx_b < len(pages_b):
        for _ in range(step):
            if idx_a < len(pages_a):
                writer.add_page(pages_a[idx_a])
                idx_a += 1
        for _ in range(step):
            if idx_b < len(pages_b):
                writer.add_page(pages_b[idx_b])
                idx_b += 1

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("wb") as handle:
        writer.write(handle)
    return output_path


# 7. Pages per Sheet (N-up layout)
def n_up_pdf(
    input_path: Path,
    output_path: Path,
    *,
    pages_per_sheet: int = 4,
    page_size: str = "a4",
    margin_pt: float = 20.0,
    show_border: bool = True,
) -> Path:
    n = int(pages_per_sheet)
    if n not in {2, 4, 6, 9}:
        n = 4
    margin = max(0.0, min(72.0, float(margin_pt)))
    gap = 10.0

    # Grid (cols, rows, landscape)
    layouts = {
        2: (2, 1, True),
        4: (2, 2, False),
        6: (3, 2, True),
        9: (3, 3, False),
    }
    cols, rows, is_landscape = layouts[n]
    base_w, base_h = _PAGE_SIZES_PT.get(page_size.lower(), _PAGE_SIZES_PT["a4"])
    sheet_w, sheet_h = (base_h, base_w) if is_landscape else (base_w, base_h)

    cell_w = max(20.0, (sheet_w - margin * 2 - gap * (cols - 1)) / cols)
    cell_h = max(20.0, (sheet_h - margin * 2 - gap * (rows - 1)) / rows)

    src = _open_fitz(input_path)
    out = pymupdf.open()
    try:
        # Bake annotations and form values so they remain visible in show_pdf_page()
        src.bake(annots=True, widgets=True)
        total = len(src)
        for start in range(0, total, n):
            sheet = out.new_page(width=sheet_w, height=sheet_h)
            for slot in range(n):
                src_idx = start + slot
                if src_idx >= total:
                    break
                r = slot // cols
                c = slot % cols
                x0 = margin + c * (cell_w + gap)
                y0 = margin + r * (cell_h + gap)
                cell = pymupdf.Rect(x0, y0, x0 + cell_w, y0 + cell_h)
                src_rot = int(src[src_idx].rotation or 0)
                sheet.show_pdf_page(cell, src, src_idx, rotate=-src_rot, keep_proportion=True)
                if show_border:
                    sheet.draw_rect(cell, color=(0.55, 0.55, 0.55), width=0.6)
        return _save_fitz(out, output_path)
    finally:
        out.close()
        src.close()


# 8. Resize Pages (fit or fill, preserving aspect ratio & links)
def resize_pdf_pages(
    input_path: Path,
    output_path: Path,
    *,
    page_size: str = "a4",
    custom_width_pt: float = 595.28,
    custom_height_pt: float = 841.89,
    mode: str = "fit",
) -> Path:
    size_key = (page_size or "a4").lower().strip()
    if size_key == "custom":
        target_w = max(72.0, min(3000.0, float(custom_width_pt)))
        target_h = max(72.0, min(3000.0, float(custom_height_pt)))
    else:
        target_w, target_h = _PAGE_SIZES_PT.get(size_key, _PAGE_SIZES_PT["a4"])

    fill_mode = (mode or "fit").lower().strip() == "fill"
    src = _open_fitz(input_path)
    out = pymupdf.open()
    try:
        src.bake(annots=True, widgets=True)
        for idx, page in enumerate(src):
            src_rect = page.rect
            src_w = max(float(src_rect.width), 1.0)
            src_h = max(float(src_rect.height), 1.0)
            src_rot = int(page.rotation or 0)
            new_page = out.new_page(width=target_w, height=target_h)

            if fill_mode:
                scale = max(target_w / src_w, target_h / src_h)
                draw_w = src_w * scale
                draw_h = src_h * scale
                dx = (target_w - draw_w) / 2.0
                dy = (target_h - draw_h) / 2.0
                dest_rect = pymupdf.Rect(dx, dy, dx + draw_w, dy + draw_h)
            else:
                scale = min(target_w / src_w, target_h / src_h)
                draw_w = src_w * scale
                draw_h = src_h * scale
                dx = (target_w - draw_w) / 2.0
                dy = (target_h - draw_h) / 2.0
                dest_rect = pymupdf.Rect(dx, dy, dx + draw_w, dy + draw_h)

            new_page.show_pdf_page(dest_rect, src, idx, rotate=-src_rot, keep_proportion=True)

            # Copy links scaled into new page coordinates
            for link in page.get_links() or []:
                lfrom = link.get("from")
                if not lfrom:
                    continue
                new_from = pymupdf.Rect(
                    dx + (lfrom.x0 - src_rect.x0) * scale,
                    dy + (lfrom.y0 - src_rect.y0) * scale,
                    dx + (lfrom.x1 - src_rect.x0) * scale,
                    dy + (lfrom.y1 - src_rect.y0) * scale,
                )
                copied = dict(link)
                copied["from"] = new_from
                try:
                    new_page.insert_link(copied)
                except Exception:
                    continue
        return _save_fitz(out, output_path)
    finally:
        out.close()
        src.close()


# 9. Header, Footer & Bates Numbering
def add_header_footer_bates(
    input_path: Path,
    output_path: Path,
    *,
    header_left: str = "",
    header_center: str = "",
    header_right: str = "",
    footer_left: str = "",
    footer_center: str = "",
    footer_right: str = "",
    include_date: bool = False,
    bates_prefix: str = "",
    bates_start: int = 1,
    bates_digits: int = 6,
    font_size: int = 9,
    page_ranges: str = "",
) -> Path:
    fs = max(6, min(24, int(font_size)))
    digits = max(1, min(12, int(bates_digits)))
    bates_num = max(0, int(bates_start))
    date_str = datetime.now().strftime("%Y-%m-%d") if include_date else ""
    prefix = (bates_prefix or "").strip()

    has_any = any([
        header_left.strip(), header_center.strip(), header_right.strip(),
        footer_left.strip(), footer_center.strip(), footer_right.strip(),
        include_date, prefix,
    ])
    if not has_any:
        raise FileValidationError("Enter at least one header, footer, date, or Bates setting.")

    font_path = _find_unicode_font()
    doc = _open_fitz(input_path)
    try:
        indices = _parse_optional_ranges(page_ranges, len(doc))
        total_pages = len(doc)
        for pos, idx in enumerate(indices):
            page = doc[idx]
            rect = page.rect
            w = float(rect.width)
            h = float(rect.height)
            margin_x = 28.0
            box_h = max(18.0, fs * 2.0)

            bates_label = f"{prefix}{str(bates_num + pos).zfill(digits)}" if prefix else ""
            tokens = {"{page}": str(idx + 1), "{total}": str(total_pages), "{date}": date_str, "{bates}": bates_label}

            def _fmt(val: str) -> str:
                out_s = (val or "").strip()
                for k, v in tokens.items():
                    out_s = out_s.replace(k, v)
                return out_s

            hl = _fmt(header_left)
            hc = _fmt(header_center)
            hr = _fmt(header_right) or (date_str if include_date and not header_right.strip() else "")
            fl = _fmt(footer_left)
            fc = _fmt(footer_center)
            fr = _fmt(footer_right) or bates_label

            # Respect page rotation by temporarily stamping in unrotated MediaBox coordinates
            orig_rot = int(page.rotation or 0)
            if orig_rot:
                page.set_rotation(0)
            vrect = page.rect
            vw, vh = float(vrect.width), float(vrect.height)

            font_kwargs: dict[str, object] = {"fontname": "helv"}
            if font_path:
                font_kwargs = {"fontname": "DocPressUnicode", "fontfile": font_path}

            col_w = max(40.0, (vw - margin_x * 2) / 3.0)
            top_y = vrect.y0 + 12.0
            bot_y = vrect.y0 + vh - 12.0 - box_h

            entries = [
                (hl, pymupdf.Rect(vrect.x0 + margin_x, top_y, vrect.x0 + margin_x + col_w, top_y + box_h), pymupdf.TEXT_ALIGN_LEFT),
                (hc, pymupdf.Rect(vrect.x0 + margin_x + col_w, top_y, vrect.x0 + margin_x + col_w * 2, top_y + box_h), pymupdf.TEXT_ALIGN_CENTER),
                (hr, pymupdf.Rect(vrect.x0 + margin_x + col_w * 2, top_y, vrect.x0 + vw - margin_x, top_y + box_h), pymupdf.TEXT_ALIGN_RIGHT),
                (fl, pymupdf.Rect(vrect.x0 + margin_x, bot_y, vrect.x0 + margin_x + col_w, bot_y + box_h), pymupdf.TEXT_ALIGN_LEFT),
                (fc, pymupdf.Rect(vrect.x0 + margin_x + col_w, bot_y, vrect.x0 + margin_x + col_w * 2, bot_y + box_h), pymupdf.TEXT_ALIGN_CENTER),
                (fr, pymupdf.Rect(vrect.x0 + margin_x + col_w * 2, bot_y, vrect.x0 + vw - margin_x, bot_y + box_h), pymupdf.TEXT_ALIGN_RIGHT),
            ]
            for text_val, box, align in entries:
                if not text_val:
                    continue
                if font_path and text_val.isascii():
                    page.insert_textbox(box, text_val, fontsize=fs, fontname="helv", color=(0.2, 0.2, 0.2), align=align)
                else:
                    page.insert_textbox(box, text_val, fontsize=fs, color=(0.2, 0.2, 0.2), align=align, **font_kwargs)

            if orig_rot:
                page.set_rotation(orig_rot)

        return _save_fitz(doc, output_path)
    finally:
        doc.close()


# 10. Image Watermark (embed once with Pillow opacity, reuse across pages)
def add_image_watermark(
    pdf_path: Path,
    image_path: Path,
    output_path: Path,
    *,
    position: str = "center",
    scale_pct: float = 40.0,
    opacity: float = 0.35,
    layer: str = "over",
    page_ranges: str = "",
) -> Path:
    scale_ratio = max(0.08, min(1.0, float(scale_pct) / 100.0))
    alpha_mult = max(0.05, min(1.0, float(opacity)))
    overlay = (layer or "over").lower().strip() != "under"

    try:
        with Image.open(image_path) as raw:
            im = raw.convert("RGBA")
            r, g, b, a = im.split()
            a = a.point(lambda px: int(round(px * alpha_mult)))
            im = Image.merge("RGBA", (r, g, b, a))
            img_w, img_h = im.size
            buf = io.BytesIO()
            im.save(buf, format="PNG")
            png_bytes = buf.getvalue()
    except Exception as exc:
        raise FileValidationError("Could not process watermark image. Upload a valid PNG, JPG, or WebP.", status_code=422) from exc

    doc = _open_fitz(pdf_path)
    try:
        indices = _parse_optional_ranges(page_ranges, len(doc))
        shared_xref = 0
        for idx in indices:
            page = doc[idx]
            rect = page.rect
            pw, ph = float(rect.width), float(rect.height)
            margin = 28.0
            max_w = pw * scale_ratio
            aspect = img_h / max(img_w, 1)
            dw = max_w
            dh = dw * aspect
            if dh > ph * scale_ratio:
                dh = ph * scale_ratio
                dw = dh / max(aspect, 1e-4)

            if position == "top-left":
                x0, y0 = rect.x0 + margin, rect.y0 + margin
            elif position == "top-right":
                x0, y0 = rect.x1 - margin - dw, rect.y0 + margin
            elif position == "bottom-left":
                x0, y0 = rect.x0 + margin, rect.y1 - margin - dh
            elif position == "bottom-right":
                x0, y0 = rect.x1 - margin - dw, rect.y1 - margin - dh
            else:
                x0, y0 = rect.x0 + (pw - dw) / 2.0, rect.y0 + (ph - dh) / 2.0

            target_rect = pymupdf.Rect(x0, y0, x0 + dw, y0 + dh)
            if shared_xref == 0:
                shared_xref = page.insert_image(target_rect, stream=png_bytes, overlay=overlay, keep_proportion=True)
            else:
                page.insert_image(target_rect, xref=shared_xref, overlay=overlay, keep_proportion=True)

        return _save_fitz(doc, output_path)
    finally:
        doc.close()


# 11. Markdown to PDF (markdown-it-py -> sanitized HTML -> existing LibreOffice html_to_pdf)
def markdown_to_pdf(
    markdown_text: str,
    output_dir: Path,
    job_dir: Path,
    settings: Settings,
    *,
    page_size: str = "a4",
    margin_mm: int = 18,
) -> Path:
    raw = (markdown_text or "").strip()
    if not raw:
        raise FileValidationError("Please upload a Markdown file or paste some Markdown text.")

    md = MarkdownIt("commonmark", {"html": False}).enable(["table", "strikethrough"])
    body_html = md.render(raw)
    size_css = "Letter" if (page_size or "").lower() == "letter" else "A4"
    margin_val = max(8, min(40, int(margin_mm)))

    full_html = (
        "<!doctype html><html><head><meta charset='utf-8'>"
        "<style>"
        f"@page {{ size: {size_css}; margin: {margin_val}mm; }}"
        "body { font-family: Arial, 'Noto Sans', 'Nirmala UI', sans-serif; font-size: 11pt; line-height: 1.55; color: #171614; }"
        "h1, h2, h3, h4 { margin-top: 1.2em; margin-bottom: 0.45em; line-height: 1.25; }"
        "h1 { font-size: 20pt; border-bottom: 1.5pt solid #171614; padding-bottom: 4pt; }"
        "h2 { font-size: 15pt; border-bottom: 0.75pt solid #cccccc; padding-bottom: 2pt; }"
        "table { border-collapse: collapse; width: 100%; margin: 10pt 0; }"
        "th, td { border: 0.75pt solid #444444; padding: 5pt 8pt; text-align: left; }"
        "th { background: #f0ece4; font-weight: bold; }"
        "pre { background: #f5f3ee; border: 0.75pt solid #d0cbc0; padding: 8pt 10pt; font-family: 'Courier New', monospace; font-size: 9.5pt; white-space: pre-wrap; }"
        "code { font-family: 'Courier New', monospace; font-size: 9.5pt; background: #f5f3ee; padding: 1pt 3pt; }"
        "blockquote { border-left: 3pt solid #d93829; margin: 8pt 0; padding: 2pt 10pt; color: #444444; }"
        "</style></head><body>"
        f"{body_html}"
        "</body></html>"
    )
    return html_to_pdf(full_html, output_dir, job_dir, settings)


# 12. Detect & Remove Blank Pages
def detect_blank_pages(
    input_path: Path,
    *,
    threshold: float = 0.001,
    max_thumbs: int = 40,
) -> dict[str, object]:
    """Render each page at low DPI (grayscale) and flag pages whose non-white pixel ratio is below threshold."""
    thr = max(0.0001, min(0.15, float(threshold)))
    doc = _open_fitz(input_path)
    pages_out: list[dict[str, object]] = []
    blank_pages: list[int] = []
    try:
        for idx, page in enumerate(doc):
            pix = page.get_pixmap(dpi=36, colorspace=pymupdf.csGRAY, alpha=False)
            samples = pix.samples
            total_px = max(len(samples), 1)
            # Count pixels meaningfully darker than white (tolerates light scanner noise)
            non_white = sum(1 for v in samples if v < 245)
            ratio = non_white / total_px
            is_blank = ratio <= thr
            if is_blank:
                blank_pages.append(idx + 1)

            thumb_b64 = ""
            if idx < max_thumbs:
                rect = page.rect
                scale = min(140 / max(rect.width, 1), 180 / max(rect.height, 1), 1.0)
                tpix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False)
                thumb_b64 = "data:image/jpeg;base64," + base64.b64encode(tpix.tobytes("jpeg")).decode("ascii")

            pages_out.append({
                "page": idx + 1,
                "non_white_ratio": round(ratio, 5),
                "is_blank": is_blank,
                "thumb": thumb_b64,
            })
        return {
            "page_count": len(doc),
            "threshold": thr,
            "blank_pages": blank_pages,
            "pages": pages_out,
        }
    finally:
        doc.close()


def remove_blank_pages(
    input_path: Path,
    output_path: Path,
    *,
    remove_pages: list[int],
) -> tuple[Path, int]:
    doc = _open_fitz(input_path)
    try:
        total = len(doc)
        drop_set = {int(p) - 1 for p in remove_pages if 1 <= int(p) <= total}
        if not drop_set:
            raise FileValidationError("No blank pages were selected for removal.", status_code=400)
        if len(drop_set) >= total:
            raise FileValidationError("Cannot remove every page from the PDF.", status_code=400)
        for idx in sorted(drop_set, reverse=True):
            doc.delete_page(idx)
        return _save_fitz(doc, output_path), len(drop_set)
    finally:
        doc.close()
