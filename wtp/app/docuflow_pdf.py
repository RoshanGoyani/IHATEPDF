"""DocPress Advanced PDF & Conversion Tools (PyMuPDF + ReportLab).

All handlers run strictly on validated local temp files and return output paths
or structured JSON dictionaries. No external network calls, no mocks.
"""
from __future__ import annotations

import csv
import html
import io
import json
import zipfile
from pathlib import Path
from typing import Any

import pymupdf as fitz  # PyMuPDF
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, LETTER, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    Preformatted,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
    Paragraph,
)

from app.pdf_tools import parse_page_ranges


def _open_pdf(path: Path) -> fitz.Document:
    doc = fitz.open(str(path))
    if doc.needs_pass:
        doc.close()
        raise ValueError("This PDF is password-protected. Please unlock it first.")
    if doc.page_count == 0:
        doc.close()
        raise ValueError("This PDF has no pages.")
    return doc


def _safe_entry_name(raw: str, used: set[str], fallback: str = "file") -> str:
    clean = Path(raw.replace("\\", "/")).name.strip() or fallback
    clean = "".join(ch if ch.isalnum() or ch in "._- " else "_" for ch in clean).strip(" .") or fallback
    candidate = clean
    stem = Path(clean).stem
    ext = Path(clean).suffix
    n = 2
    while candidate.lower() in used:
        candidate = f"{stem}_{n}{ext}"
        n += 1
    used.add(candidate.lower())
    return candidate


def duplicate_pdf_pages(src: Path, dst: Path, page_ranges: str, copies: int = 2) -> Path:
    copies = max(2, min(10, int(copies)))
    doc = _open_pdf(src)
    try:
        targets = set(parse_page_ranges(page_ranges, doc.page_count)) if page_ranges.strip() else set(range(1, doc.page_count + 1))
        out = fitz.open()
        for pno in range(doc.page_count):
            repeat = copies if (pno + 1) in targets else 1
            for _ in range(repeat):
                out.insert_pdf(doc, from_page=pno, to_page=pno)
        out.save(str(dst), garbage=3, deflate=True)
        out.close()
        return dst
    finally:
        doc.close()


def remove_pdf_metadata(src: Path, dst: Path) -> Path:
    doc = _open_pdf(src)
    try:
        doc.set_metadata({})
        try:
            doc.del_xml_metadata()
        except Exception:
            pass
        doc.save(str(dst), garbage=4, deflate=True, clean=True)
        return dst
    finally:
        doc.close()


def remove_pdf_annotations(src: Path, dst: Path) -> tuple[Path, int]:
    doc = _open_pdf(src)
    removed = 0
    try:
        for page in doc:
            annot = page.first_annot
            while annot is not None:
                nxt = annot.next
                page.delete_annot(annot)
                removed += 1
                annot = nxt
        doc.save(str(dst), garbage=3, deflate=True)
        return dst, removed
    finally:
        doc.close()


def remove_pdf_attachments(src: Path, dst: Path) -> tuple[Path, int]:
    doc = _open_pdf(src)
    try:
        names = list(doc.embfile_names())
        for name in names:
            doc.embfile_del(name)
        doc.save(str(dst), garbage=4, deflate=True)
        return dst, len(names)
    finally:
        doc.close()


def extract_pdf_attachments(src: Path, zip_dst: Path) -> tuple[Path, int]:
    doc = _open_pdf(src)
    try:
        names = list(doc.embfile_names())
        if not names:
            raise ValueError("This PDF does not contain any embedded file attachments.")
        used: set[str] = set()
        with zipfile.ZipFile(zip_dst, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for name in names:
                info = doc.embfile_info(name)
                fname = info.get("filename") or name
                data = doc.embfile_get(name)
                zf.writestr(_safe_entry_name(fname, used, "attachment.bin"), data)
        return zip_dst, len(names)
    finally:
        doc.close()


def get_pdf_page_info(src: Path) -> dict[str, Any]:
    doc = _open_pdf(src)
    try:
        pages = []
        for idx, page in enumerate(doc):
            r = page.rect
            w_mm = round(r.width * 25.4 / 72, 1)
            h_mm = round(r.height * 25.4 / 72, 1)
            pages.append({
                "page": idx + 1,
                "width_pt": round(r.width, 1),
                "height_pt": round(r.height, 1),
                "width_mm": w_mm,
                "height_mm": h_mm,
                "orientation": "landscape" if r.width > r.height else "portrait" if r.height > r.width else "square",
                "rotation": page.rotation,
                "images": len(page.get_images()),
                "annotations": sum(1 for _ in (page.annots() or [])),
                "links": len(page.get_links()),
            })
        return {
            "page_count": doc.page_count,
            "is_encrypted": doc.is_encrypted,
            "attachments": doc.embfile_count(),
            "bookmarks": len(doc.get_toc()),
            "metadata": doc.metadata or {},
            "pages": pages,
        }
    finally:
        doc.close()


def inspect_pdf_fonts(src: Path) -> dict[str, Any]:
    doc = _open_pdf(src)
    try:
        fonts_map: dict[tuple[str, str, str], dict[str, Any]] = {}
        for idx, page in enumerate(doc):
            for f in page.get_fonts(full=True):
                # (xref, ext, type, basefont, name, encoding, ...)
                xref, ext, ftype, basefont, name, encoding = f[:6]
                key = (str(basefont), str(ftype), str(encoding))
                entry = fonts_map.setdefault(key, {
                    "basefont": str(basefont),
                    "type": str(ftype),
                    "encoding": str(encoding),
                    "extension": str(ext),
                    "embedded": str(ext) not in ("", "n/a"),
                    "pages": [],
                })
                if (idx + 1) not in entry["pages"]:
                    entry["pages"].append(idx + 1)
        fonts = sorted(fonts_map.values(), key=lambda x: x["basefont"].lower())
        return {
            "page_count": doc.page_count,
            "unique_fonts": len(fonts),
            "fonts": fonts,
        }
    finally:
        doc.close()


def extract_pdf_bookmarks(src: Path, dst: Path, fmt: str = "md") -> tuple[Path, int]:
    doc = _open_pdf(src)
    try:
        toc = doc.get_toc()
        if fmt == "json":
            data = [{"level": lvl, "title": title, "page": page} for lvl, title, page in toc]
            dst.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
        elif fmt == "txt":
            lines = [f"{'  ' * max(0, lvl - 1)}{title} (p. {page})" for lvl, title, page in toc]
            dst.write_text("\n".join(lines) if lines else "No bookmarks found in this PDF.", encoding="utf-8")
        else:
            lines = [f"{'  ' * max(0, lvl - 1)}- {title} (page {page})" for lvl, title, page in toc]
            dst.write_text("\n".join(lines) if lines else "_No bookmarks found in this PDF._", encoding="utf-8")
        return dst, len(toc)
    finally:
        doc.close()


def extract_pdf_links(src: Path, dst: Path) -> tuple[Path, int]:
    doc = _open_pdf(src)
    try:
        links = []
        for idx, page in enumerate(doc):
            for lk in page.get_links():
                uri = lk.get("uri")
                dest_page = lk.get("page")
                if uri:
                    links.append({"page": idx + 1, "type": "external", "target": uri})
                elif isinstance(dest_page, int) and dest_page >= 0:
                    links.append({"page": idx + 1, "type": "internal", "target": f"page {dest_page + 1}"})
        dst.write_text(json.dumps({"count": len(links), "links": links}, indent=2, ensure_ascii=False), encoding="utf-8")
        return dst, len(links)
    finally:
        doc.close()


def extract_pdf_form_fields(src: Path, dst: Path) -> tuple[Path, int]:
    doc = _open_pdf(src)
    try:
        fields = []
        for idx, page in enumerate(doc):
            for w in page.widgets() or []:
                fields.append({
                    "page": idx + 1,
                    "name": w.field_name or "",
                    "type": w.field_type_string or "",
                    "value": w.field_value if w.field_value is not None else "",
                    "label": w.field_label or "",
                    "readonly": bool(w.field_flags & 1),
                })
        dst.write_text(json.dumps({"count": len(fields), "fields": fields}, indent=2, ensure_ascii=False), encoding="utf-8")
        return dst, len(fields)
    finally:
        doc.close()


def pdf_to_csv(src: Path, out_dir: Path) -> tuple[Path, int]:
    """Extract tables via PyMuPDF find_tables(); fall back to line-split text rows if no tables."""
    doc = _open_pdf(src)
    try:
        tables: list[tuple[int, list[list[str]]]] = []
        for idx, page in enumerate(doc):
            try:
                found = page.find_tables()
                for tb in found.tables:
                    rows = tb.extract() or []
                    if rows:
                        tables.append((idx + 1, [["" if c is None else str(c).strip() for c in r] for r in rows]))
            except Exception:
                continue

        if not tables:
            # Fallback: export page text as simple single-column CSV rows
            csv_path = out_dir / "extracted.csv"
            with csv_path.open("w", newline="", encoding="utf-8-sig") as fh:
                writer = csv.writer(fh)
                writer.writerow(["page", "text"])
                count = 0
                for idx, page in enumerate(doc):
                    for line in page.get_text("text").splitlines():
                        s = line.strip()
                        if s:
                            writer.writerow([idx + 1, s])
                            count += 1
            return csv_path, count

        if len(tables) == 1:
            csv_path = out_dir / "table_1.csv"
            with csv_path.open("w", newline="", encoding="utf-8-sig") as fh:
                writer = csv.writer(fh)
                for row in tables[0][1]:
                    writer.writerow(row)
            return csv_path, len(tables)

        zip_path = out_dir / "pdf_tables.zip"
        with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for ti, (pno, rows) in enumerate(tables, 1):
                buf = io.StringIO()
                writer = csv.writer(buf)
                for r in rows:
                    writer.writerow(r)
                zf.writestr(f"page_{pno}_table_{ti}.csv", buf.getvalue().encode("utf-8-sig"))
        return zip_path, len(tables)
    finally:
        doc.close()


def pdf_to_json(src: Path, dst: Path) -> Path:
    doc = _open_pdf(src)
    try:
        pages = []
        for idx, page in enumerate(doc):
            pages.append({
                "page": idx + 1,
                "width": round(page.rect.width, 1),
                "height": round(page.rect.height, 1),
                "text": page.get_text("text"),
                "links": [lk.get("uri") for lk in page.get_links() if lk.get("uri")],
            })
        payload = {
            "page_count": doc.page_count,
            "metadata": doc.metadata or {},
            "bookmarks": [{"level": l, "title": t, "page": p} for l, t, p in doc.get_toc()],
            "pages": pages,
        }
        dst.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
        return dst
    finally:
        doc.close()


def pdf_to_svg_zip(src: Path, zip_dst: Path) -> tuple[Path, int]:
    doc = _open_pdf(src)
    try:
        with zipfile.ZipFile(zip_dst, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for idx, page in enumerate(doc):
                svg = page.get_svg_image(matrix=fitz.Identity)
                zf.writestr(f"page_{idx + 1:03d}.svg", svg.encode("utf-8"))
        return zip_dst, doc.page_count
    finally:
        doc.close()


def pdf_to_html(src: Path, dst: Path, title: str = "Document") -> Path:
    """Export safe escaped HTML representation of each PDF page (no embedded active JS)."""
    doc = _open_pdf(src)
    try:
        parts = [
            "<!doctype html>",
            '<html lang="en"><head><meta charset="utf-8">',
            f"<title>{html.escape(title)}</title>",
            "<style>body{font-family:system-ui,sans-serif;max-width:860px;margin:2rem auto;padding:0 1rem;line-height:1.55;color:#171614;background:#fcfaf5}"
            "section{border:1px solid #c8bfb0;background:#fff;padding:1.5rem;margin-bottom:1.5rem}"
            "h2{margin:0 0 .75rem;font-size:.85rem;text-transform:uppercase;letter-spacing:.08em;color:#68635b;border-bottom:1px solid #ebe4d7;padding-bottom:.4rem}"
            "p{margin:0 0 .6rem;white-space:pre-wrap}</style></head><body>",
        ]
        for idx, page in enumerate(doc):
            parts.append(f"<section><h2>Page {idx + 1}</h2>")
            text = page.get_text("text").strip()
            for para in text.split("\n\n"):
                cleaned = para.strip()
                if cleaned:
                    parts.append(f"<p>{html.escape(cleaned)}</p>")
            parts.append("</section>")
        parts.append("</body></html>")
        dst.write_text("\n".join(parts), encoding="utf-8")
        return dst
    finally:
        doc.close()


def txt_to_pdf(text: str, dst: Path, page_size: str = "a4", font_size: int = 10) -> Path:
    size = LETTER if page_size.lower() == "letter" else A4
    font_size = max(7, min(18, int(font_size)))
    doc = SimpleDocTemplate(
        str(dst),
        pagesize=size,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=18 * mm,
        bottomMargin=18 * mm,
    )
    styles = getSampleStyleSheet()
    body = ParagraphStyle(
        "Body",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=font_size,
        leading=font_size * 1.4,
    )
    story = []
    for block in text.replace("\r\n", "\n").split("\n\n"):
        lines = block.split("\n")
        safe = "<br/>".join(html.escape(ln) for ln in lines)
        if safe.strip():
            story.append(Paragraph(safe, body))
            story.append(Spacer(1, 6))
    if not story:
        story.append(Paragraph(" ", body))
    doc.build(story)
    return dst


def csv_to_pdf(src: Path, dst: Path, orientation: str = "landscape") -> Path:
    raw = src.read_text(encoding="utf-8-sig", errors="replace")
    sample = raw[:4096]
    try:
        dialect = csv.Sniffer().sniff(sample, delimiters=",;\t|")
        delim = dialect.delimiter
    except Exception:
        delim = ","
    reader = csv.reader(io.StringIO(raw), delimiter=delim)
    rows = [r for r in reader if any(c.strip() for c in r)]
    if not rows:
        raise ValueError("The CSV file has no data rows.")
    rows = rows[:500]  # Safety limit for PDF table layout
    max_cols = min(14, max(len(r) for r in rows))
    norm = [[html.escape(str(r[c])[:80]) if c < len(r) else "" for c in range(max_cols)] for r in rows]

    ps = landscape(A4) if orientation.lower() == "landscape" else A4
    doc = SimpleDocTemplate(
        str(dst),
        pagesize=ps,
        leftMargin=10 * mm,
        rightMargin=10 * mm,
        topMargin=12 * mm,
        bottomMargin=12 * mm,
    )
    avail_w = ps[0] - 20 * mm
    col_w = avail_w / max(1, max_cols)
    cell_style = ParagraphStyle("Cell", fontName="Helvetica", fontSize=7, leading=9)
    hdr_style = ParagraphStyle("Hdr", fontName="Helvetica-Bold", fontSize=7.5, leading=9.5, textColor=colors.white)
    table_data = [
        [Paragraph(c, hdr_style if ri == 0 else cell_style) for c in row]
        for ri, row in enumerate(norm)
    ]
    tbl = Table(table_data, colWidths=[col_w] * max_cols, repeatRows=1)
    tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#171614")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f4efe6")]),
        ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#c8bfb0")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
    ]))
    doc.build([tbl])
    return dst


def json_to_pdf(raw_text: str, dst: Path) -> Path:
    try:
        parsed = json.loads(raw_text)
        pretty = json.dumps(parsed, indent=2, ensure_ascii=False)
    except Exception:
        raise ValueError("Invalid JSON input. Please check syntax and try again.")
    doc = SimpleDocTemplate(
        str(dst),
        pagesize=A4,
        leftMargin=14 * mm,
        rightMargin=14 * mm,
        topMargin=14 * mm,
        bottomMargin=14 * mm,
    )
    mono = ParagraphStyle("Mono", fontName="Courier", fontSize=8, leading=10.5)
    # Chunk long JSON into sections so ReportLab paginates smoothly
    lines = pretty.splitlines()
    story = []
    for i in range(0, len(lines), 60):
        story.append(Preformatted("\n".join(lines[i : i + 60]), mono))
    if not story:
        story.append(Preformatted("{}", mono))
    doc.build(story)
    return dst
