/* Runs synchronously in <head> before first paint to prevent theme & route flashes. */
(function () {
  var root = document.documentElement;
  try {
    var saved = window.localStorage.getItem("docpress_theme");
    if (saved === "dark" || saved === "light") {
      root.setAttribute("data-theme", saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      root.setAttribute("data-theme", "dark");
    }
  } catch (e) {}

  var imageToolIds = {
    "gemini-star-remover": 1, "image-compress": 1, "image-resize": 1, "image-crop": 1,
    "image-convert": 1, "image-watermark-tool": 1, "image-filters": 1, "img-to-pdf": 1,
    "img-merge": 1, "img-split": 1, "img-round": 1, "img-bg-eraser": 1,
    "img-palette": 1, "img-meme": 1, "img-meta-remover": 1, "img-dpi": 1, "img-enhance": 1,
  };
  var excelToolIds = {
    "xlsx-view": 1, "xlsx-convert": 1, "xlsx-merge": 1, "xlsx-split": 1,
    "xlsx-dedupe": 1, "xlsx-clean": 1, "xlsx-columns": 1, "xlsx-replace": 1,
    "xlsx-compare": 1, "xlsx-lookup": 1, "xlsx-pivot": 1, "xlsx-filter": 1,
    "xlsx-splitcol": 1, "xlsx-combine": 1, "xlsx-stats": 1, "xlsx-sql": 1,
    "xl-formula-viewer": 1, "xl-to-html": 1, "xl-merge-sheets": 1, "xl-split-sheets": 1, "xl-chart": 1,
  };
  var officeToolIds = {
    "word-merge": 1, "word-to-txt": 1, "word-to-md": 1, "word-to-html": 1,
    "word-extract-images": 1, "word-compare": 1, "word-strip-format": 1, "word-watermark": 1,
    "word-page-numbers": 1, "word-remove-blanks": 1, "word-compress": 1, "txt-to-word": 1, "md-to-word": 1,
    "word-split": 1, "word-template": 1, "doc-to-docx": 1, "docx-to-doc": 1,
    "ppt-to-images": 1, "images-to-pptx": 1, "ppt-extract-text": 1, "ppt-extract-images": 1,
    "ppt-remove-slides": 1, "ppt-slide-numbers": 1, "ppt-compress": 1, "ppt-info": 1, "txt-to-pptx": 1,
    "ppt-to-pptx": 1, "ppt-split": 1, "ppt-reorder": 1,
  };
  var textToolIds = {
    "txt-counter": 1, "txt-case": 1, "txt-dedupe": 1, "txt-whitespace": 1,
    "txt-diff": 1, "txt-json-fmt": 1, "txt-xml-fmt": 1, "txt-json-csv": 1,
    "txt-md-html": 1, "txt-base64": 1, "txt-url": 1, "txt-to-html": 1,
    "txt-barcode": 1, "txt-qr": 1,
  };

  var hash = window.location.hash || "";
  if (hash === "#pdf") {
    root.setAttribute("data-boot-view", "pdf");
    root.removeAttribute("data-suite");
  } else if (hash === "#image") {
    root.setAttribute("data-boot-view", "image");
    root.setAttribute("data-suite", "image");
  } else if (hash === "#excel") {
    root.setAttribute("data-boot-view", "excel");
    root.setAttribute("data-suite", "excel");
  } else if (hash === "#office") {
    root.setAttribute("data-boot-view", "office");
    root.setAttribute("data-suite", "office");
  } else if (hash === "#text") {
    root.setAttribute("data-boot-view", "text");
    root.setAttribute("data-suite", "text");
  } else if (hash.indexOf("#/") === 0 && hash.length > 2) {
    var id = hash.slice(2).trim();
    if (id) {
      root.setAttribute("data-boot-view", "tool");
      if (imageToolIds[id]) root.setAttribute("data-suite", "image");
      else if (excelToolIds[id]) root.setAttribute("data-suite", "excel");
      else if (officeToolIds[id]) root.setAttribute("data-suite", "office");
      else if (textToolIds[id]) root.setAttribute("data-suite", "text");
      else root.removeAttribute("data-suite");
    }
  }
})();
