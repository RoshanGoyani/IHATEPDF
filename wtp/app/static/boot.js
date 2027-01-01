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
    "gemini-star-remover": 1,
    "image-compress": 1,
    "image-resize": 1,
    "image-crop": 1,
    "image-convert": 1,
    "image-watermark-tool": 1,
    "image-filters": 1,
    "img-to-pdf": 1,
    "img-merge": 1,
    "img-split": 1,
    "img-round": 1,
    "img-bg-eraser": 1,
    "img-palette": 1,
    "img-meme": 1,
    "img-meta-remover": 1,
  };

  var excelToolIds = {
    "xlsx-view": 1,
    "xlsx-convert": 1,
    "xlsx-merge": 1,
    "xlsx-split": 1,
    "xlsx-dedupe": 1,
    "xlsx-clean": 1,
    "xlsx-columns": 1,
    "xlsx-replace": 1,
    "xlsx-compare": 1,
    "xlsx-lookup": 1,
    "xlsx-pivot": 1,
    "xlsx-filter": 1,
    "xlsx-splitcol": 1,
    "xlsx-combine": 1,
    "xlsx-stats": 1,
    "xlsx-sql": 1,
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
  } else if (hash.indexOf("#/") === 0 && hash.length > 2) {
    var id = hash.slice(2).trim();
    if (id) {
      root.setAttribute("data-boot-view", "tool");
      if (imageToolIds[id]) root.setAttribute("data-suite", "image");
      else if (excelToolIds[id]) root.setAttribute("data-suite", "excel");
      else root.removeAttribute("data-suite");
    }
  }
})();
