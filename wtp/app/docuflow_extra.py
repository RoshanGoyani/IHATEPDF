"""DocPress Extra Real Tools (PyMuPDF, python-docx, python-pptx, openpyxl, ReportLab, LibreOffice).

Zero mocks, zero external API calls.
"""
from __future__ import annotations

import html
import io
import json
import subprocess
import tempfile
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path
from typing import Any
from xml.dom import minidom

import pymupdf as fitz
from docx import Document
from openpyxl import Workbook, load_workbook
from openpyxl.chart import BarChart, LineChart, PieChart, Reference
from pptx import Presentation
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import Preformatted, SimpleDocTemplate

from app.converter import ConversionError, find_soffice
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


def _soffice_convert(src: Path, out_dir: Path, target_fmt: str, timeout: int = 60) -> Path:
    soffice = find_soffice()
    if not soffice:
        raise ConversionError("LibreOffice is not available on this server.")
    out_dir.mkdir(parents=True, exist_ok=True)
    profile_dir = Path(tempfile.mkdtemp(prefix="lo_prof_", dir=str(out_dir.parent)))
    try:
        cmd = [
            soffice,
            f"-env:UserInstallation=file:///{profile_dir.as_posix()}",
            "--headless",
            "--norestore",
            "--convert-to",
            target_fmt,
            "--outdir",
            str(out_dir),
            str(src),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        if res.returncode != 0:
            raise ConversionError(f"Conversion failed: {res.stderr.strip() or res.stdout.strip()}")
        ext = target_fmt.split(":")[0].lower()
        produced = list(out_dir.glob(f"*.{ext}"))
        if not produced:
            produced = [p for p in out_dir.iterdir() if p.is_file()]
        if not produced:
            raise ConversionError("LibreOffice did not produce an output file.")
        return produced[0]
    except subprocess.TimeoutExpired as exc:
        raise ConversionError("Conversion timed out.") from exc
    finally:
        import shutil
        shutil.rmtree(profile_dir, ignore_errors=True)


# =============================================================================
# EXTRA PDF TOOLS (11)
# =============================================================================

def add_blank_pages(src: Path, dst: Path, count: int = 1, position: str = "end", after_page: int = 1) -> Path:
    count = max(1, min(50, int(count)))
    doc = _open_pdf(src)
    try:
        ref = doc[0].rect
        if position == "start":
            idx = 0
        elif position == "after":
            idx = max(0, min(doc.page_count, int(after_page)))
        else:
            idx = doc.page_count
        for _ in range(count):
            doc.new_page(pno=idx, width=ref.width, height=ref.height)
            idx += 1
        doc.save(str(dst), garbage=3, deflate=True)
        return dst
    finally:
        doc.close()


def overlay_pdfs(base_src: Path, overlay_src: Path, dst: Path, page_ranges: str = "") -> Path:
    base = _open_pdf(base_src)
    ov = _open_pdf(overlay_src)
    try:
        targets = set(parse_page_ranges(page_ranges, base.page_count)) if page_ranges.strip() else set(range(1, base.page_count + 1))
        for idx in range(base.page_count):
            if (idx + 1) in targets:
                page = base[idx]
                page.show_pdf_page(page.rect, ov, 0, overlay=True)
        base.save(str(dst), garbage=3, deflate=True)
        return dst
    finally:
        base.close()
        ov.close()


def inspect_pdf_colors(src: Path) -> dict[str, Any]:
    doc = _open_pdf(src)
    try:
        spaces: dict[str, int] = {}
        fill_colors: set[str] = set()
        for page in doc:
            for img in page.get_images(full=True):
                cs = str(img[5] or "Unknown")
                spaces[cs] = spaces.get(cs, 0) + 1
            for dr in page.get_drawings():
                for key in ("fill", "color"):
                    col = dr.get(key)
                    if isinstance(col, (list, tuple)) and len(col) == 3:
                        hx = "#{:02x}{:02x}{:02x}".format(
                            max(0, min(255, round(col[0] * 255))),
                            max(0, min(255, round(col[1] * 255))),
                            max(0, min(255, round(col[2] * 255))),
                        )
                        fill_colors.add(hx)
        return {
            "page_count": doc.page_count,
            "image_colorspaces": spaces,
            "unique_vector_colors": len(fill_colors),
            "sample_hex_colors": sorted(fill_colors)[:40],
        }
    finally:
        doc.close()


def set_pdf_bookmarks(src: Path, dst: Path, spec_text: str) -> tuple[Path, int]:
    """Parse lines like `1 | Chapter One | 1` (level | title | page)."""
    doc = _open_pdf(src)
    try:
        toc = []
        for raw in spec_text.replace("\r\n", "\n").splitlines():
            line = raw.strip()
            if not line:
                continue
            parts = [p.strip() for p in line.split("|")]
            if len(parts) == 3:
                lvl = max(1, min(6, int(parts[0]) if parts[0].isdigit() else 1))
                title = parts[1][:160]
                page = max(1, min(doc.page_count, int(parts[2]) if parts[2].isdigit() else 1))
                toc.append([lvl, title, page])
            elif len(parts) == 2:
                title = parts[0][:160]
                page = max(1, min(doc.page_count, int(parts[1]) if parts[1].isdigit() else 1))
                toc.append([1, title, page])
        doc.set_toc(toc)
        doc.save(str(dst), garbage=3, deflate=True)
        return dst, len(toc)
    finally:
        doc.close()


def pdf_repair_diagnostics(src: Path) -> dict[str, Any]:
    doc = fitz.open(str(src))
    try:
        if doc.needs_pass:
            return {"status": "encrypted", "needs_password": True, "page_count": 0}
        issues = []
        total_images = 0
        empty_pages = 0
        for idx, page in enumerate(doc):
            imgs = page.get_images()
            total_images += len(imgs)
            if not page.get_text("text").strip() and not imgs:
                empty_pages += 1
        if doc.is_repaired:
            issues.append("PDF required automatic xref/structure repair on open.")
        if empty_pages:
            issues.append(f"{empty_pages} page(s) contain no text or images.")
        if not (doc.metadata or {}).get("title"):
            issues.append("Missing document title metadata.")
        return {
            "status": "healthy" if not issues else "warnings",
            "page_count": doc.page_count,
            "file_size_bytes": src.stat().st_size,
            "is_repaired_on_open": bool(doc.is_repaired),
            "is_encrypted": bool(doc.is_encrypted),
            "xref_length": doc.xref_length(),
            "attachments": doc.embfile_count(),
            "bookmarks": len(doc.get_toc()),
            "total_images": total_images,
            "empty_pages": empty_pages,
            "metadata": doc.metadata or {},
            "issues": issues,
        }
    finally:
        doc.close()


def pdf_accessibility_check(src: Path) -> dict[str, Any]:
    doc = _open_pdf(src)
    try:
        meta = doc.metadata or {}
        has_title = bool((meta.get("title") or "").strip())
        cat_xref = doc.pdf_catalog()
        lang_key = doc.xref_get_key(cat_xref, "Lang")
        has_lang = lang_key[0] == "string" and bool(lang_key[1].strip())
        struct_key = doc.xref_get_key(cat_xref, "StructTreeRoot")
        is_tagged = struct_key[0] not in ("null", "undefined")
        has_bookmarks = len(doc.get_toc()) > 0
        pages_with_text = sum(1 for p in doc if p.get_text("text").strip())
        images_total = sum(len(p.get_images()) for p in doc)

        checks = [
            {"check": "Document title set", "pass": has_title, "detail": meta.get("title") or "Missing"},
            {"check": "Document language (/Lang)", "pass": has_lang, "detail": lang_key[1] if has_lang else "Missing"},
            {"check": "Tagged PDF (/StructTreeRoot)", "pass": is_tagged, "detail": "Tagged" if is_tagged else "Not tagged"},
            {"check": "Searchable / extractable text", "pass": pages_with_text == doc.page_count, "detail": f"{pages_with_text}/{doc.page_count} pages have text"},
            {"check": "Bookmarks / outline", "pass": has_bookmarks or doc.page_count <= 2, "detail": f"{len(doc.get_toc())} bookmark(s)"},
        ]
        score = round((sum(1 for c in checks if c["pass"]) / len(checks)) * 100)
        return {
            "score": score,
            "page_count": doc.page_count,
            "images_total": images_total,
            "checks": checks,
        }
    finally:
        doc.close()


def pdf_to_xml(src: Path, dst: Path) -> Path:
    doc = _open_pdf(src)
    try:
        root = ET.Element("document", {"pages": str(doc.page_count)})
        meta_el = ET.SubElement(root, "metadata")
        for k, v in (doc.metadata or {}).items():
            if v:
                item = ET.SubElement(meta_el, k)
                item.text = str(v)
        toc = doc.get_toc()
        if toc:
            toc_el = ET.SubElement(root, "bookmarks")
            for lvl, title, page in toc:
                ET.SubElement(toc_el, "bookmark", {"level": str(lvl), "page": str(page)}).text = title
        pages_el = ET.SubElement(root, "pages")
        for idx, page in enumerate(doc, 1):
            p_el = ET.SubElement(pages_el, "page", {"number": str(idx), "width": str(round(page.rect.width, 1)), "height": str(round(page.rect.height, 1))})
            p_el.text = page.get_text("text")
        xml_bytes = ET.tostring(root, encoding="utf-8", xml_declaration=True)
        dst.write_bytes(xml_bytes)
        return dst
    finally:
        doc.close()


def xml_to_pdf(raw_xml: str, dst: Path) -> Path:
    try:
        ET.fromstring(raw_xml)
        pretty = minidom.parseString(raw_xml.encode("utf-8")).toprettyxml(indent="  ")
    except Exception as exc:
        raise ValueError(f"Invalid XML: {exc}") from exc
    doc = SimpleDocTemplate(str(dst), pagesize=A4, leftMargin=14 * mm, rightMargin=14 * mm, topMargin=14 * mm, bottomMargin=14 * mm)
    mono = ParagraphStyle("Mono", fontName="Courier", fontSize=7.5, leading=10)
    lines = pretty.splitlines()
    story = [Preformatted("\n".join(lines[i : i + 65]), mono) for i in range(0, len(lines), 65)]
    doc.build(story or [Preformatted("<empty/>", mono)])
    return dst


def set_pdf_permissions(
    src: Path,
    dst: Path,
    user_password: str,
    owner_password: str,
    allow_print: bool = True,
    allow_copy: bool = False,
    allow_modify: bool = False,
    allow_annotate: bool = False,
) -> Path:
    if not owner_password.strip():
        raise ValueError("An owner password is required to enforce PDF permissions.")
    perms = 0
    if allow_print:
        perms |= fitz.PDF_PERM_PRINT | fitz.PDF_PERM_PRINT_HQ
    if allow_copy:
        perms |= fitz.PDF_PERM_COPY
    if allow_modify:
        perms |= fitz.PDF_PERM_MODIFY
    if allow_annotate:
        perms |= fitz.PDF_PERM_ANNOTATE
    doc = _open_pdf(src)
    try:
        doc.save(
            str(dst),
            encryption=fitz.PDF_ENCRYPT_AES_256,
            user_pw=user_password,
            owner_pw=owner_password,
            permissions=perms,
            deflate=True,
        )
        return dst
    finally:
        doc.close()


def rtf_to_pdf(src: Path, out_dir: Path, timeout: int = 60) -> Path:
    return _soffice_convert(src, out_dir / "lo_out", "pdf", timeout=timeout)


def pdf_to_rtf(src: Path, out_dir: Path, timeout: int = 60) -> Path:
    return _soffice_convert(src, out_dir / "lo_out", "rtf", timeout=timeout)


# =============================================================================
# EXTRA WORD TOOLS (4)
# =============================================================================

def split_word_doc(src: Path, zip_dst: Path, paragraphs_per_file: int = 10) -> tuple[Path, int]:
    per = max(1, min(500, int(paragraphs_per_file)))
    doc = Document(str(src))
    paras = [p.text for p in doc.paragraphs if p.text.strip()]
    if not paras:
        raise ValueError("This Word document has no text paragraphs to split.")
    chunks = [paras[i : i + per] for i in range(0, len(paras), per)]
    with zipfile.ZipFile(zip_dst, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for idx, chunk in enumerate(chunks, 1):
            sub = Document()
            for text in chunk:
                sub.add_paragraph(text)
            buf = io.BytesIO()
            sub.save(buf)
            zf.writestr(f"part_{idx:03d}.docx", buf.getvalue())
    return zip_dst, len(chunks)


def fill_word_template(src: Path, dst: Path, values_json: str) -> tuple[Path, int]:
    try:
        mapping = json.loads(values_json)
        if not isinstance(mapping, dict):
            raise ValueError("Template values must be a JSON object.")
    except Exception as exc:
        raise ValueError(f"Invalid JSON values: {exc}") from exc

    doc = Document(str(src))
    replaced = 0

    def apply_para(p):
        nonlocal replaced
        full = p.text
        updated = full
        for k, v in mapping.items():
            token = f"{{{{{k}}}}}"
            if token in updated:
                replaced += updated.count(token)
                updated = updated.replace(token, str(v))
        if updated != full:
            if p.runs:
                p.runs[0].text = updated
                for r in p.runs[1:]:
                    r.text = ""
            else:
                p.text = updated

    for p in doc.paragraphs:
        apply_para(p)
    for t in doc.tables:
        for r in t.rows:
            for c in r.cells:
                for p in c.paragraphs:
                    apply_para(p)
    for sec in doc.sections:
        for p in sec.header.paragraphs:
            apply_para(p)
        for p in sec.footer.paragraphs:
            apply_para(p)
    doc.save(str(dst))
    return dst, replaced


def doc_to_docx(src: Path, out_dir: Path, timeout: int = 60) -> Path:
    return _soffice_convert(src, out_dir / "lo_out", "docx", timeout=timeout)


def docx_to_doc(src: Path, out_dir: Path, timeout: int = 60) -> Path:
    return _soffice_convert(src, out_dir / "lo_out", "doc", timeout=timeout)


# =============================================================================
# EXTRA EXCEL (.xlsx) TOOLS (5)
# =============================================================================

def xl_formula_viewer(src: Path) -> dict[str, Any]:
    wb = load_workbook(str(src), data_only=False)
    formulas = []
    for name in wb.sheetnames:
        ws = wb[name]
        for row in ws.iter_rows():
            for cell in row:
                if isinstance(cell.value, str) and cell.value.startswith("="):
                    formulas.append({"sheet": name, "cell": cell.coordinate, "formula": cell.value})
    return {"sheets": wb.sheetnames, "formula_count": len(formulas), "formulas": formulas[:500]}


def xl_to_html(src: Path, dst: Path, title: str = "Workbook") -> Path:
    wb = load_workbook(str(src), data_only=True)
    parts = [
        "<!doctype html>",
        '<html lang="en"><head><meta charset="utf-8">',
        f"<title>{html.escape(title)}</title>",
        "<style>body{font-family:system-ui,sans-serif;margin:2rem;color:#171614;background:#fcfaf5}"
        "h2{margin:2rem 0 .6rem;border-bottom:2px solid #167c46;padding-bottom:.25rem}"
        "table{border-collapse:collapse;width:100%;margin-bottom:1.5rem;font-size:.86rem}"
        "th,td{border:1px solid #c8bfb0;padding:5px 8px;text-align:left}"
        "th{background:#e2f3ea;font-weight:700}</style></head><body>",
    ]
    for name in wb.sheetnames:
        ws = wb[name]
        parts.append(f"<h2>{html.escape(name)}</h2><table>")
        for ri, row in enumerate(ws.iter_rows(values_only=True)):
            if ri > 500:
                break
            tag = "th" if ri == 0 else "td"
            parts.append("<tr>" + "".join(f"<{tag}>{html.escape('' if v is None else str(v))}</{tag}>" for v in row) + "</tr>")
        parts.append("</table>")
    parts.append("</body></html>")
    dst.write_text("\n".join(parts), encoding="utf-8")
    return dst


def xl_merge_worksheets(src: Path, dst: Path, add_sheet_col: bool = True) -> Path:
    wb = load_workbook(str(src), data_only=True)
    out_wb = Workbook()
    out_ws = out_wb.active
    out_ws.title = "Merged"
    header_written = False
    for name in wb.sheetnames:
        ws = wb[name]
        rows = list(ws.iter_rows(values_only=True))
        if not rows:
            continue
        start = 0
        if not header_written:
            hdr = list(rows[0]) + (["Source Sheet"] if add_sheet_col else [])
            out_ws.append(hdr)
            header_written = True
            start = 1
        elif rows[0] and len(rows[0]) > 0:
            start = 1
        for r in rows[start:]:
            if any(v is not None and str(v).strip() != "" for v in r):
                out_ws.append(list(r) + ([name] if add_sheet_col else []))
    out_wb.save(str(dst))
    return dst


def xl_split_worksheets(src: Path, zip_dst: Path) -> tuple[Path, int]:
    wb = load_workbook(str(src), data_only=True)
    with zipfile.ZipFile(zip_dst, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for idx, name in enumerate(wb.sheetnames, 1):
            ws = wb[name]
            sub = Workbook()
            sws = sub.active
            sws.title = name[:31]
            for r in ws.iter_rows(values_only=True):
                sws.append(list(r))
            buf = io.BytesIO()
            sub.save(buf)
            safe = "".join(ch if ch.isalnum() or ch in "._-" else "_" for ch in name).strip("_") or f"sheet_{idx}"
            zf.writestr(f"{safe}.xlsx", buf.getvalue())
    return zip_dst, len(wb.sheetnames)


def xl_add_chart(src: Path, dst: Path, chart_type: str = "bar", label_col: int = 1, value_col: int = 2) -> Path:
    wb = load_workbook(str(src))
    ws = wb.active
    max_r = ws.max_row
    max_c = ws.max_column
    if max_r < 2 or max_c < 2:
        raise ValueError("Sheet needs at least 2 rows and 2 columns to build a chart.")
    lc = max(1, min(max_c, int(label_col)))
    vc = max(1, min(max_c, int(value_col)))

    ct = chart_type.lower()
    chart = PieChart() if ct == "pie" else LineChart() if ct == "line" else BarChart()
    chart.title = f"{ws.cell(1, vc).value or 'Values'} by {ws.cell(1, lc).value or 'Category'}"
    data = Reference(ws, min_col=vc, min_row=1, max_row=max_r)
    cats = Reference(ws, min_col=lc, min_row=2, max_row=max_r)
    chart.add_data(data, titles_from_data=True)
    chart.set_categories(cats)
    chart.width = 18
    chart.height = 10
    ws.add_chart(chart, f"A{max_r + 2}")
    wb.save(str(dst))
    return dst


# =============================================================================
# EXTRA POWERPOINT TOOLS (3)
# =============================================================================

def ppt_to_pptx(src: Path, out_dir: Path, timeout: int = 60) -> Path:
    return _soffice_convert(src, out_dir / "lo_out", "pptx", timeout=timeout)


def ppt_split_deck(src: Path, zip_dst: Path) -> tuple[Path, int]:
    prs = Presentation(str(src))
    total = len(prs.slides)
    if total < 2:
        raise ValueError("Presentation must have at least 2 slides to split.")
    with zipfile.ZipFile(zip_dst, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for keep_idx in range(total):
            sub = Presentation(str(src))
            sld_id_lst = sub.slides._sldIdLst
            elems = list(sld_id_lst)
            for i in range(len(elems) - 1, -1, -1):
                if i != keep_idx:
                    el = elems[i]
                    r_id = el.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")
                    if r_id and r_id in sub.part.rels:
                        sub.part.drop_rel(r_id)
                    sld_id_lst.remove(el)
            buf = io.BytesIO()
            sub.save(buf)
            zf.writestr(f"slide_{keep_idx + 1:03d}.pptx", buf.getvalue())
    return zip_dst, total


def ppt_reorder_slides(src: Path, dst: Path, order_spec: str) -> Path:
    prs = Presentation(str(src))
    total = len(prs.slides)
    nums = [int(x) for x in order_spec.replace(";", ",").split(",") if x.strip().isdigit()]
    if not nums:
        raise ValueError("Provide a comma-separated slide order, e.g. 3,1,2.")
    if any(n < 1 or n > total for n in nums):
        raise ValueError(f"Slide numbers must be between 1 and {total}.")
    sld_id_lst = prs.slides._sldIdLst
    orig = list(sld_id_lst)
    for el in list(sld_id_lst):
        sld_id_lst.remove(el)
    for n in nums:
        sld_id_lst.append(orig[n - 1])
    prs.save(str(dst))
    return dst
