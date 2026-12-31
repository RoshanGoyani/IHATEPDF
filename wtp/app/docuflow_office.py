"""DocPress Word & PowerPoint Studio (python-docx + python-pptx + Pillow + PyMuPDF + LibreOffice).

Real document processing — zero mocks, zero external API calls.
"""
from __future__ import annotations

import difflib
import html
import io
import json
import re
import zipfile
from copy import deepcopy
from pathlib import Path
from typing import Any

import pymupdf as fitz
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt
from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt as PptPt

from app.converter import convert_to_pdf
from app.pdf_tools import parse_page_ranges


# =============================================================================
# WORD (.docx) TOOLS
# =============================================================================

def merge_word_docs(paths: list[Path], dst: Path) -> Path:
    if len(paths) < 2:
        raise ValueError("Please upload at least 2 .docx files to merge.")
    base = Document(str(paths[0]))
    for extra_path in paths[1:]:
        base.add_page_break()
        sub = Document(str(extra_path))
        for element in sub.element.body:
            if element.tag.endswith("sectPr"):
                continue
            base.element.body.append(deepcopy(element))
    base.save(str(dst))
    return dst


def word_to_txt(src: Path, dst: Path) -> Path:
    doc = Document(str(src))
    lines = [p.text for p in doc.paragraphs]
    for tbl in doc.tables:
        lines.append("")
        for row in tbl.rows:
            lines.append(" | ".join(cell.text.replace("\n", " ").strip() for cell in row.cells))
    dst.write_text("\n".join(lines).strip() + "\n", encoding="utf-8")
    return dst


def word_to_markdown(src: Path, dst: Path) -> Path:
    doc = Document(str(src))
    out: list[str] = []
    for p in doc.paragraphs:
        t = p.text.strip()
        if not t:
            out.append("")
            continue
        style = (p.style.name or "").lower() if p.style else ""
        if style.startswith("heading"):
            m = re.search(r"(\d+)", style)
            lvl = min(6, max(1, int(m.group(1)))) if m else 2
            out.append(f"{'#' * lvl} {t}")
        elif "list bullet" in style:
            out.append(f"- {t}")
        elif "list number" in style:
            out.append(f"1. {t}")
        else:
            out.append(t)
    for tbl in doc.tables:
        out.append("")
        rows = [[c.text.replace("\n", " ").strip() for c in r.cells] for r in tbl.rows]
        if rows:
            out.append("| " + " | ".join(rows[0]) + " |")
            out.append("| " + " | ".join(["---"] * len(rows[0])) + " |")
            for r in rows[1:]:
                out.append("| " + " | ".join(r) + " |")
    dst.write_text("\n".join(out).strip() + "\n", encoding="utf-8")
    return dst


def word_to_html(src: Path, dst: Path, title: str = "Document") -> Path:
    doc = Document(str(src))
    parts = [
        "<!doctype html>",
        '<html lang="en"><head><meta charset="utf-8">',
        f"<title>{html.escape(title)}</title>",
        "<style>body{font-family:system-ui,sans-serif;max-width:820px;margin:2rem auto;padding:0 1rem;line-height:1.6;color:#171614}"
        "table{border-collapse:collapse;width:100%;margin:1rem 0}th,td{border:1px solid #c8bfb0;padding:6px 10px;text-align:left}"
        "h1,h2,h3{margin-top:1.4rem}</style></head><body>",
    ]
    for p in doc.paragraphs:
        t = p.text.strip()
        if not t:
            continue
        style = (p.style.name or "").lower() if p.style else ""
        if style.startswith("heading"):
            m = re.search(r"(\d+)", style)
            lvl = min(6, max(1, int(m.group(1)))) if m else 2
            parts.append(f"<h{lvl}>{html.escape(t)}</h{lvl}>")
        else:
            parts.append(f"<p>{html.escape(t)}</p>")
    for tbl in doc.tables:
        parts.append("<table>")
        for ri, r in enumerate(tbl.rows):
            tag = "th" if ri == 0 else "td"
            parts.append("<tr>" + "".join(f"<{tag}>{html.escape(c.text.strip())}</{tag}>" for c in r.cells) + "</tr>")
        parts.append("</table>")
    parts.append("</body></html>")
    dst.write_text("\n".join(parts), encoding="utf-8")
    return dst


def _extract_zip_media(src: Path, zip_dst: Path, prefix: str) -> tuple[Path, int]:
    count = 0
    with zipfile.ZipFile(src, "r") as zin, zipfile.ZipFile(zip_dst, "w", compression=zipfile.ZIP_DEFLATED) as zout:
        for info in zin.infolist():
            if info.filename.startswith(prefix) and not info.is_dir():
                name = Path(info.filename).name
                if name:
                    zout.writestr(name, zin.read(info.filename))
                    count += 1
    if count == 0:
        zip_dst.unlink(missing_ok=True)
        raise ValueError("No embedded images found in this document.")
    return zip_dst, count


def word_extract_images(src: Path, zip_dst: Path) -> tuple[Path, int]:
    return _extract_zip_media(src, zip_dst, "word/media/")


def compare_word_docs(path_a: Path, path_b: Path, dst: Path, name_a: str = "original.docx", name_b: str = "updated.docx") -> tuple[Path, dict[str, int]]:
    def lines_of(p: Path) -> list[str]:
        d = Document(str(p))
        return [para.text for para in d.paragraphs]

    la = lines_of(path_a)
    lb = lines_of(path_b)
    diff = list(difflib.unified_diff(la, lb, fromfile=name_a, tofile=name_b, lineterm=""))
    added = sum(1 for l in diff if l.startswith("+") and not l.startswith("+++"))
    removed = sum(1 for l in diff if l.startswith("-") and not l.startswith("---"))
    dst.write_text("\n".join(diff) if diff else "No text differences found between the two documents.", encoding="utf-8")
    return dst, {"added_lines": added, "removed_lines": removed}


def word_strip_formatting(src: Path, dst: Path) -> Path:
    doc = Document(str(src))
    out = Document()
    for p in doc.paragraphs:
        if p.text.strip():
            out.add_paragraph(p.text)
    for tbl in doc.tables:
        new_t = out.add_table(rows=len(tbl.rows), cols=len(tbl.columns))
        for ri, row in enumerate(tbl.rows):
            for ci, cell in enumerate(row.cells):
                new_t.cell(ri, ci).text = cell.text
    out.save(str(dst))
    return dst


def word_add_watermark(src: Path, dst: Path, text: str = "CONFIDENTIAL") -> Path:
    doc = Document(str(src))
    label = (text.strip() or "CONFIDENTIAL")[:80]
    for section in doc.sections:
        header = section.header
        p = header.paragraphs[0] if header.paragraphs else header.add_paragraph()
        run = p.add_run(f"   [{label}]")
        run.font.size = Pt(11)
        run.font.bold = True
    doc.save(str(dst))
    return dst


def _append_xml_field(paragraph, field_name: str) -> None:
    run = paragraph.add_run()
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = f" {field_name} "
    fld_sep = OxmlElement("w:fldChar")
    fld_sep.set(qn("w:fldCharType"), "separate")
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_sep)
    run._r.append(fld_end)


def word_add_page_numbers(src: Path, dst: Path, include_total: bool = True) -> Path:
    doc = Document(str(src))
    for section in doc.sections:
        footer = section.footer
        p = footer.paragraphs[0] if footer.paragraphs else footer.add_paragraph()
        p.alignment = 1  # center
        p.add_run("Page ")
        _append_xml_field(p, "PAGE")
        if include_total:
            p.add_run(" of ")
            _append_xml_field(p, "NUMPAGES")
    doc.save(str(dst))
    return dst


def word_remove_blank_paragraphs(src: Path, dst: Path) -> tuple[Path, int]:
    doc = Document(str(src))
    removed = 0
    for p in list(doc.paragraphs):
        if not p.text.strip():
            # Keep paragraphs that contain inline drawings / images
            has_media = "drawing" in p._element.xml or "pict" in p._element.xml
            if not has_media:
                parent = p._element.getparent()
                if parent is not None:
                    parent.remove(p._element)
                    removed += 1
    doc.save(str(dst))
    return dst, removed


def _compress_ooxml_images(src: Path, dst: Path, media_prefix: str, quality: int = 72) -> tuple[Path, int]:
    quality = max(25, min(95, int(quality)))
    recompressed = 0
    with zipfile.ZipFile(src, "r") as zin, zipfile.ZipFile(dst, "w", compression=zipfile.ZIP_DEFLATED) as zout:
        for info in zin.infolist():
            raw = zin.read(info.filename)
            ext = Path(info.filename).suffix.lower()
            if info.filename.startswith(media_prefix) and ext in (".jpg", ".jpeg", ".png"):
                try:
                    img = Image.open(io.BytesIO(raw))
                    buf = io.BytesIO()
                    if ext in (".jpg", ".jpeg"):
                        if img.mode not in ("RGB", "L"):
                            img = img.convert("RGB")
                        img.save(buf, format="JPEG", quality=quality, optimize=True)
                    else:
                        img.save(buf, format="PNG", optimize=True)
                    cand = buf.getvalue()
                    if len(cand) < len(raw):
                        raw = cand
                        recompressed += 1
                except Exception:
                    pass
            zout.writestr(info, raw)
    return dst, recompressed


def word_compress_images(src: Path, dst: Path, quality: int = 72) -> tuple[Path, int]:
    return _compress_ooxml_images(src, dst, "word/media/", quality=quality)


def txt_to_word(text: str, dst: Path) -> Path:
    doc = Document()
    for para in text.replace("\r\n", "\n").split("\n\n"):
        if para.strip():
            doc.add_paragraph(para.strip())
    doc.save(str(dst))
    return dst


def md_to_word(text: str, dst: Path) -> Path:
    doc = Document()
    for raw_line in text.replace("\r\n", "\n").split("\n"):
        line = raw_line.rstrip()
        if not line.strip():
            continue
        hm = re.match(r"^(#{1,6})\s+(.*)$", line)
        if hm:
            doc.add_heading(hm.group(2).strip(), level=min(4, len(hm.group(1))))
        elif re.match(r"^[-*+]\s+", line):
            doc.add_paragraph(re.sub(r"^[-*+]\s+", "", line), style="List Bullet")
        elif re.match(r"^\d+\.\s+", line):
            doc.add_paragraph(re.sub(r"^\d+\.\s+", "", line), style="List Number")
        else:
            doc.add_paragraph(line)
    doc.save(str(dst))
    return dst


# =============================================================================
# POWERPOINT (.pptx) TOOLS
# =============================================================================

def ppt_to_images(src: Path, out_dir: Path, fmt: str = "png", dpi: int = 150, timeout_seconds: int = 60) -> tuple[Path, int]:
    dpi = max(72, min(300, int(dpi)))
    ext = "jpg" if fmt.lower() in ("jpg", "jpeg") else "png"
    pdf_path = convert_to_pdf(src, out_dir / "deck_tmp", timeout_seconds=timeout_seconds)
    doc = fitz.open(str(pdf_path))
    zip_dst = out_dir / f"slides_{ext}.zip"
    try:
        with zipfile.ZipFile(zip_dst, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for idx, page in enumerate(doc):
                pix = page.get_pixmap(dpi=dpi, alpha=False)
                img_bytes = pix.tobytes("jpeg" if ext == "jpg" else "png")
                zf.writestr(f"slide_{idx + 1:03d}.{ext}", img_bytes)
        return zip_dst, doc.page_count
    finally:
        doc.close()


def images_to_pptx(image_paths: list[Path], dst: Path) -> Path:
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]
    for p in image_paths:
        slide = prs.slides.add_slide(blank)
        with Image.open(p) as im:
            iw, ih = im.size
        sw, sh = prs.slide_width, prs.slide_height
        scale = min(sw / iw, sh / ih)
        nw = int(iw * scale)
        nh = int(ih * scale)
        left = int((sw - nw) / 2)
        top = int((sh - nh) / 2)
        slide.shapes.add_picture(str(p), left, top, width=nw, height=nh)
    prs.save(str(dst))
    return dst


def ppt_extract_text(src: Path, dst: Path) -> tuple[Path, int]:
    prs = Presentation(str(src))
    parts: list[str] = []
    for idx, slide in enumerate(prs.slides, 1):
        parts.append(f"=== Slide {idx} ===")
        for shape in slide.shapes:
            if shape.has_text_frame:
                txt = shape.text_frame.text.strip()
                if txt:
                    parts.append(txt)
        if slide.has_notes_slide and slide.notes_slide.notes_text_frame:
            notes = slide.notes_slide.notes_text_frame.text.strip()
            if notes:
                parts.append(f"[Notes] {notes}")
        parts.append("")
    dst.write_text("\n".join(parts).strip() + "\n", encoding="utf-8")
    return dst, len(prs.slides)


def ppt_extract_images(src: Path, zip_dst: Path) -> tuple[Path, int]:
    return _extract_zip_media(src, zip_dst, "ppt/media/")


def ppt_remove_slides(src: Path, dst: Path, slide_ranges: str) -> tuple[Path, int]:
    prs = Presentation(str(src))
    total = len(prs.slides)
    drop = set(parse_page_ranges(slide_ranges, total))
    if not drop:
        raise ValueError("Please specify at least one slide number to remove.")
    if len(drop) >= total:
        raise ValueError("Cannot remove every slide from a presentation.")
    sld_id_lst = prs.slides._sldIdLst
    elems = list(sld_id_lst)
    removed = 0
    for idx in sorted(drop, reverse=True):
        el = elems[idx - 1]
        r_id = el.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id")
        if r_id and r_id in prs.part.rels:
            prs.part.drop_rel(r_id)
        sld_id_lst.remove(el)
        removed += 1
    prs.save(str(dst))
    return dst, removed


def ppt_add_slide_numbers(src: Path, dst: Path) -> Path:
    prs = Presentation(str(src))
    sw, sh = prs.slide_width, prs.slide_height
    total = len(prs.slides)
    for idx, slide in enumerate(prs.slides, 1):
        box = slide.shapes.add_textbox(sw - Inches(1.2), sh - Inches(0.5), Inches(1.0), Inches(0.35))
        tf = box.text_frame
        tf.word_wrap = False
        p = tf.paragraphs[0]
        p.alignment = PP_ALIGN.RIGHT
        run = p.add_run()
        run.text = f"{idx} / {total}"
        run.font.size = PptPt(11)
        run.font.color.rgb = RGBColor(0x55, 0x55, 0x55)
    prs.save(str(dst))
    return dst


def ppt_compress_images(src: Path, dst: Path, quality: int = 72) -> tuple[Path, int]:
    return _compress_ooxml_images(src, dst, "ppt/media/", quality=quality)


def ppt_inspector(src: Path) -> dict[str, Any]:
    prs = Presentation(str(src))
    slides = []
    for idx, s in enumerate(prs.slides, 1):
        title = ""
        if s.shapes.title and s.shapes.title.has_text_frame:
            title = s.shapes.title.text_frame.text.strip()
        notes = ""
        if s.has_notes_slide and s.notes_slide.notes_text_frame:
            notes = s.notes_slide.notes_text_frame.text.strip()
        img_count = sum(1 for sh in s.shapes if sh.shape_type == 13)
        slides.append({
            "slide": idx,
            "title": title,
            "shapes": len(s.shapes),
            "images": img_count,
            "has_notes": bool(notes),
        })
    return {
        "slide_count": len(prs.slides),
        "width_in": round(prs.slide_width.inches, 2),
        "height_in": round(prs.slide_height.inches, 2),
        "slides": slides,
    }


def txt_to_pptx(text: str, dst: Path) -> Path:
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blocks = [b.strip() for b in re.split(r"\n\s*---\s*\n|\n{2,}", text.replace("\r\n", "\n")) if b.strip()]
    if not blocks:
        blocks = ["New Presentation"]
    for idx, block in enumerate(blocks[:50]):
        lines = [l.strip() for l in block.splitlines() if l.strip()]
        head = lines[0].lstrip("#").strip() if lines else f"Slide {idx + 1}"
        bullets = [re.sub(r"^[-*•]\s+", "", l) for l in lines[1:]]
        layout = prs.slide_layouts[0 if idx == 0 and len(bullets) <= 1 else 1]
        slide = prs.slides.add_slide(layout)
        if slide.shapes.title:
            slide.shapes.title.text = head[:120]
        if len(slide.placeholders) > 1 and bullets:
            tf = slide.placeholders[1].text_frame
            tf.clear()
            for bi, b in enumerate(bullets[:10]):
                p = tf.paragraphs[0] if bi == 0 else tf.add_paragraph()
                p.text = b[:240]
                p.level = 0
    prs.save(str(dst))
    return dst
