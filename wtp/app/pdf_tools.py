from __future__ import annotations

import io
import zipfile
from pathlib import Path

from PIL import Image, ImageOps
from pypdf import PdfReader, PdfWriter
from pypdf.errors import FileNotDecryptedError, PdfReadError
from reportlab.lib.colors import Color
from reportlab.pdfgen import canvas

from app.validator import FileValidationError

# Page sizes in PDF points (1 inch = 72 pt)
_PAGE_SIZES_PT: dict[str, tuple[float, float]] = {
    "a4": (595.28, 841.89),
    "letter": (612.0, 792.0),
}
_MARGINS_PT: dict[str, float] = {
    "none": 0.0,
    "small": 24.0,
    "big": 54.0,
}


def _open_pdf_reader(path: Path, *, allow_encrypted: bool = False, password: str | None = None) -> PdfReader:
    try:
        reader = PdfReader(str(path), strict=False)
    except (PdfReadError, OSError, ValueError) as exc:
        raise FileValidationError("This PDF file is corrupted or could not be read.", status_code=422) from exc

    if reader.is_encrypted:
        if not allow_encrypted:
            raise FileValidationError(
                "This PDF is password-protected. Use Unlock PDF first.", status_code=400
            )
        if not password:
            raise FileValidationError("Please enter the PDF password.", status_code=400)
        try:
            result = reader.decrypt(password)
        except Exception as exc:
            raise FileValidationError("Could not decrypt this PDF with the provided password.", status_code=400) from exc
        if result == 0:
            raise FileValidationError("Incorrect password for this PDF.", status_code=400)

    try:
        page_count = len(reader.pages)
    except (FileNotDecryptedError, PdfReadError) as exc:
        raise FileValidationError("Could not read pages from this PDF.", status_code=422) from exc

    if page_count == 0:
        raise FileValidationError("This PDF has no pages.", status_code=422)
    return reader


def parse_page_ranges(spec: str, total_pages: int) -> list[int]:
    """Parse 1-indexed page ranges like '1-3, 5, 7-9' into sorted unique 0-indexed page indices."""
    raw = (spec or "").strip()
    if not raw:
        raise FileValidationError("Please enter at least one page number or range (for example: 1-3, 5).")

    selected: set[int] = set()
    for part in raw.split(","):
        token = part.strip()
        if not token:
            continue
        if "-" in token:
            pieces = token.split("-", 1)
            if len(pieces) != 2 or not pieces[0].strip().isdigit() or not pieces[1].strip().isdigit():
                raise FileValidationError(f"Invalid page range '{token}'. Use numbers like 1-3, 5.")
            start = int(pieces[0].strip())
            end = int(pieces[1].strip())
            if start < 1 or end < 1 or start > end:
                raise FileValidationError(f"Invalid page range '{token}'. Start must be <= end and >= 1.")
            if end > total_pages:
                raise FileValidationError(
                    f"Page {end} is out of range. This PDF has {total_pages} page(s)."
                )
            selected.update(range(start - 1, end))
        else:
            if not token.isdigit():
                raise FileValidationError(f"Invalid page number '{token}'. Use numbers like 1-3, 5.")
            page = int(token)
            if page < 1 or page > total_pages:
                raise FileValidationError(
                    f"Page {page} is out of range. This PDF has {total_pages} page(s)."
                )
            selected.add(page - 1)

    if not selected:
        raise FileValidationError("No valid pages selected.")
    return sorted(selected)


def _write_pdf(writer: PdfWriter, output_path: Path) -> Path:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("wb") as handle:
        writer.write(handle)
    return output_path


def merge_pdfs(input_paths: list[Path], output_path: Path) -> Path:
    if len(input_paths) < 2:
        raise FileValidationError("Please upload at least 2 PDF files to merge.")
    writer = PdfWriter()
    for path in input_paths:
        reader = _open_pdf_reader(path)
        for page in reader.pages:
            writer.add_page(page)
    return _write_pdf(writer, output_path)


def split_pdf(input_path: Path, output_dir: Path, *, mode: str, page_ranges: str) -> tuple[Path, str]:
    """Return (output_file_path, target_extension)."""
    reader = _open_pdf_reader(input_path)
    total = len(reader.pages)
    output_dir.mkdir(parents=True, exist_ok=True)

    if mode == "all":
        zip_path = output_dir / "split_pages.zip"
        with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for idx, page in enumerate(reader.pages, start=1):
                writer = PdfWriter()
                writer.add_page(page)
                buf = io.BytesIO()
                writer.write(buf)
                zf.writestr(f"page_{idx:03d}.pdf", buf.getvalue())
        return zip_path, ".zip"

    indices = parse_page_ranges(page_ranges, total)
    writer = PdfWriter()
    for idx in indices:
        writer.add_page(reader.pages[idx])
    out_pdf = output_dir / "extracted.pdf"
    _write_pdf(writer, out_pdf)
    return out_pdf, ".pdf"


def remove_pages(input_path: Path, output_path: Path, pages_to_remove: str) -> Path:
    reader = _open_pdf_reader(input_path)
    total = len(reader.pages)
    remove_set = set(parse_page_ranges(pages_to_remove, total))
    remaining = [i for i in range(total) if i not in remove_set]
    if not remaining:
        raise FileValidationError("Cannot remove every page from the PDF.")

    writer = PdfWriter()
    for idx in remaining:
        writer.add_page(reader.pages[idx])
    return _write_pdf(writer, output_path)


def rotate_pdf(input_path: Path, output_path: Path, *, angle: int, page_ranges: str = "") -> Path:
    if angle not in {90, 180, 270}:
        raise FileValidationError("Rotation angle must be 90, 180, or 270 degrees.")
    reader = _open_pdf_reader(input_path)
    total = len(reader.pages)
    target_set = set(parse_page_ranges(page_ranges, total)) if page_ranges.strip() else set(range(total))

    writer = PdfWriter()
    for idx, page in enumerate(reader.pages):
        attached = writer.add_page(page)
        if idx in target_set:
            attached.rotate(angle)
    return _write_pdf(writer, output_path)


def compress_pdf(input_path: Path, output_path: Path, *, strip_metadata: bool = False) -> tuple[Path, int, int]:
    """Perform lossless stream compression and optional metadata removal."""
    before_bytes = input_path.stat().st_size
    reader = _open_pdf_reader(input_path)
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)

    for page in writer.pages:
        try:
            page.compress_content_streams()
        except Exception:
            # Skip individual streams that cannot be recompressed cleanly.
            continue

    if not strip_metadata and reader.metadata:
        writer.add_metadata({k: str(v) for k, v in reader.metadata.items() if v is not None})

    try:
        writer.compress_identical_objects(remove_identicals=True, remove_orphans=True)
    except Exception:
        pass

    _write_pdf(writer, output_path)
    after_bytes = output_path.stat().st_size
    return output_path, before_bytes, after_bytes


def protect_pdf(input_path: Path, output_path: Path, *, password: str) -> Path:
    if not password or len(password) < 1:
        raise FileValidationError("Please enter a password to protect the PDF.")
    if len(password) > 128:
        raise FileValidationError("Password is too long (maximum 128 characters).")

    reader = _open_pdf_reader(input_path)
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    if reader.metadata:
        writer.add_metadata({k: str(v) for k, v in reader.metadata.items() if v is not None})
    writer.encrypt(user_password=password, owner_password=password, algorithm="AES-256")
    return _write_pdf(writer, output_path)


def unlock_pdf(input_path: Path, output_path: Path, *, password: str) -> Path:
    reader = _open_pdf_reader(input_path, allow_encrypted=True, password=password)
    if not reader.is_encrypted:
        raise FileValidationError("This PDF is not password-protected.")
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    if reader.metadata:
        writer.add_metadata({k: str(v) for k, v in reader.metadata.items() if v is not None})
    return _write_pdf(writer, output_path)


def images_to_pdf(
    image_paths: list[Path],
    output_path: Path,
    *,
    page_size: str = "a4",
    orientation: str = "auto",
    margin: str = "small",
) -> Path:
    if not image_paths:
        raise FileValidationError("Please upload at least one image.")
    margin_pt = _MARGINS_PT.get(margin.lower(), 24.0)
    size_key = page_size.lower()
    orient_key = orientation.lower()

    output_path.parent.mkdir(parents=True, exist_ok=True)
    buf = io.BytesIO()
    pdf_canvas = canvas.Canvas(buf)

    for img_path in image_paths:
        try:
            with Image.open(img_path) as raw_img:
                img = ImageOps.exif_transpose(raw_img)
                if img.mode in {"RGBA", "LA", "P"}:
                    bg = Image.new("RGB", img.size, (255, 255, 255))
                    rgba = img.convert("RGBA")
                    bg.paste(rgba, mask=rgba.split()[-1])
                    img = bg
                elif img.mode != "RGB":
                    img = img.convert("RGB")
                img_w, img_h = img.size
                img_bytes = io.BytesIO()
                img.save(img_bytes, format="JPEG", quality=92)
                img_bytes.seek(0)
        except Exception as exc:
            raise FileValidationError("One of the uploaded images is corrupted or unreadable.", status_code=422) from exc

        if size_key == "fit":
            # Convert pixels at 96 dpi to PDF points, adding margin on all sides.
            pt_w = img_w * 0.75
            pt_h = img_h * 0.75
            page_w = pt_w + margin_pt * 2
            page_h = pt_h + margin_pt * 2
            draw_x = margin_pt
            draw_y = margin_pt
            draw_w = pt_w
            draw_h = pt_h
        else:
            base_w, base_h = _PAGE_SIZES_PT.get(size_key, _PAGE_SIZES_PT["a4"])
            is_landscape = (
                orient_key == "landscape"
                or (orient_key == "auto" and img_w > img_h)
            )
            page_w, page_h = (base_h, base_w) if is_landscape else (base_w, base_h)
            avail_w = max(page_w - margin_pt * 2, 10)
            avail_h = max(page_h - margin_pt * 2, 10)
            scale = min(avail_w / img_w, avail_h / img_h)
            draw_w = img_w * scale
            draw_h = img_h * scale
            draw_x = (page_w - draw_w) / 2
            draw_y = (page_h - draw_h) / 2

        from reportlab.lib.utils import ImageReader

        pdf_canvas.setPageSize((page_w, page_h))
        pdf_canvas.drawImage(ImageReader(img_bytes), draw_x, draw_y, width=draw_w, height=draw_h)
        pdf_canvas.showPage()

    pdf_canvas.save()
    output_path.write_bytes(buf.getvalue())
    return output_path


def add_page_numbers(
    input_path: Path,
    output_path: Path,
    *,
    position: str = "bottom-center",
    label_format: str = "number",
    font_size: int = 11,
) -> Path:
    reader = _open_pdf_reader(input_path)
    total = len(reader.pages)
    font_size = max(8, min(32, int(font_size)))
    writer = PdfWriter()

    for idx, page in enumerate(reader.pages, start=1):
        width = float(page.mediabox.width)
        height = float(page.mediabox.height)
        label = f"Page {idx} of {total}" if label_format == "page-of" else str(idx)

        overlay_buf = io.BytesIO()
        c = canvas.Canvas(overlay_buf, pagesize=(width, height))
        c.setFont("Helvetica", font_size)
        c.setFillColor(Color(0.2, 0.24, 0.3, alpha=0.9))

        margin_x = 32
        margin_y = 22
        if position == "bottom-left":
            c.drawString(margin_x, margin_y, label)
        elif position == "bottom-right":
            c.drawRightString(width - margin_x, margin_y, label)
        elif position == "top-right":
            c.drawRightString(width - margin_x, height - margin_y - font_size * 0.4, label)
        else:
            c.drawCentredString(width / 2, margin_y, label)

        c.save()
        overlay_buf.seek(0)
        overlay_page = PdfReader(overlay_buf).pages[0]
        attached = writer.add_page(page)
        attached.merge_page(overlay_page)

    return _write_pdf(writer, output_path)


def add_watermark(
    input_path: Path,
    output_path: Path,
    *,
    text: str,
    opacity: float = 0.25,
    angle: int = 45,
    font_size: int = 44,
) -> Path:
    clean_text = (text or "").strip()
    if not clean_text:
        raise FileValidationError("Please enter watermark text.")
    if len(clean_text) > 100:
        raise FileValidationError("Watermark text is too long (maximum 100 characters).")

    opacity = max(0.05, min(0.9, float(opacity)))
    font_size = max(12, min(120, int(font_size)))
    angle = int(angle) % 360

    reader = _open_pdf_reader(input_path)
    writer = PdfWriter()

    for page in reader.pages:
        width = float(page.mediabox.width)
        height = float(page.mediabox.height)

        overlay_buf = io.BytesIO()
        c = canvas.Canvas(overlay_buf, pagesize=(width, height))
        c.saveState()
        c.translate(width / 2, height / 2)
        c.rotate(angle)
        c.setFont("Helvetica-Bold", font_size)
        c.setFillColor(Color(0.82, 0.14, 0.14, alpha=opacity))
        c.drawCentredString(0, -font_size / 3, clean_text)
        c.restoreState()
        c.save()

        overlay_buf.seek(0)
        overlay_page = PdfReader(overlay_buf).pages[0]
        attached = writer.add_page(page)
        attached.merge_page(overlay_page)

    return _write_pdf(writer, output_path)
