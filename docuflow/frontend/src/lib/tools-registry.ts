export type ToolAvailability = "available" | "beta" | "planned";

export interface DocuFlowTool {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  input_formats: string[];
  availability: ToolAvailability;
  requires_external: string | null;
  engine: string;
}

export const TOOLS_REGISTRY: DocuFlowTool[] = [
  {
    "id": "merge-pdf",
    "slug": "merge-pdf",
    "name": "Merge PDF",
    "description": "Combine PDFs in the exact order you want.",
    "category": "Organize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "split-pdf",
    "slug": "split-pdf",
    "name": "Split PDF",
    "description": "Extract page ranges or split every page into a ZIP.",
    "category": "Organize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "remove-pages",
    "slug": "remove-pages",
    "name": "Remove pages",
    "description": "Delete unwanted pages or ranges from any PDF.",
    "category": "Organize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "extract-pages",
    "slug": "extract-pages",
    "name": "Extract pages",
    "description": "Pull specific pages into a new PDF or separate ZIP.",
    "category": "Organize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "organize-pdf",
    "slug": "organize-pdf",
    "name": "Organize PDF",
    "description": "Reorder, rotate, and delete pages using live thumbnails.",
    "category": "Organize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "scan-to-pdf",
    "slug": "scan-to-pdf",
    "name": "Scan to PDF",
    "description": "Enhance photographed docs with contrast & B&W filters.",
    "category": "Organize PDF",
    "input_formats": [
      ".jpg",
      ".jpeg",
      ".png",
      ".webp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "alternate-merge",
    "slug": "alternate-merge",
    "name": "Alternate & Mix",
    "description": "Interleave pages from 2 PDFs (great for front/back scans).",
    "category": "Organize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pages-per-sheet",
    "slug": "pages-per-sheet",
    "name": "Pages per Sheet",
    "description": "Place 2, 4, 6, or 9 PDF pages onto each output sheet (N-up).",
    "category": "Organize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "remove-blank-pages",
    "slug": "remove-blank-pages",
    "name": "Remove Blank Pages",
    "description": "Detect near-blank pages, preview them, and delete confirmed ones.",
    "category": "Organize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "compress-pdf",
    "slug": "compress-pdf",
    "name": "Compress PDF",
    "description": "Reduce PDF size with lossless stream optimization.",
    "category": "Optimize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "repair-pdf",
    "slug": "repair-pdf",
    "name": "Repair PDF",
    "description": "Rebuild damaged cross-reference tables & clean streams.",
    "category": "Optimize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "flatten-pdf",
    "slug": "flatten-pdf",
    "name": "Flatten PDF",
    "description": "Bake form fields and annotations permanently into page content.",
    "category": "Optimize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "jpg-to-pdf",
    "slug": "jpg-to-pdf",
    "name": "JPG to PDF",
    "description": "Convert JPG, PNG & WebP images to PDF with margins.",
    "category": "Convert to PDF",
    "input_formats": [
      ".jpg",
      ".jpeg",
      ".png",
      ".webp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-to-pdf",
    "slug": "word-to-pdf",
    "name": "WORD to PDF",
    "description": "Convert .docx, .doc, .rtf & .odt files via LibreOffice.",
    "category": "Convert to PDF",
    "input_formats": [
      ".docx",
      ".doc",
      ".rtf",
      ".odt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "powerpoint-to-pdf",
    "slug": "powerpoint-to-pdf",
    "name": "POWERPOINT to PDF",
    "description": "Convert .pptx, .ppt & .odp presentations to PDF.",
    "category": "Convert to PDF",
    "input_formats": [
      ".pptx",
      ".ppt",
      ".odp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "excel-to-pdf",
    "slug": "excel-to-pdf",
    "name": "EXCEL to PDF",
    "description": "Convert .xlsx, .xls, .ods & .csv sheets to PDF.",
    "category": "Convert to PDF",
    "input_formats": [
      ".xlsx",
      ".xls",
      ".ods",
      ".csv"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "html-to-pdf",
    "slug": "html-to-pdf",
    "name": "HTML to PDF",
    "description": "Upload an HTML file or paste sanitized HTML markup.",
    "category": "Convert to PDF",
    "input_formats": [
      ".html",
      ".htm"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "markdown-to-pdf",
    "slug": "markdown-to-pdf",
    "name": "Markdown to PDF",
    "description": "Upload a .md file or paste Markdown text with tables & code.",
    "category": "Convert to PDF",
    "input_formats": [
      ".md",
      ".markdown"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-jpg",
    "slug": "pdf-to-jpg",
    "name": "PDF to JPG",
    "description": "Render every PDF page as crisp JPG or PNG images.",
    "category": "Convert from PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-word",
    "slug": "pdf-to-word",
    "name": "PDF to WORD",
    "description": "Convert PDF paragraphs, headings & tables to .docx.",
    "category": "Convert from PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-powerpoint",
    "slug": "pdf-to-powerpoint",
    "name": "PDF to POWERPOINT",
    "description": "Turn each PDF page into a crisp .pptx slide deck.",
    "category": "Convert from PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-excel",
    "slug": "pdf-to-excel",
    "name": "PDF to EXCEL",
    "description": "Extract PDF tables straight into an .xlsx workbook.",
    "category": "Convert from PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-pdfa",
    "slug": "pdf-to-pdfa",
    "name": "PDF to PDF/A",
    "description": "Export ISO archival PDF/A-2b via LibreOffice.",
    "category": "Convert from PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-text",
    "slug": "pdf-to-text",
    "name": "PDF to Text",
    "description": "Extract UTF-8 plain text with inline preview & page range.",
    "category": "Convert from PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "extract-images",
    "slug": "extract-images",
    "name": "Extract Images",
    "description": "Pull unique embedded images (with alpha masks) into a ZIP.",
    "category": "Convert from PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "rotate-pdf",
    "slug": "rotate-pdf",
    "name": "Rotate PDF",
    "description": "Rotate all or selected pages by 90°, 180° or 270°.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "page-numbers",
    "slug": "page-numbers",
    "name": "Add page numbers",
    "description": "Stamp clean page numbers with position & size.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "watermark",
    "slug": "watermark",
    "name": "Add watermark",
    "description": "Stamp text across pages with opacity & angle.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "image-watermark",
    "slug": "image-watermark",
    "name": "Image Watermark",
    "description": "Stamp a logo PNG/JPG/WebP over or under PDF pages.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf",
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "crop-pdf",
    "slug": "crop-pdf",
    "name": "Crop PDF",
    "description": "Trim top, right, bottom & left page margins.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "resize-pages",
    "slug": "resize-pages",
    "name": "Resize Pages",
    "description": "Scale pages to A3, A4, A5, Letter, Legal or custom size.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "header-footer",
    "slug": "header-footer",
    "name": "Header, Footer & Bates",
    "description": "Stamp headers, footers, date & Bates numbers across pages.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "edit-pdf",
    "slug": "edit-pdf",
    "name": "Edit PDF",
    "description": "Add text notes, boxes & highlights onto any page.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "edit-metadata",
    "slug": "edit-metadata",
    "name": "Edit Metadata",
    "description": "Edit or clear Title, Author, Subject & Keywords (Info + XMP).",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-forms",
    "slug": "pdf-forms",
    "name": "PDF Forms",
    "description": "Inspect, fill & optionally flatten PDF form fields.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "unlock-pdf",
    "slug": "unlock-pdf",
    "name": "Unlock PDF",
    "description": "Remove password encryption with your known password.",
    "category": "PDF Security",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "protect-pdf",
    "slug": "protect-pdf",
    "name": "Protect PDF",
    "description": "Encrypt your PDF with AES-256 password security.",
    "category": "PDF Security",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "sign-pdf",
    "slug": "sign-pdf",
    "name": "Sign PDF",
    "description": "Draw or type a signature and stamp it onto your PDF.",
    "category": "PDF Security",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "redact-pdf",
    "slug": "redact-pdf",
    "name": "Redact PDF",
    "description": "Permanently erase sensitive text from the PDF file.",
    "category": "PDF Security",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "sanitize-pdf",
    "slug": "sanitize-pdf",
    "name": "Sanitize PDF",
    "description": "Remove JavaScript, attachments, metadata & hidden text.",
    "category": "PDF Security",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "compare-pdf",
    "slug": "compare-pdf",
    "name": "Compare PDF",
    "description": "Compare two PDFs side-by-side and highlight diffs.",
    "category": "PDF Security",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-markdown",
    "slug": "pdf-to-markdown",
    "name": "PDF to Markdown",
    "description": "Convert headings, text & tables into clean .md markup.",
    "category": "PDF Intelligence",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "gemini-star-remover",
    "slug": "gemini-star-remover",
    "name": "Gemini Star Remover",
    "description": "Remove corner sparkle watermarks from Gemini images — no upload needed.",
    "category": "Image Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "image-compress",
    "slug": "image-compress",
    "name": "Compress Image",
    "description": "Shrink PNG, JPG & WebP file sizes with live quality preview & batch ZIP.",
    "category": "Image Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "image-resize",
    "slug": "image-resize",
    "name": "Resize Image",
    "description": "Resize by exact pixels, percentage, or social presets with aspect lock.",
    "category": "Image Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "image-crop",
    "slug": "image-crop",
    "name": "Crop & Rotate Image",
    "description": "Drag to crop with ratio presets, rotate 90°, and flip horizontally or vertically.",
    "category": "Image Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "image-convert",
    "slug": "image-convert",
    "name": "Image Converter",
    "description": "Convert batch images between PNG, JPG, WebP, BMP & ICO favicon.",
    "category": "Convert & Style",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp",
      ".gif"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "image-watermark-tool",
    "slug": "image-watermark-tool",
    "name": "Image Watermark",
    "description": "Stamp custom text or a tiled watermark grid with live opacity & angle.",
    "category": "Convert & Style",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "image-filters",
    "slug": "image-filters",
    "name": "Blur & Filters",
    "description": "Adjust brightness, contrast, saturation, blur, B&W, sepia & presets.",
    "category": "Convert & Style",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "img-to-pdf",
    "slug": "img-to-pdf",
    "name": "Image to PDF (Instant)",
    "description": "Turn one or many images into a single PDF right in your browser.",
    "category": "Combine & Export",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "img-merge",
    "slug": "img-merge",
    "name": "Merge Images",
    "description": "Join photos side by side, stacked, or in a grid with custom gap.",
    "category": "Combine & Export",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "img-split",
    "slug": "img-split",
    "name": "Split Image",
    "description": "Cut a picture into a rows × columns grid and download pieces as ZIP.",
    "category": "Combine & Export",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "img-round",
    "slug": "img-round",
    "name": "Round & Circle Crop",
    "description": "Round corners or create a circular avatar with transparent edges.",
    "category": "Combine & Export",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "img-bg-eraser",
    "slug": "img-bg-eraser",
    "name": "Background Eraser",
    "description": "Click any solid background color to make it transparent with tolerance.",
    "category": "Edit & Inspect",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "img-palette",
    "slug": "img-palette",
    "name": "Color Palette & Picker",
    "description": "Extract top 8 dominant colors or click any pixel for its HEX code.",
    "category": "Edit & Inspect",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "img-meme",
    "slug": "img-meme",
    "name": "Meme Maker",
    "description": "Multi-layer draggable captions, fonts, colors, templates & instant presets.",
    "category": "Edit & Inspect",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "img-meta-remover",
    "slug": "img-meta-remover",
    "name": "Metadata Remover",
    "description": "Scan JPG for EXIF/GPS/XMP data and download a clean metadata-free copy.",
    "category": "Edit & Inspect",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-view",
    "slug": "xlsx-view",
    "name": "View, Search & Sort",
    "description": "Open a file, search any column and click a heading to sort.",
    "category": "CSV & Excel",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-convert",
    "slug": "xlsx-convert",
    "name": "Excel ↔ CSV ↔ JSON",
    "description": "Convert the chosen sheet, or export every sheet of a workbook at once.",
    "category": "CSV & Excel",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-merge",
    "slug": "xlsx-merge",
    "name": "Merge Files",
    "description": "Combine several CSV or Excel files. Columns are matched by heading.",
    "category": "CSV & Excel",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-split",
    "slug": "xlsx-split",
    "name": "Split File",
    "description": "Break a large file into smaller ones, each with the header row.",
    "category": "CSV & Excel",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-dedupe",
    "slug": "xlsx-dedupe",
    "name": "Remove Duplicates",
    "description": "Delete repeated rows, comparing the whole row or one column.",
    "category": "CSV & Excel",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-clean",
    "slug": "xlsx-clean",
    "name": "Clean Data",
    "description": "Trim spaces, drop empty rows and columns, and change letter case.",
    "category": "CSV & Excel",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-columns",
    "slug": "xlsx-columns",
    "name": "Choose & Reorder Columns",
    "description": "Keep only the columns you need, in the order you want.",
    "category": "CSV & Excel",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-replace",
    "slug": "xlsx-replace",
    "name": "Find & Replace",
    "description": "Change text across the whole file or in one column.",
    "category": "CSV & Excel",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-compare",
    "slug": "xlsx-compare",
    "name": "Compare Two Files",
    "description": "Find added, removed and changed rows. Upload the old file first, then the new one.",
    "category": "Compare, Summarise & Export",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-lookup",
    "slug": "xlsx-lookup",
    "name": "VLOOKUP / Join Files",
    "description": "Pull matching columns from a second file into the first. Upload the main file first.",
    "category": "Compare, Summarise & Export",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-pivot",
    "slug": "xlsx-pivot",
    "name": "Pivot Summary",
    "description": "Group rows and get totals, counts or averages.",
    "category": "Compare, Summarise & Export",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-filter",
    "slug": "xlsx-filter",
    "name": "Filter Rows",
    "description": "Keep only the rows that meet a condition, then download them.",
    "category": "Compare, Summarise & Export",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-splitcol",
    "slug": "xlsx-splitcol",
    "name": "Split Column",
    "description": "Break one column into several, such as full name into first and last.",
    "category": "Compare, Summarise & Export",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-combine",
    "slug": "xlsx-combine",
    "name": "Combine Columns",
    "description": "Join two columns into one new column.",
    "category": "Compare, Summarise & Export",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-stats",
    "slug": "xlsx-stats",
    "name": "Column Statistics",
    "description": "See filled, empty and unique values, plus sum and average for each column.",
    "category": "Compare, Summarise & Export",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xlsx-sql",
    "slug": "xlsx-sql",
    "name": "CSV / Excel to SQL",
    "description": "Turn rows into INSERT statements for MySQL, PostgreSQL or SQLite.",
    "category": "Compare, Summarise & Export",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt",
      ".xlsx",
      ".xls",
      ".xlsm",
      ".ods"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-duplicate-pages",
    "slug": "pdf-duplicate-pages",
    "name": "Duplicate Pages",
    "description": "Duplicate selected pages (or all pages) multiple times.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-remove-metadata",
    "slug": "pdf-remove-metadata",
    "name": "Remove PDF Metadata",
    "description": "Strip Info dictionary & XMP metadata cleanly.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-remove-annotations",
    "slug": "pdf-remove-annotations",
    "name": "Remove Annotations",
    "description": "Delete comments, highlights & sticky notes from a PDF.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-remove-attachments",
    "slug": "pdf-remove-attachments",
    "name": "Remove Embedded Files",
    "description": "Strip embedded attachments to clean and shrink PDFs.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-extract-attachments",
    "slug": "pdf-extract-attachments",
    "name": "Extract Attachments",
    "description": "Pull all embedded file attachments into a ZIP.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-page-info",
    "slug": "pdf-page-info",
    "name": "PDF Page Info",
    "description": "Inspect page sizes, mm dimensions, rotation, images & links.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-font-inspector",
    "slug": "pdf-font-inspector",
    "name": "PDF Font Inspector",
    "description": "List every font, type, encoding & embedded status.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-extract-bookmarks",
    "slug": "pdf-extract-bookmarks",
    "name": "Extract Bookmarks",
    "description": "Export PDF table of contents as Markdown, TXT, or JSON.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-extract-links",
    "slug": "pdf-extract-links",
    "name": "Extract PDF Links",
    "description": "Export all external URLs and internal links as JSON.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-extract-form-fields",
    "slug": "pdf-extract-form-fields",
    "name": "Extract Form Fields",
    "description": "Export AcroForm field names, types & values as JSON.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-csv",
    "slug": "pdf-to-csv",
    "name": "PDF to CSV",
    "description": "Extract PDF tables straight into CSV (or ZIP of tables).",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-json",
    "slug": "pdf-to-json",
    "name": "PDF to JSON",
    "description": "Export structured page text, metadata, bookmarks & links.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-svg",
    "slug": "pdf-to-svg",
    "name": "PDF to SVG",
    "description": "Export every PDF page as crisp vector SVG inside a ZIP.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-html",
    "slug": "pdf-to-html",
    "name": "PDF to HTML",
    "description": "Export safe escaped HTML reading view of every PDF page.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-to-pdf",
    "slug": "txt-to-pdf",
    "name": "Text to PDF",
    "description": "Convert plain text or .txt files into a clean paginated PDF.",
    "category": "Advanced PDF",
    "input_formats": [
      ".txt",
      ".md"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "csv-to-pdf",
    "slug": "csv-to-pdf",
    "name": "CSV to PDF",
    "description": "Render CSV files into clean formatted PDF tables.",
    "category": "Advanced PDF",
    "input_formats": [
      ".csv",
      ".tsv",
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "json-to-pdf",
    "slug": "json-to-pdf",
    "name": "JSON to PDF",
    "description": "Pretty-print JSON files or pasted JSON into PDF.",
    "category": "Advanced PDF",
    "input_formats": [
      ".json",
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-add-pages",
    "slug": "pdf-add-pages",
    "name": "Add Blank Pages",
    "description": "Insert blank pages at the start, end, or after any page.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-overlay",
    "slug": "pdf-overlay",
    "name": "PDF Page Overlay",
    "description": "Stamp page 1 of a 2nd PDF (letterhead/watermark) over a PDF.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-color-inspector",
    "slug": "pdf-color-inspector",
    "name": "PDF Color Inspector",
    "description": "Inspect image colorspaces and vector hex colors in a PDF.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-bookmark-editor",
    "slug": "pdf-bookmark-editor",
    "name": "PDF Bookmark Editor",
    "description": "Add or replace PDF outline bookmarks (level | title | page).",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-diagnostics",
    "slug": "pdf-diagnostics",
    "name": "PDF Diagnostics",
    "description": "Check xref health, empty pages, encryption & structure.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-accessibility",
    "slug": "pdf-accessibility",
    "name": "Accessibility Checker",
    "description": "Audit title, language, /StructTreeRoot tags, text & outline.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-xml",
    "slug": "pdf-to-xml",
    "name": "PDF to XML",
    "description": "Export PDF text, metadata & bookmarks as clean XML.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xml-to-pdf",
    "slug": "xml-to-pdf",
    "name": "XML to PDF",
    "description": "Validate, pretty-print & paginate XML into a PDF.",
    "category": "Advanced PDF",
    "input_formats": [
      ".xml",
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-permissions",
    "slug": "pdf-permissions",
    "name": "Set PDF Permissions",
    "description": "AES-256 encrypt & control print, copy, modify & annotate rights.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "rtf-to-pdf",
    "slug": "rtf-to-pdf",
    "name": "RTF to PDF",
    "description": "Convert Rich Text (.rtf) files to PDF via LibreOffice.",
    "category": "Advanced PDF",
    "input_formats": [
      ".rtf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "pdf-to-rtf",
    "slug": "pdf-to-rtf",
    "name": "PDF to RTF",
    "description": "Export PDF documents as editable .rtf via LibreOffice.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "img-dpi",
    "slug": "img-dpi",
    "name": "Change Image DPI",
    "description": "Set real PNG pHYs or JPG JFIF print DPI metadata (72–1200).",
    "category": "Edit & Inspect",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "img-enhance",
    "slug": "img-enhance",
    "name": "Enhance Image",
    "description": "Auto-contrast stretch, crisp sharpening & natural vibrance boost.",
    "category": "Convert & Style",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".bmp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-merge",
    "slug": "word-merge",
    "name": "Merge Word (.docx)",
    "description": "Combine multiple .docx files with page breaks.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-to-txt",
    "slug": "word-to-txt",
    "name": "Word to TXT",
    "description": "Extract clean UTF-8 text and tables from .docx.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-to-md",
    "slug": "word-to-md",
    "name": "Word to Markdown",
    "description": "Convert headings, lists & tables from .docx to .md.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-to-html",
    "slug": "word-to-html",
    "name": "Word to HTML",
    "description": "Convert .docx documents to clean semantic HTML.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-extract-images",
    "slug": "word-extract-images",
    "name": "Extract Word Images",
    "description": "Pull all embedded images from .docx into a ZIP.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-compare",
    "slug": "word-compare",
    "name": "Compare Word Docs",
    "description": "Generate a unified text diff comparing 2 .docx files.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-strip-format",
    "slug": "word-strip-format",
    "name": "Remove Formatting",
    "description": "Strip fonts/styles and export a clean plain .docx.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-watermark",
    "slug": "word-watermark",
    "name": "Add Word Watermark",
    "description": "Stamp a text watermark header across all sections.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-page-numbers",
    "slug": "word-page-numbers",
    "name": "Word Page Numbers",
    "description": "Add native Word PAGE / NUMPAGES footer fields.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-remove-blanks",
    "slug": "word-remove-blanks",
    "name": "Remove Blank Paragraphs",
    "description": "Delete empty paragraphs while keeping inline images.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-compress",
    "slug": "word-compress",
    "name": "Compress Word (.docx)",
    "description": "Optimize embedded JPEG & PNG images inside .docx.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-to-word",
    "slug": "txt-to-word",
    "name": "Text to Word (.docx)",
    "description": "Turn plain text or .txt files into a .docx document.",
    "category": "Word Tools",
    "input_formats": [
      ".txt",
      ".md"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "md-to-word",
    "slug": "md-to-word",
    "name": "Markdown to Word",
    "description": "Convert Markdown headings & lists into a .docx file.",
    "category": "Word Tools",
    "input_formats": [
      ".md",
      ".markdown",
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-split",
    "slug": "word-split",
    "name": "Split Word (.docx)",
    "description": "Split a .docx file every N paragraphs into a ZIP.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "word-template",
    "slug": "word-template",
    "name": "Word Template Filler",
    "description": "Replace {{placeholders}} in .docx using a JSON object.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "doc-to-docx",
    "slug": "doc-to-docx",
    "name": "DOC to DOCX",
    "description": "Convert legacy .doc files to modern .docx via LibreOffice.",
    "category": "Word Tools",
    "input_formats": [
      ".doc"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "docx-to-doc",
    "slug": "docx-to-doc",
    "name": "DOCX to DOC",
    "description": "Convert .docx documents to legacy .doc via LibreOffice.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xl-formula-viewer",
    "slug": "xl-formula-viewer",
    "name": "Excel Formula Viewer",
    "description": "Scan every worksheet and list all cell formulas as JSON.",
    "category": "Compare, Summarise & Export",
    "input_formats": [
      ".xlsx",
      ".xlsm"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xl-to-html",
    "slug": "xl-to-html",
    "name": "Excel to HTML",
    "description": "Export every worksheet as clean styled semantic HTML tables.",
    "category": "Compare, Summarise & Export",
    "input_formats": [
      ".xlsx",
      ".xlsm"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xl-merge-sheets",
    "slug": "xl-merge-sheets",
    "name": "Merge Worksheets",
    "description": "Combine all sheets inside one workbook into a single sheet.",
    "category": "CSV & Excel",
    "input_formats": [
      ".xlsx",
      ".xlsm"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xl-split-sheets",
    "slug": "xl-split-sheets",
    "name": "Split Worksheets",
    "description": "Save every worksheet as its own .xlsx file inside a ZIP.",
    "category": "CSV & Excel",
    "input_formats": [
      ".xlsx",
      ".xlsm"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "xl-chart",
    "slug": "xl-chart",
    "name": "Excel Chart Generator",
    "description": "Embed a native Bar, Line, or Pie chart into any .xlsx file.",
    "category": "Compare, Summarise & Export",
    "input_formats": [
      ".xlsx",
      ".xlsm"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "ppt-to-images",
    "slug": "ppt-to-images",
    "name": "PPTX to Images",
    "description": "Render every slide as high-DPI PNG or JPG inside a ZIP.",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".pptx",
      ".ppt",
      ".odp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "images-to-pptx",
    "slug": "images-to-pptx",
    "name": "Images to PPTX",
    "description": "Create a widescreen slide deck from uploaded images.",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "ppt-extract-text",
    "slug": "ppt-extract-text",
    "name": "Extract Slide Text",
    "description": "Pull slide text and speaker notes into a .txt file.",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".pptx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "ppt-extract-images",
    "slug": "ppt-extract-images",
    "name": "Extract Slide Images",
    "description": "Pull all embedded media from .pptx into a ZIP.",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".pptx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "ppt-remove-slides",
    "slug": "ppt-remove-slides",
    "name": "Remove Slides",
    "description": "Delete selected slide numbers or ranges from .pptx.",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".pptx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "ppt-slide-numbers",
    "slug": "ppt-slide-numbers",
    "name": "Add Slide Numbers",
    "description": "Stamp clean N / Total slide numbers on every slide.",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".pptx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "ppt-compress",
    "slug": "ppt-compress",
    "name": "Compress PPTX",
    "description": "Recompress embedded JPEG & PNG images inside .pptx.",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".pptx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "ppt-info",
    "slug": "ppt-info",
    "name": "PPTX Inspector",
    "description": "Inspect slide count, titles, images, shapes & notes.",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".pptx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-to-pptx",
    "slug": "txt-to-pptx",
    "name": "Text to Presentation",
    "description": "Turn outlined text or Markdown bullets into a .pptx deck.",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".txt",
      ".md"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "ppt-to-pptx",
    "slug": "ppt-to-pptx",
    "name": "PPT to PPTX",
    "description": "Convert legacy .ppt decks to modern .pptx via LibreOffice.",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".ppt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "ppt-split",
    "slug": "ppt-split",
    "name": "Split Presentation",
    "description": "Split a .pptx deck into one .pptx per slide (ZIP).",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".pptx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "ppt-reorder",
    "slug": "ppt-reorder",
    "name": "Reorder Slides",
    "description": "Rearrange slides in any custom order (e.g. 3,1,2).",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".pptx"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-counter",
    "slug": "txt-counter",
    "name": "Word & Char Counter",
    "description": "Live words, characters, sentences, paragraphs & read time.",
    "category": "Text & Counters",
    "input_formats": [
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-case",
    "slug": "txt-case",
    "name": "Text Case Converter",
    "description": "UPPER, lower, Title, Sentence, camel, Pascal, snake & kebab.",
    "category": "Text & Counters",
    "input_formats": [
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-dedupe",
    "slug": "txt-dedupe",
    "name": "Duplicate Line Remover",
    "description": "Strip duplicate lines with case, trim & sort options.",
    "category": "Text & Counters",
    "input_formats": [
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-whitespace",
    "slug": "txt-whitespace",
    "name": "Whitespace Remover",
    "description": "Trim lines, collapse spaces, tabs & drop blank lines.",
    "category": "Text & Counters",
    "input_formats": [
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-diff",
    "slug": "txt-diff",
    "name": "Text Comparison",
    "description": "Line-by-line LCS diff highlighting Added & Removed lines.",
    "category": "Text & Counters",
    "input_formats": [
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-json-fmt",
    "slug": "txt-json-fmt",
    "name": "JSON Formatter & Validator",
    "description": "Beautify, sort keys, minify & validate JSON with exact errors.",
    "category": "Data & Markup",
    "input_formats": [
      ".json"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-xml-fmt",
    "slug": "txt-xml-fmt",
    "name": "XML Formatter & Validator",
    "description": "Validate, pretty-print & minify XML using DOMParser.",
    "category": "Data & Markup",
    "input_formats": [
      ".xml"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-json-csv",
    "slug": "txt-json-csv",
    "name": "JSON ↔ CSV Converter",
    "description": "Convert between JSON arrays and RFC 4180 CSV instantly.",
    "category": "Data & Markup",
    "input_formats": [
      ".json",
      ".csv"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-md-html",
    "slug": "txt-md-html",
    "name": "Markdown ↔ HTML",
    "description": "Bidirectional Markdown and safe HTML converter.",
    "category": "Data & Markup",
    "input_formats": [
      ".md",
      ".html"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-to-html",
    "slug": "txt-to-html",
    "name": "Text to HTML",
    "description": "Escape HTML entities or wrap plain text into paragraphs.",
    "category": "Data & Markup",
    "input_formats": [
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-base64",
    "slug": "txt-base64",
    "name": "Base64 Encoder / Decoder",
    "description": "UTF-8 safe Base64 encoding and decoding in browser.",
    "category": "Encoders & Codes",
    "input_formats": [
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-url",
    "slug": "txt-url",
    "name": "URL Encoder / Decoder",
    "description": "Encode or decode URL components and full URLs safely.",
    "category": "Encoders & Codes",
    "input_formats": [
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-barcode",
    "slug": "txt-barcode",
    "name": "Barcode Generator",
    "description": "Generate scannable Code 128B barcodes as crisp PNG.",
    "category": "Encoders & Codes",
    "input_formats": [
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "txt-qr",
    "slug": "txt-qr",
    "name": "QR Code Generator",
    "description": "Generate real ISO/IEC 18004 QR codes locally as PNG.",
    "category": "Encoders & Codes",
    "input_formats": [
      ".txt"
    ],
    "availability": "available",
    "requires_external": null,
    "engine": "DocPress Local Engine"
  },
  {
    "id": "ocr-pdf",
    "slug": "ocr-pdf",
    "name": "PDF OCR",
    "description": "Make scanned PDFs searchable with optical character recognition.",
    "category": "OCR Tools",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "tesseract / ocrmypdf",
    "engine": "Requires tesseract / ocrmypdf"
  },
  {
    "id": "ocr-image-to-text",
    "slug": "ocr-image-to-text",
    "name": "Image to Text (OCR)",
    "description": "Extract printed text from photos and scans.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "availability": "planned",
    "requires_external": "tesseract",
    "engine": "Requires tesseract"
  },
  {
    "id": "ocr-image-to-word",
    "slug": "ocr-image-to-word",
    "name": "Image to Word (OCR)",
    "description": "Convert scanned pages into editable .docx files.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg"
    ],
    "availability": "planned",
    "requires_external": "tesseract + python-docx",
    "engine": "Requires tesseract + python-docx"
  },
  {
    "id": "ocr-image-to-excel",
    "slug": "ocr-image-to-excel",
    "name": "Image to Excel (OCR)",
    "description": "Detect tables inside scanned images and export .xlsx.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg"
    ],
    "availability": "planned",
    "requires_external": "tesseract + openpyxl",
    "engine": "Requires tesseract + openpyxl"
  },
  {
    "id": "ocr-searchable-pdf",
    "slug": "ocr-searchable-pdf",
    "name": "Searchable PDF",
    "description": "Add an invisible searchable text layer to scanned PDFs.",
    "category": "OCR Tools",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "ocrmypdf",
    "engine": "Requires ocrmypdf"
  },
  {
    "id": "ocr-handwriting",
    "slug": "ocr-handwriting",
    "name": "Handwriting OCR",
    "description": "Recognize handwritten notes from photos.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".jpeg"
    ],
    "availability": "planned",
    "requires_external": "Vision LLM API",
    "engine": "Requires Vision LLM API"
  },
  {
    "id": "ocr-receipt",
    "slug": "ocr-receipt",
    "name": "Receipt OCR",
    "description": "Extract vendor, date, totals & line items from receipts.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "tesseract / Vision API",
    "engine": "Requires tesseract / Vision API"
  },
  {
    "id": "ocr-invoice",
    "slug": "ocr-invoice",
    "name": "Invoice OCR",
    "description": "Parse invoice numbers, tax, totals & due dates.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "tesseract / Vision API",
    "engine": "Requires tesseract / Vision API"
  },
  {
    "id": "ocr-business-card",
    "slug": "ocr-business-card",
    "name": "Business Card OCR",
    "description": "Extract names, emails, phones & companies to vCard/CSV.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg"
    ],
    "availability": "planned",
    "requires_external": "tesseract",
    "engine": "Requires tesseract"
  },
  {
    "id": "ocr-table-extract",
    "slug": "ocr-table-extract",
    "name": "OCR Table Extraction",
    "description": "Detect and export tabular layouts from scans.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "opencv + tesseract",
    "engine": "Requires opencv + tesseract"
  },
  {
    "id": "ocr-multilang",
    "slug": "ocr-multilang",
    "name": "Multi-language OCR",
    "description": "Run OCR across 100+ languages in one pass.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "tesseract language packs",
    "engine": "Requires tesseract language packs"
  },
  {
    "id": "ocr-batch",
    "slug": "ocr-batch",
    "name": "Batch OCR",
    "description": "Process dozens of scanned files into searchable outputs.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "ocrmypdf + celery",
    "engine": "Requires ocrmypdf + celery"
  },
  {
    "id": "ocr-screenshot",
    "slug": "ocr-screenshot",
    "name": "Screenshot OCR",
    "description": "Grab text from UI screenshots and code snapshots.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg"
    ],
    "availability": "planned",
    "requires_external": "tesseract",
    "engine": "Requires tesseract"
  },
  {
    "id": "ocr-deskew",
    "slug": "ocr-deskew",
    "name": "Image Deskew",
    "description": "Straighten tilted scanned document photos automatically.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg"
    ],
    "availability": "planned",
    "requires_external": "opencv",
    "engine": "Requires opencv"
  },
  {
    "id": "ocr-scan-cleanup",
    "slug": "ocr-scan-cleanup",
    "name": "Scan Cleanup",
    "description": "Remove shadows, speckle noise & uneven background lighting.",
    "category": "OCR Tools",
    "input_formats": [
      ".png",
      ".jpg"
    ],
    "availability": "planned",
    "requires_external": "opencv",
    "engine": "Requires opencv"
  },
  {
    "id": "ai-chat-pdf",
    "slug": "ai-chat-pdf",
    "name": "Chat with PDF",
    "description": "Ask grounded questions against uploaded PDF documents.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "LLM API + embeddings",
    "engine": "Requires LLM API + embeddings"
  },
  {
    "id": "ai-pdf-summarizer",
    "slug": "ai-pdf-summarizer",
    "name": "AI PDF Summarizer",
    "description": "Generate executive summaries with key citations.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-word-summarizer",
    "slug": "ai-word-summarizer",
    "name": "AI Word Summarizer",
    "description": "Summarize long Word documents into concise bullets.",
    "category": "AI Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-translator",
    "slug": "ai-translator",
    "name": "AI Document Translator",
    "description": "Translate PDFs and docs while preserving layout intent.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf",
      ".docx",
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "LLM / Translation API",
    "engine": "Requires LLM / Translation API"
  },
  {
    "id": "ai-grammar",
    "slug": "ai-grammar",
    "name": "AI Grammar Correction",
    "description": "Fix grammar, spelling & clarity across documents.",
    "category": "AI Tools",
    "input_formats": [
      ".txt",
      ".docx"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-writing-assistant",
    "slug": "ai-writing-assistant",
    "name": "AI Writing Assistant",
    "description": "Draft, expand, or polish document sections.",
    "category": "AI Tools",
    "input_formats": [
      ".txt",
      ".docx"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-rewriter",
    "slug": "ai-rewriter",
    "name": "AI Document Rewriter",
    "description": "Adjust tone, conciseness, or formality of content.",
    "category": "AI Tools",
    "input_formats": [
      ".txt",
      ".docx"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-notes",
    "slug": "ai-notes",
    "name": "AI Notes Generator",
    "description": "Turn long reports or transcripts into structured notes.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf",
      ".docx",
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-invoice-extract",
    "slug": "ai-invoice-extract",
    "name": "AI Invoice Extraction",
    "description": "Extract structured JSON fields from any invoice.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf",
      ".png",
      ".jpg"
    ],
    "availability": "planned",
    "requires_external": "Vision LLM API",
    "engine": "Requires Vision LLM API"
  },
  {
    "id": "ai-contract-summarizer",
    "slug": "ai-contract-summarizer",
    "name": "AI Contract Summarizer",
    "description": "Highlight obligations, dates & key clauses in contracts.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf",
      ".docx"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-resume-analyzer",
    "slug": "ai-resume-analyzer",
    "name": "AI Resume Analyzer",
    "description": "Evaluate resume structure, keywords & skill coverage.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf",
      ".docx"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-classifier",
    "slug": "ai-classifier",
    "name": "AI Document Classification",
    "description": "Auto-tag documents as invoice, resume, report, contract, etc.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf",
      ".docx",
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-table-extract",
    "slug": "ai-table-extract",
    "name": "AI Table Extraction",
    "description": "Recover complex multi-page tables into clean CSV/Excel.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf",
      ".png"
    ],
    "availability": "planned",
    "requires_external": "Vision LLM API",
    "engine": "Requires Vision LLM API"
  },
  {
    "id": "ai-key-points",
    "slug": "ai-key-points",
    "name": "AI Key Points Extractor",
    "description": "Extract ranked takeaways & action items.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf",
      ".docx",
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-doc-compare",
    "slug": "ai-doc-compare",
    "name": "AI Document Comparison",
    "description": "Summarize semantic differences between two document versions.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf",
      ".docx"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-report-gen",
    "slug": "ai-report-gen",
    "name": "AI Report Generator",
    "description": "Generate structured executive reports from source notes.",
    "category": "AI Tools",
    "input_formats": [
      ".txt",
      ".csv",
      ".xlsx"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-flashcards",
    "slug": "ai-flashcards",
    "name": "AI Flashcard Generator",
    "description": "Convert study PDFs into Q&A study flashcards.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf",
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "LLM API key",
    "engine": "Requires LLM API key"
  },
  {
    "id": "ai-qa",
    "slug": "ai-qa",
    "name": "AI Question Answering",
    "description": "Answer specific questions across multiple uploaded files.",
    "category": "AI Tools",
    "input_formats": [
      ".pdf",
      ".docx",
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "LLM API + vector index",
    "engine": "Requires LLM API + vector index"
  },
  {
    "id": "pdf-linearize",
    "slug": "pdf-linearize",
    "name": "Linearize PDF",
    "description": "Optimize PDF structure for instant Fast Web View streaming.",
    "category": "Optimize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "qpdf / ghostscript",
    "engine": "Requires qpdf / ghostscript"
  },
  {
    "id": "pdf-remove-watermark",
    "slug": "pdf-remove-watermark",
    "name": "Remove PDF Watermark",
    "description": "Attempt removal of text/XObject watermark layers.",
    "category": "PDF Security",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "qpdf + PyMuPDF",
    "engine": "Requires qpdf + PyMuPDF"
  },
  {
    "id": "pdf-verify-sig",
    "slug": "pdf-verify-sig",
    "name": "Verify Digital Signatures",
    "description": "Validate cryptographic X.509 PDF signatures & certificates.",
    "category": "PDF Security",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "pyHanko",
    "engine": "Requires pyHanko"
  },
  {
    "id": "pdf-add-shapes",
    "slug": "pdf-add-shapes",
    "name": "Add Shapes to PDF",
    "description": "Draw rectangles, ellipses, lines & callouts on PDF pages.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "Canvas editor UI",
    "engine": "Requires Canvas editor UI"
  },
  {
    "id": "pdf-highlight",
    "slug": "pdf-highlight",
    "name": "Highlight PDF",
    "description": "Add translucent text highlight annotations interactively.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "PDF.js annotation UI",
    "engine": "Requires PDF.js annotation UI"
  },
  {
    "id": "pdf-draw",
    "slug": "pdf-draw",
    "name": "Draw on PDF",
    "description": "Freehand ink annotations directly on PDF pages.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "PDF.js canvas UI",
    "engine": "Requires PDF.js canvas UI"
  },
  {
    "id": "pdf-comments",
    "slug": "pdf-comments",
    "name": "Add Comments to PDF",
    "description": "Place sticky note review comments across pages.",
    "category": "Edit PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "PDF.js annotation UI",
    "engine": "Requires PDF.js annotation UI"
  },
  {
    "id": "pdf-pdfa-check",
    "slug": "pdf-pdfa-check",
    "name": "PDF/A Compliance Checker",
    "description": "Verify ISO 19005 archival PDF/A conformance.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "veraPDF",
    "engine": "Requires veraPDF"
  },
  {
    "id": "pdf-batch",
    "slug": "pdf-batch",
    "name": "PDF Batch Processing",
    "description": "Run chained operations across dozens of PDFs asynchronously.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "Celery workers",
    "engine": "Requires Celery workers"
  },
  {
    "id": "pdf-to-epub",
    "slug": "pdf-to-epub",
    "name": "PDF to EPUB",
    "description": "Convert PDF documents to reflowable EPUB e-books.",
    "category": "Convert from PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "pandoc / calibre",
    "engine": "Requires pandoc / calibre"
  },
  {
    "id": "epub-to-pdf",
    "slug": "epub-to-pdf",
    "name": "EPUB to PDF",
    "description": "Convert EPUB e-books to printable PDF documents.",
    "category": "Convert to PDF",
    "input_formats": [
      ".epub"
    ],
    "availability": "planned",
    "requires_external": "pandoc / calibre",
    "engine": "Requires pandoc / calibre"
  },
  {
    "id": "svg-to-pdf",
    "slug": "svg-to-pdf",
    "name": "SVG to PDF",
    "description": "Convert vector SVG graphics into lossless vector PDFs.",
    "category": "Convert to PDF",
    "input_formats": [
      ".svg"
    ],
    "availability": "planned",
    "requires_external": "cairosvg / LibreOffice",
    "engine": "Requires cairosvg / LibreOffice"
  },
  {
    "id": "pdf-deep-repair",
    "slug": "pdf-deep-repair",
    "name": "Deep PDF Repair",
    "description": "Rebuild severely corrupted PDFs using Ghostscript/qpdf.",
    "category": "Optimize PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "ghostscript / qpdf",
    "engine": "Requires ghostscript / qpdf"
  },
  {
    "id": "pdf-metadata-viewer",
    "slug": "pdf-metadata-viewer",
    "name": "PDF Metadata Viewer",
    "description": "Inspect full Info dict & raw XMP metadata stream.",
    "category": "Advanced PDF",
    "input_formats": [
      ".pdf"
    ],
    "availability": "planned",
    "requires_external": "PyMuPDF (Phase 8 UI)",
    "engine": "Requires PyMuPDF (Phase 8 UI)"
  },
  {
    "id": "word-to-epub",
    "slug": "word-to-epub",
    "name": "Word to EPUB",
    "description": "Convert .docx manuscripts to EPUB e-books.",
    "category": "Word Tools",
    "input_formats": [
      ".docx"
    ],
    "availability": "planned",
    "requires_external": "pandoc",
    "engine": "Requires pandoc"
  },
  {
    "id": "epub-to-word",
    "slug": "epub-to-word",
    "name": "EPUB to Word",
    "description": "Convert EPUB files to editable .docx documents.",
    "category": "Word Tools",
    "input_formats": [
      ".epub"
    ],
    "availability": "planned",
    "requires_external": "pandoc",
    "engine": "Requires pandoc"
  },
  {
    "id": "html-to-word",
    "slug": "html-to-word",
    "name": "HTML to Word",
    "description": "Convert web HTML markup into styled .docx files.",
    "category": "Word Tools",
    "input_formats": [
      ".html",
      ".htm"
    ],
    "availability": "planned",
    "requires_external": "pandoc / LibreOffice",
    "engine": "Requires pandoc / LibreOffice"
  },
  {
    "id": "ppt-merge",
    "slug": "ppt-merge",
    "name": "Merge Presentations",
    "description": "Combine slides from multiple .pptx decks into one.",
    "category": "PowerPoint Tools",
    "input_formats": [
      ".pptx"
    ],
    "availability": "planned",
    "requires_external": "LibreOffice / python-pptx",
    "engine": "Requires LibreOffice / python-pptx"
  },
  {
    "id": "xl-compress",
    "slug": "xl-compress",
    "name": "Compress Excel (.xlsx)",
    "description": "Recompress embedded media & strip unused XML styles.",
    "category": "CSV & Excel",
    "input_formats": [
      ".xlsx"
    ],
    "availability": "planned",
    "requires_external": "openpyxl + Pillow",
    "engine": "Requires openpyxl + Pillow"
  },
  {
    "id": "html-to-excel",
    "slug": "html-to-excel",
    "name": "HTML Table to Excel",
    "description": "Extract HTML `<table>` elements straight into .xlsx.",
    "category": "CSV & Excel",
    "input_formats": [
      ".html",
      ".htm"
    ],
    "availability": "planned",
    "requires_external": "lxml + openpyxl",
    "engine": "Requires lxml + openpyxl"
  },
  {
    "id": "heic-to-jpg",
    "slug": "heic-to-jpg",
    "name": "HEIC to JPG",
    "description": "Convert Apple iPhone HEIC photos to standard JPG.",
    "category": "Image Tools",
    "input_formats": [
      ".heic",
      ".heif"
    ],
    "availability": "planned",
    "requires_external": "pillow-heif",
    "engine": "Requires pillow-heif"
  },
  {
    "id": "tiff-to-jpg",
    "slug": "tiff-to-jpg",
    "name": "TIFF to JPG",
    "description": "Convert multi-page TIFF scans to JPG images.",
    "category": "Image Tools",
    "input_formats": [
      ".tif",
      ".tiff"
    ],
    "availability": "planned",
    "requires_external": "Pillow server route",
    "engine": "Requires Pillow server route"
  },
  {
    "id": "png-to-svg",
    "slug": "png-to-svg",
    "name": "PNG to SVG (Vectorize)",
    "description": "Trace raster logos into clean scalable vector paths.",
    "category": "Image Tools",
    "input_formats": [
      ".png",
      ".jpg"
    ],
    "availability": "planned",
    "requires_external": "potrace / vtracer",
    "engine": "Requires potrace / vtracer"
  },
  {
    "id": "bulk-img-convert",
    "slug": "bulk-img-convert",
    "name": "Bulk Image ZIP Convert",
    "description": "Convert 100+ images in a queued background job.",
    "category": "Image Tools",
    "input_formats": [
      ".png",
      ".jpg",
      ".webp"
    ],
    "availability": "planned",
    "requires_external": "Celery worker",
    "engine": "Requires Celery worker"
  },
  {
    "id": "txt-regex",
    "slug": "txt-regex",
    "name": "Regex Tester",
    "description": "Test regular expressions with live matches & groups.",
    "category": "Encoders & Codes",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Browser JS (Phase 8)",
    "engine": "Requires Browser JS (Phase 8)"
  },
  {
    "id": "txt-uuid",
    "slug": "txt-uuid",
    "name": "UUID Generator",
    "description": "Generate bulk v4 UUIDs with copy & export.",
    "category": "Encoders & Codes",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Browser crypto API",
    "engine": "Requires Browser crypto API"
  },
  {
    "id": "txt-hash",
    "slug": "txt-hash",
    "name": "Hash Generator",
    "description": "Compute SHA-256 / SHA-512 hashes locally.",
    "category": "Encoders & Codes",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Web Crypto API",
    "engine": "Requires Web Crypto API"
  },
  {
    "id": "txt-jwt",
    "slug": "txt-jwt",
    "name": "JWT Decoder",
    "description": "Inspect JWT header & payload claims locally (no verify).",
    "category": "Encoders & Codes",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Browser JS",
    "engine": "Requires Browser JS"
  },
  {
    "id": "txt-lorem",
    "slug": "txt-lorem",
    "name": "Lorem Ipsum Generator",
    "description": "Generate clean placeholder paragraphs & words.",
    "category": "Text & Counters",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Browser JS",
    "engine": "Requires Browser JS"
  },
  {
    "id": "txt-slug",
    "slug": "txt-slug",
    "name": "URL Slug Generator",
    "description": "Turn headings into clean SEO-friendly URL slugs.",
    "category": "Text & Counters",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Browser JS",
    "engine": "Requires Browser JS"
  },
  {
    "id": "txt-timestamp",
    "slug": "txt-timestamp",
    "name": "Unix Timestamp Converter",
    "description": "Convert epoch timestamps to ISO/local dates.",
    "category": "Data & Markup",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Browser JS",
    "engine": "Requires Browser JS"
  },
  {
    "id": "txt-color-conv",
    "slug": "txt-color-conv",
    "name": "Color Converter",
    "description": "Convert HEX, RGB, HSL & CMYK color values.",
    "category": "Data & Markup",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Browser JS",
    "engine": "Requires Browser JS"
  },
  {
    "id": "txt-md-table",
    "slug": "txt-md-table",
    "name": "Markdown Table Builder",
    "description": "Visually build & export Markdown/HTML tables.",
    "category": "Data & Markup",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Browser JS",
    "engine": "Requires Browser JS"
  },
  {
    "id": "txt-password",
    "slug": "txt-password",
    "name": "Password Generator",
    "description": "Generate strong cryptographic random passwords.",
    "category": "Encoders & Codes",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Web Crypto API",
    "engine": "Requires Web Crypto API"
  },
  {
    "id": "txt-cron",
    "slug": "txt-cron",
    "name": "Cron Expression Explainer",
    "description": "Parse & preview next run times for cron expressions.",
    "category": "Data & Markup",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Browser JS",
    "engine": "Requires Browser JS"
  },
  {
    "id": "txt-sort-lines",
    "slug": "txt-sort-lines",
    "name": "Line Sorter & Shuffler",
    "description": "Sort lines alphabetically, numerically, by length, or reverse.",
    "category": "Text & Counters",
    "input_formats": [
      ".txt"
    ],
    "availability": "planned",
    "requires_external": "Browser JS",
    "engine": "Requires Browser JS"
  }
];

export const TOOL_CATEGORIES: string[] = Array.from(
  new Set(TOOLS_REGISTRY.map((t) => t.category))
);

export const TOOL_COUNTS = {
  total: TOOLS_REGISTRY.length,
  available: TOOLS_REGISTRY.filter((t) => t.availability === "available").length,
  planned: TOOLS_REGISTRY.filter((t) => t.availability === "planned").length,
};

export function findToolBySlug(slug: string): DocuFlowTool | undefined {
  return TOOLS_REGISTRY.find((t) => t.slug === slug);
}
