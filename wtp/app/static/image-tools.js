/* DocPress Client-Side Image Tools — 100% browser Canvas, zero uploads. */
(function () {
  "use strict";

  const FORMATS = [
    { key: "png", label: "PNG (Lossless)", short: "PNG", mime: "image/png", ext: ".png", lossy: false },
    { key: "jpg", label: "JPG", short: "JPG", mime: "image/jpeg", ext: ".jpg", lossy: true },
    { key: "webp", label: "WebP", short: "WebP", mime: "image/webp", ext: ".webp", lossy: true },
    { key: "bmp", label: "BMP (24-bit)", short: "BMP", mime: "image/bmp", ext: ".bmp", lossy: false },
    { key: "ico", label: "ICO (Favicon)", short: "ICO", mime: "image/x-icon", ext: ".ico", lossy: false },
  ];
  const FORMAT_MAP = Object.fromEntries(FORMATS.map((f) => [f.key, f]));
  const STANDARD_FORMATS = FORMATS.filter((f) => f.key !== "ico" && f.key !== "bmp");

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function baseName(filename) {
    return filename.replace(/\.[^.]+$/, "");
  }

  function outName(filename, suffix, ext) {
    return `${baseName(filename)}${suffix}${ext}`;
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => { URL.revokeObjectURL(url); resolve(im); };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not decode image.")); };
      im.src = url;
    });
  }

  function triggerDownload(filename, blob) {
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    window.DocPressToast?.success(`Saved ${filename} (${formatBytes(blob.size)}).`, "Download Complete");
  }

  function canClipboardCopy() {
    return typeof navigator.clipboard !== "undefined" && typeof window.ClipboardItem !== "undefined";
  }

  async function copyCanvasToClipboard(canvas, btn, statusEl) {
    try {
      const blob = await new Promise((res) => canvas.toBlob(res, "image/png", 1));
      if (!blob) throw new Error("Failed");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      const prev = btn.textContent;
      btn.textContent = "Copied";
      if (statusEl) { statusEl.textContent = "Copied PNG to clipboard."; statusEl.className = "it-status ok"; }
      window.setTimeout(() => { btn.textContent = prev; }, 1400);
    } catch {
      if (statusEl) { statusEl.textContent = "Clipboard copy requires HTTPS or browser permission."; statusEl.className = "it-status warn"; }
    }
  }

  // 24-bit uncompressed BMP encoder
  function canvasToBmpBlob(canvas, bgHex = "#ffffff") {
    const w = canvas.width;
    const h = canvas.height;
    const tmp = document.createElement("canvas");
    tmp.width = w;
    tmp.height = h;
    const ctx = tmp.getContext("2d");
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(canvas, 0, 0);
    const data = ctx.getImageData(0, 0, w, h).data;

    const rowBytes = Math.ceil((w * 3) / 4) * 4;
    const pixelBytes = rowBytes * h;
    const fileSize = 54 + pixelBytes;
    const buf = new ArrayBuffer(fileSize);
    const v = new DataView(buf);

    // BMP Header (14 bytes)
    v.setUint8(0, 0x42); v.setUint8(1, 0x4d);
    v.setUint32(2, fileSize, true);
    v.setUint32(10, 54, true);
    // DIB Header (40 bytes)
    v.setUint32(14, 40, true);
    v.setInt32(18, w, true);
    v.setInt32(22, -h, true); // top-down
    v.setUint16(26, 1, true);
    v.setUint16(28, 24, true);
    v.setUint32(34, pixelBytes, true);

    let off = 54;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        v.setUint8(off + x * 3, data[i + 2]);
        v.setUint8(off + x * 3 + 1, data[i + 1]);
        v.setUint8(off + x * 3 + 2, data[i]);
      }
      off += rowBytes;
    }
    return new Blob([buf], { type: "image/bmp" });
  }

  // PNG-in-ICO encoder (Windows/browser favicon compatible)
  async function canvasToIcoBlob(canvas, size = 32) {
    const dim = Math.max(16, Math.min(256, size));
    const sq = document.createElement("canvas");
    sq.width = dim;
    sq.height = dim;
    const ctx = sq.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    const scale = Math.min(dim / canvas.width, dim / canvas.height);
    const dw = canvas.width * scale;
    const dh = canvas.height * scale;
    ctx.drawImage(canvas, (dim - dw) / 2, (dim - dh) / 2, dw, dh);

    const pngBlob = await new Promise((res) => sq.toBlob(res, "image/png", 1));
    const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());
    const header = new ArrayBuffer(22);
    const v = new DataView(header);
    v.setUint16(0, 0, true); // reserved
    v.setUint16(2, 1, true); // ICO type
    v.setUint16(4, 1, true); // 1 image
    v.setUint8(6, dim === 256 ? 0 : dim);
    v.setUint8(7, dim === 256 ? 0 : dim);
    v.setUint8(8, 0);
    v.setUint8(9, 0);
    v.setUint16(10, 1, true);
    v.setUint16(12, 32, true);
    v.setUint32(14, pngBytes.length, true);
    v.setUint32(18, 22, true);
    return new Blob([header, pngBytes], { type: "image/x-icon" });
  }

  async function encodeCanvas(canvas, fmtKey, quality = 0.9, bgHex = "#ffffff", icoSize = 32) {
    const fmt = FORMAT_MAP[fmtKey] || FORMAT_MAP.png;
    if (fmt.key === "bmp") return { blob: canvasToBmpBlob(canvas, bgHex), fmt };
    if (fmt.key === "ico") return { blob: await canvasToIcoBlob(canvas, icoSize), fmt };

    let src = canvas;
    if (fmt.mime === "image/jpeg") {
      const tmp = document.createElement("canvas");
      tmp.width = canvas.width;
      tmp.height = canvas.height;
      const ctx = tmp.getContext("2d");
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, tmp.width, tmp.height);
      ctx.drawImage(canvas, 0, 0);
      src = tmp;
    }
    const blob = await new Promise((res) => src.toBlob(res, fmt.mime, fmt.lossy ? quality : 1));
    if (!blob) return { blob: null, fmt };
    const actualFmt = blob.type === "image/png" && fmt.mime !== "image/png" ? FORMAT_MAP.png : fmt;
    return { blob, fmt: actualFmt };
  }

  function makeZip(files) {
    const T = new Uint32Array(256).map((_, n) => {
      for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
      return n;
    });
    const parts = [];
    const dir = [];
    const used = new Set();
    let at = 0;
    const n4 = (v) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
    for (let [name, data] of files) {
      for (let i = 2, base = name; used.has(name); i++) name = base.replace(/(\.[^.]+)$/, `_${i}$1`);
      used.add(name);
      let c = -1;
      for (let i = 0; i < data.length; i++) c = T[(c ^ data[i]) & 255] ^ (c >>> 8);
      c = ~c >>> 0;
      const nm = new TextEncoder().encode(name);
      const head = [20, 0, 0, 8, 0, 0, 0, 0, 33, 0];
      const mid = [...head, ...n4(c), ...n4(data.length), ...n4(data.length), nm.length, 0, 0, 0];
      parts.push(new Uint8Array([80, 75, 3, 4, ...mid]), nm, data);
      dir.push(new Uint8Array([80, 75, 1, 2, 20, 0, ...mid, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...n4(at)]), nm);
      at += 30 + nm.length + data.length;
    }
    const size = dir.reduce((s, d) => s + d.length, 0);
    const n = files.length;
    return new Blob(
      [...parts, ...dir, new Uint8Array([80, 75, 5, 6, 0, 0, 0, 0, n & 255, n >> 8, n & 255, n >> 8, ...n4(size), ...n4(at), 0, 0])],
      { type: "application/zip" }
    );
  }

  function makeDropzone(accept, multiple, title, sub, pills, onFiles) {
    const drop = el("label", "sr-drop it-drop");
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.multiple = multiple;
    input.className = "sr-file-input";
    drop.appendChild(input);
    drop.appendChild(el("strong", "sr-drop-title", title));
    drop.appendChild(el("span", "sr-drop-sub", sub));
    const fmts = el("div", "select-formats sr-formats");
    pills.forEach((p) => fmts.appendChild(el("span", "fmt-pill", p)));
    drop.appendChild(fmts);

    const emit = (fl) => {
      const all = Array.from(fl || []);
      if (!all.length) return;
      const imgs = all.filter((f) => f.type.startsWith("image/") && f.size > 0);
      if (!imgs.length) {
        window.DocPressToast?.error("Please choose a valid non-empty image file (PNG, JPG, WebP, BMP).", "Invalid Image");
        return;
      }
      if (imgs.length < all.length) {
        window.DocPressToast?.info("Some non-image or empty files were skipped.", "Files Filtered");
      }
      onFiles(multiple ? imgs : [imgs[0]]);
    };
    input.addEventListener("change", (e) => { emit(e.target.files); e.target.value = ""; });
    ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("over"); }));
    ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
    drop.addEventListener("drop", (e) => emit(e.dataTransfer && e.dataTransfer.files));
    return drop;
  }

  function makeFormatSelect(list, defaultKey, label) {
    const sel = el("select", "it-select");
    sel.setAttribute("aria-label", label || "Output format");
    list.forEach((f) => {
      const o = document.createElement("option");
      o.value = f.key;
      o.textContent = f.label;
      if (f.key === defaultKey) o.selected = true;
      sel.appendChild(o);
    });
    return sel;
  }

  function makeField(labelText, control) {
    const wrap = el("div", "it-field");
    wrap.appendChild(el("label", "opt-label", labelText));
    wrap.appendChild(control);
    return wrap;
  }

  function makeSlider(labelText, min, max, step, value, unit, onInput) {
    const wrap = el("div", "it-field");
    const row = el("div", "it-slider-head");
    row.appendChild(el("label", "opt-label", labelText));
    const valEl = el("span", "it-slider-val", `${value}${unit}`);
    row.appendChild(valEl);
    const input = document.createElement("input");
    input.type = "range";
    input.className = "it-range";
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(value);
    input.addEventListener("input", () => {
      valEl.textContent = `${input.value}${unit}`;
      onInput(Number(input.value));
    });
    wrap.appendChild(row);
    wrap.appendChild(input);
    return { wrap, input, valEl, set(v) { input.value = String(v); valEl.textContent = `${v}${unit}`; } };
  }

  function makeSaveRow(defaultFmt, onSave, onCopy) {
    const wrap = el("div", "it-save-row");
    const group = el("div", "sr-save-group");
    const sel = makeFormatSelect(STANDARD_FORMATS, defaultFmt, "Output format");
    const saveBtn = el("button", "btn-action-red sr-btn-save", `Save ${(FORMAT_MAP[defaultFmt] || FORMAT_MAP.png).short}`);
    saveBtn.type = "button";
    sel.addEventListener("change", () => {
      saveBtn.textContent = `Save ${(FORMAT_MAP[sel.value] || FORMAT_MAP.png).short}`;
    });
    saveBtn.addEventListener("click", () => onSave(sel.value));
    group.appendChild(sel);
    group.appendChild(saveBtn);
    wrap.appendChild(group);

    let copyBtn = null;
    if (onCopy && canClipboardCopy()) {
      copyBtn = el("button", "btn btn-outline-sm", "Copy");
      copyBtn.type = "button";
      copyBtn.addEventListener("click", () => onCopy(copyBtn));
      wrap.appendChild(copyBtn);
    }
    return { wrap, sel, saveBtn, copyBtn };
  }

  function makeScaleCanvas(img, maxWidth) {
    const scale = maxWidth > 0 && img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(img.naturalWidth * scale));
    cv.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = cv.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    return cv;
  }

  // =========================================================================
  // 1. COMPRESS IMAGE (batch)
  // =========================================================================
  function mountCompress(root) {
    const items = [];
    const controls = el("div", "it-panel it-grid-3");
    const fmtSel = makeFormatSelect(STANDARD_FORMATS, "webp", "Compression output format");
    const maxWSel = el("select", "it-select");
    [["0", "Original width"], ["1920", "Max 1920 px"], ["1280", "Max 1280 px"], ["800", "Max 800 px"], ["640", "Max 640 px"]].forEach(([v, lbl]) => {
      const o = document.createElement("option"); o.value = v; o.textContent = lbl; maxWSel.appendChild(o);
    });
    const qual = makeSlider("Quality", 10, 100, 5, 75, "%", () => reprocessAll());
    controls.appendChild(makeField("Output format", fmtSel));
    controls.appendChild(makeField("Max width", maxWSel));
    controls.appendChild(qual.wrap);
    controls.hidden = true;

    const bar = el("div", "sr-bar");
    bar.hidden = true;
    const summary = el("p", "sr-count", "");
    const barBtns = el("div", "sr-bar-actions");
    const clearBtn = el("button", "btn btn-outline-sm", "Clear all"); clearBtn.type = "button";
    const zipBtn = el("button", "btn-action-red sr-save-all", "Save all as ZIP"); zipBtn.type = "button";
    barBtns.appendChild(clearBtn);
    barBtns.appendChild(zipBtn);
    bar.appendChild(summary);
    bar.appendChild(barBtns);

    const list = el("div", "it-batch-list");

    const drop = makeDropzone(
      "image/png,image/jpeg,image/webp,image/bmp",
      true,
      "Drop images to compress",
      "PNG, JPG, WebP or BMP · batch supported · instant preview",
      [".png", ".jpg", ".webp", "Batch ZIP"],
      async (files) => {
        controls.hidden = false;
        bar.hidden = false;
        for (const f of files) await addFile(f);
        updateSummary();
      }
    );

    function updateSummary() {
      const orig = items.reduce((s, i) => s + i.file.size, 0);
      const out = items.reduce((s, i) => s + (i.outBlob ? i.outBlob.size : 0), 0);
      bar.hidden = items.length === 0;
      controls.hidden = items.length === 0;
      zipBtn.hidden = items.length < 2;
      if (!items.length) return;
      const pct = orig > 0 ? Math.round((1 - out / orig) * 100) : 0;
      summary.textContent = `${items.length} file${items.length === 1 ? "" : "s"} · ${formatBytes(orig)} → ${formatBytes(out)} (${pct >= 0 ? `-${pct}%` : `+${Math.abs(pct)}%`})`;
    }

    async function processOne(it) {
      const maxW = Number(maxWSel.value);
      const cv = makeScaleCanvas(it.img, maxW);
      it.cv = cv;
      const fmtKey = fmtSel.value;
      qual.input.disabled = fmtKey === "png";
      const { blob, fmt } = await encodeCanvas(cv, fmtKey, Number(qual.input.value) / 100, "#ffffff");
      it.outBlob = blob;
      it.outFmt = fmt;
      if (it.thumbUrl) URL.revokeObjectURL(it.thumbUrl);
      it.thumbUrl = blob ? URL.createObjectURL(blob) : "";
      it.thumb.src = it.thumbUrl;
      const diff = it.file.size > 0 && blob ? Math.round((1 - blob.size / it.file.size) * 100) : 0;
      it.sizeInfo.textContent = `${formatBytes(it.file.size)} → ${blob ? formatBytes(blob.size) : "—"} (${cv.width}×${cv.height})`;
      it.badge.textContent = diff >= 0 ? `-${diff}%` : `+${Math.abs(diff)}%`;
      it.badge.className = `it-delta ${diff > 0 ? "good" : ""}`;
      it.dlBtn.textContent = `Save ${fmt.short}`;
    }

    async function reprocessAll() {
      for (const it of items) await processOne(it);
      updateSummary();
    }

    async function addFile(file) {
      try {
        const img = await loadImage(file);
        const card = el("div", "it-batch-card");
        const thumb = document.createElement("img");
        thumb.className = "it-thumb";
        thumb.alt = file.name;
        const info = el("div", "it-batch-info");
        const top = el("div", "it-batch-top");
        top.appendChild(el("span", "sr-name", file.name));
        const badge = el("span", "it-delta", "…");
        top.appendChild(badge);
        const sizeInfo = el("span", "it-status", "Compressing…");
        info.appendChild(top);
        info.appendChild(sizeInfo);
        const acts = el("div", "it-batch-acts");
        const dlBtn = el("button", "btn-action-red sr-btn-save", "Save"); dlBtn.type = "button";
        const rmBtn = el("button", "btn btn-outline-sm sr-btn-rm", "Remove"); rmBtn.type = "button";
        acts.appendChild(dlBtn);
        acts.appendChild(rmBtn);
        card.appendChild(thumb);
        card.appendChild(info);
        card.appendChild(acts);
        list.appendChild(card);

        const it = { file, img, card, thumb, badge, sizeInfo, dlBtn, outBlob: null, outFmt: FORMAT_MAP.webp, cv: null, thumbUrl: "" };
        items.push(it);
        dlBtn.addEventListener("click", () => {
          if (it.outBlob) triggerDownload(outName(file.name, "-compressed", it.outFmt.ext), it.outBlob);
        });
        rmBtn.addEventListener("click", () => {
          if (it.thumbUrl) URL.revokeObjectURL(it.thumbUrl);
          const idx = items.indexOf(it);
          if (idx >= 0) items.splice(idx, 1);
          card.remove();
          updateSummary();
        });
        await processOne(it);
      } catch {
        // skip unreadable files silently
      }
    }

    fmtSel.addEventListener("change", reprocessAll);
    maxWSel.addEventListener("change", reprocessAll);
    clearBtn.addEventListener("click", () => {
      while (items.length) {
        const it = items.pop();
        if (it.thumbUrl) URL.revokeObjectURL(it.thumbUrl);
        it.card.remove();
      }
      updateSummary();
    });
    zipBtn.addEventListener("click", async () => {
      if (items.length < 2) return;
      zipBtn.disabled = true;
      zipBtn.textContent = "Packing ZIP…";
      const files = [];
      for (const it of items) {
        if (it.outBlob) files.push([outName(it.file.name, "-compressed", it.outFmt.ext), new Uint8Array(await it.outBlob.arrayBuffer())]);
      }
      triggerDownload("compressed_images.zip", makeZip(files));
      zipBtn.disabled = false;
      zipBtn.textContent = "Save all as ZIP";
    });

    root.appendChild(drop);
    root.appendChild(controls);
    root.appendChild(bar);
    root.appendChild(list);
  }

  // =========================================================================
  // 2. RESIZE IMAGE
  // =========================================================================
  function mountResize(root) {
    let cur = null;
    const work = el("div", "it-workbench");
    work.hidden = true;

    const previewBox = el("div", "it-preview-box");
    const previewCv = document.createElement("canvas");
    previewCv.className = "it-canvas";
    const metaLine = el("p", "it-meta-line", "");
    previewBox.appendChild(previewCv);
    previewBox.appendChild(metaLine);

    const side = el("div", "it-side");
    const wInput = document.createElement("input"); wInput.type = "number"; wInput.min = "1"; wInput.max = "12000"; wInput.className = "it-input";
    const hInput = document.createElement("input"); hInput.type = "number"; hInput.min = "1"; hInput.max = "12000"; hInput.className = "it-input";
    const lockChk = document.createElement("input"); lockChk.type = "checkbox"; lockChk.checked = true;
    const lockLbl = el("label", "opt-check it-check");
    lockLbl.appendChild(lockChk);
    lockLbl.appendChild(el("span", "", "Lock aspect ratio"));

    const dimGrid = el("div", "it-grid-2");
    dimGrid.appendChild(makeField("Width (px)", wInput));
    dimGrid.appendChild(makeField("Height (px)", hInput));

    const pctRow = el("div", "it-chip-row");
    [25, 50, 75, 150, 200].forEach((p) => {
      const b = el("button", "it-chip", `${p}%`);
      b.type = "button";
      b.addEventListener("click", () => {
        if (!cur) return;
        wInput.value = String(Math.max(1, Math.round((cur.img.naturalWidth * p) / 100)));
        hInput.value = String(Math.max(1, Math.round((cur.img.naturalHeight * p) / 100)));
        render();
      });
      pctRow.appendChild(b);
    });

    const presetRow = el("div", "it-chip-row");
    [["Square 1080", 1080, 1080], ["HD 1920×1080", 1920, 1080], ["OG 1200×630", 1200, 630], ["Story 1080×1920", 1080, 1920]].forEach(([lbl, pw, ph]) => {
      const b = el("button", "it-chip", lbl);
      b.type = "button";
      b.addEventListener("click", () => {
        if (!cur) return;
        lockChk.checked = false;
        wInput.value = String(pw);
        hInput.value = String(ph);
        render();
      });
      presetRow.appendChild(b);
    });

    const qual = makeSlider("Quality (JPG / WebP)", 20, 100, 5, 92, "%", () => {});
    const status = el("p", "it-status", "");
    const saveUI = makeSaveRow(
      "png",
      async (fmtKey) => {
        if (!cur) return;
        const { blob, fmt } = await encodeCanvas(buildOut(), fmtKey, Number(qual.input.value) / 100);
        if (!blob) return;
        const name = outName(cur.file.name, `-${wInput.value}x${hInput.value}`, fmt.ext);
        triggerDownload(name, blob);
        status.textContent = `Saved ${name} (${formatBytes(blob.size)}).`;
        status.className = "it-status ok";
      },
      (btn) => { if (cur) copyCanvasToClipboard(buildOut(), btn, status); }
    );
    const changeBtn = el("button", "btn btn-outline-sm", "Choose another image");
    changeBtn.type = "button";

    side.appendChild(dimGrid);
    side.appendChild(lockLbl);
    side.appendChild(makeField("Scale presets", pctRow));
    side.appendChild(makeField("Size presets", presetRow));
    side.appendChild(qual.wrap);
    side.appendChild(saveUI.wrap);
    side.appendChild(status);
    side.appendChild(changeBtn);

    work.appendChild(previewBox);
    work.appendChild(side);

    function buildOut() {
      const w = Math.max(1, Math.min(12000, Number(wInput.value) || cur.img.naturalWidth));
      const h = Math.max(1, Math.min(12000, Number(hInput.value) || cur.img.naturalHeight));
      const cv = document.createElement("canvas");
      cv.width = w; cv.height = h;
      const ctx = cv.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(cur.img, 0, 0, w, h);
      return cv;
    }

    function render() {
      if (!cur) return;
      const w = Math.max(1, Number(wInput.value) || cur.img.naturalWidth);
      const h = Math.max(1, Number(hInput.value) || cur.img.naturalHeight);
      const ratio = w / h;
      const maxDisp = 560;
      const dw = ratio >= 1 ? maxDisp : Math.round(maxDisp * ratio);
      const dh = ratio >= 1 ? Math.round(maxDisp / ratio) : maxDisp;
      previewCv.width = dw; previewCv.height = dh;
      const ctx = previewCv.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(cur.img, 0, 0, dw, dh);
      metaLine.textContent = `Original: ${cur.img.naturalWidth} × ${cur.img.naturalHeight} px  →  Output: ${w} × ${h} px`;
    }

    wInput.addEventListener("input", () => {
      if (!cur) return;
      const w = Number(wInput.value);
      if (lockChk.checked && w > 0) hInput.value = String(Math.max(1, Math.round(w / (cur.img.naturalWidth / cur.img.naturalHeight))));
      render();
    });
    hInput.addEventListener("input", () => {
      if (!cur) return;
      const h = Number(hInput.value);
      if (lockChk.checked && h > 0) wInput.value = String(Math.max(1, Math.round(h * (cur.img.naturalWidth / cur.img.naturalHeight))));
      render();
    });

    const drop = makeDropzone(
      "image/png,image/jpeg,image/webp,image/bmp",
      false,
      "Drop an image to resize",
      "Resize to exact pixels, percentage, or social presets",
      [".png", ".jpg", ".webp", "Aspect lock"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          cur = { file, img };
          wInput.value = String(img.naturalWidth);
          hInput.value = String(img.naturalHeight);
          lockChk.checked = true;
          status.textContent = "";
          drop.hidden = true;
          work.hidden = false;
          render();
        } catch {
          status.textContent = "Could not load image.";
          status.className = "it-status warn";
        }
      }
    );

    changeBtn.addEventListener("click", () => {
      cur = null;
      work.hidden = true;
      drop.hidden = false;
    });

    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 3. CROP & ROTATE IMAGE (Interactive drag box)
  // =========================================================================
  function mountCrop(root) {
    let cur = null;
    let rot = 0;
    let flipH = false;
    let flipV = false;
    let aspect = 0; // 0 = free
    let crop = { x: 0.1, y: 0.1, w: 0.8, h: 0.8 }; // normalized 0..1 of transformed canvas
    let transCv = null;

    const work = el("div", "it-workbench");
    work.hidden = true;

    const previewBox = el("div", "it-preview-box");
    const stage = el("div", "it-crop-stage");
    const cv = document.createElement("canvas");
    cv.className = "it-crop-canvas";
    const overlay = el("div", "it-crop-box");
    const handles = ["nw", "ne", "sw", "se"].map((pos) => {
      const h = el("span", `it-crop-handle ${pos}`);
      h.dataset.pos = pos;
      overlay.appendChild(h);
      return h;
    });
    stage.appendChild(cv);
    stage.appendChild(overlay);
    const metaLine = el("p", "it-meta-line", "");
    previewBox.appendChild(stage);
    previewBox.appendChild(metaLine);

    const side = el("div", "it-side");
    const ratioRow = el("div", "it-chip-row");
    const ratios = [["Free", 0], ["1:1", 1], ["4:3", 4 / 3], ["16:9", 16 / 9], ["9:16", 9 / 16], ["3:2", 3 / 2]];
    const ratioBtns = ratios.map(([lbl, r]) => {
      const b = el("button", `it-chip${r === 0 ? " active" : ""}`, lbl);
      b.type = "button";
      b.addEventListener("click", () => {
        aspect = r;
        ratioBtns.forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        applyAspect();
        updateOverlay();
      });
      ratioRow.appendChild(b);
      return b;
    });

    const xfRow = el("div", "it-chip-row");
    const mkXf = (lbl, fn) => {
      const b = el("button", "it-chip", lbl); b.type = "button";
      b.addEventListener("click", () => { if (!cur) return; fn(); rebuildTransform(); });
      xfRow.appendChild(b);
    };
    mkXf("↺ 90°", () => { rot = (rot + 270) % 360; });
    mkXf("↻ 90°", () => { rot = (rot + 90) % 360; });
    mkXf("Flip H", () => { flipH = !flipH; });
    mkXf("Flip V", () => { flipV = !flipV; });
    mkXf("Reset", () => { rot = 0; flipH = false; flipV = false; crop = { x: 0.05, y: 0.05, w: 0.9, h: 0.9 }; applyAspect(); });

    const qual = makeSlider("Quality (JPG / WebP)", 20, 100, 5, 92, "%", () => {});
    const status = el("p", "it-status", "Drag the box or its corners to crop.");
    const saveUI = makeSaveRow(
      "png",
      async (fmtKey) => {
        if (!transCv) return;
        const out = buildCroppedCanvas();
        const { blob, fmt } = await encodeCanvas(out, fmtKey, Number(qual.input.value) / 100);
        if (!blob) return;
        const name = outName(cur.file.name, "-cropped", fmt.ext);
        triggerDownload(name, blob);
        status.textContent = `Saved ${name} (${out.width}×${out.height} px, ${formatBytes(blob.size)}).`;
        status.className = "it-status ok";
      },
      (btn) => { if (transCv) copyCanvasToClipboard(buildCroppedCanvas(), btn, status); }
    );
    const changeBtn = el("button", "btn btn-outline-sm", "Choose another image");
    changeBtn.type = "button";

    side.appendChild(makeField("Aspect ratio", ratioRow));
    side.appendChild(makeField("Rotate & Flip", xfRow));
    side.appendChild(qual.wrap);
    side.appendChild(saveUI.wrap);
    side.appendChild(status);
    side.appendChild(changeBtn);

    work.appendChild(previewBox);
    work.appendChild(side);

    function rebuildTransform() {
      const iw = cur.img.naturalWidth;
      const ih = cur.img.naturalHeight;
      const swap = rot === 90 || rot === 270;
      const tw = swap ? ih : iw;
      const th = swap ? iw : ih;
      transCv = document.createElement("canvas");
      transCv.width = tw;
      transCv.height = th;
      const ctx = transCv.getContext("2d");
      ctx.translate(tw / 2, th / 2);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(cur.img, -iw / 2, -ih / 2);

      const maxW = 560;
      const sc = Math.min(1, maxW / tw, 440 / th);
      cv.width = Math.max(1, Math.round(tw * sc));
      cv.height = Math.max(1, Math.round(th * sc));
      cv.getContext("2d").drawImage(transCv, 0, 0, cv.width, cv.height);
      applyAspect();
      updateOverlay();
    }

    function applyAspect() {
      if (!transCv || aspect <= 0) return;
      const tw = transCv.width;
      const th = transCv.height;
      const normRatio = aspect / (tw / th);
      let w = Math.min(0.9, crop.w);
      let h = w / normRatio;
      if (h > 0.9) { h = 0.9; w = h * normRatio; }
      const cx = crop.x + crop.w / 2;
      const cy = crop.y + crop.h / 2;
      crop.w = Math.max(0.05, Math.min(1, w));
      crop.h = Math.max(0.05, Math.min(1, h));
      crop.x = Math.max(0, Math.min(1 - crop.w, cx - crop.w / 2));
      crop.y = Math.max(0, Math.min(1 - crop.h, cy - crop.h / 2));
    }

    function updateOverlay() {
      if (!transCv) return;
      overlay.style.left = `${(crop.x * 100).toFixed(3)}%`;
      overlay.style.top = `${(crop.y * 100).toFixed(3)}%`;
      overlay.style.width = `${(crop.w * 100).toFixed(3)}%`;
      overlay.style.height = `${(crop.h * 100).toFixed(3)}%`;
      const ow = Math.max(1, Math.round(crop.w * transCv.width));
      const oh = Math.max(1, Math.round(crop.h * transCv.height));
      metaLine.textContent = `Output crop: ${ow} × ${oh} px  (rotation: ${rot}°)`;
    }

    function buildCroppedCanvas() {
      const sx = Math.round(crop.x * transCv.width);
      const sy = Math.round(crop.y * transCv.height);
      const sw = Math.max(1, Math.round(crop.w * transCv.width));
      const sh = Math.max(1, Math.round(crop.h * transCv.height));
      const out = document.createElement("canvas");
      out.width = sw; out.height = sh;
      out.getContext("2d").drawImage(transCv, sx, sy, sw, sh, 0, 0, sw, sh);
      return out;
    }

    let drag = null;
    overlay.addEventListener("pointerdown", (e) => {
      if (!transCv) return;
      e.preventDefault();
      const rc = stage.getBoundingClientRect();
      const pos = e.target.dataset && e.target.dataset.pos ? e.target.dataset.pos : "move";
      drag = { pos, sx: e.clientX, sy: e.clientY, rc, start: { ...crop } };
      overlay.setPointerCapture(e.pointerId);
    });
    overlay.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = (e.clientX - drag.sx) / drag.rc.width;
      const dy = (e.clientY - drag.sy) / drag.rc.height;
      const s = drag.start;
      const min = 0.06;
      if (drag.pos === "move") {
        crop.x = Math.max(0, Math.min(1 - s.w, s.x + dx));
        crop.y = Math.max(0, Math.min(1 - s.h, s.y + dy));
      } else {
        let l = s.x; let r = s.x + s.w; let t = s.y; let b = s.y + s.h;
        if (drag.pos.includes("w")) l = Math.max(0, Math.min(r - min, s.x + dx));
        if (drag.pos.includes("e")) r = Math.min(1, Math.max(l + min, s.x + s.w + dx));
        if (drag.pos.includes("n")) t = Math.max(0, Math.min(b - min, s.y + dy));
        if (drag.pos.includes("s")) b = Math.min(1, Math.max(t + min, s.y + s.h + dy));
        if (aspect > 0 && transCv) {
          const normRatio = aspect / (transCv.width / transCv.height);
          const nw = r - l;
          const nh = nw / normRatio;
          if (drag.pos.includes("n")) t = Math.max(0, b - nh);
          else b = Math.min(1, t + nh);
        }
        crop = { x: l, y: t, w: Math.max(min, r - l), h: Math.max(min, b - t) };
      }
      updateOverlay();
    });
    ["pointerup", "pointercancel"].forEach((ev) => overlay.addEventListener(ev, () => { drag = null; }));

    const drop = makeDropzone(
      "image/png,image/jpeg,image/webp,image/bmp",
      false,
      "Drop an image to crop & rotate",
      "Drag crop frame · lock ratio · rotate 90° · flip horizontally/vertically",
      ["Free", "1:1", "16:9", "Rotate & Flip"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          cur = { file, img };
          rot = 0; flipH = false; flipV = false;
          crop = { x: 0.08, y: 0.08, w: 0.84, h: 0.84 };
          drop.hidden = true;
          work.hidden = false;
          rebuildTransform();
        } catch {
          status.textContent = "Could not load image.";
        }
      }
    );

    changeBtn.addEventListener("click", () => { cur = null; transCv = null; work.hidden = true; drop.hidden = false; });

    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 4. IMAGE CONVERTER (PNG / JPG / WebP / BMP / ICO batch)
  // =========================================================================
  function mountConvert(root) {
    const items = [];
    const controls = el("div", "it-panel it-grid-3");
    const fmtSel = makeFormatSelect(FORMATS, "png", "Target image format");
    const qual = makeSlider("Quality (JPG / WebP)", 20, 100, 5, 92, "%", () => reprocessAll());
    const extraSel = el("select", "it-select");
    const extraWrap = makeField("Background / ICO size", extraSel);
    controls.appendChild(makeField("Convert to", fmtSel));
    controls.appendChild(qual.wrap);
    controls.appendChild(extraWrap);
    controls.hidden = true;

    function syncExtra() {
      extraSel.textContent = "";
      if (fmtSel.value === "ico") {
        extraWrap.querySelector("label").textContent = "Favicon size";
        [["32", "32 × 32 px"], ["64", "64 × 64 px"], ["256", "256 × 256 px"], ["16", "16 × 16 px"]].forEach(([v, l]) => {
          const o = document.createElement("option"); o.value = v; o.textContent = l; extraSel.appendChild(o);
        });
        extraWrap.hidden = false;
      } else if (fmtSel.value === "jpg" || fmtSel.value === "bmp") {
        extraWrap.querySelector("label").textContent = "Transparency fill";
        [["#ffffff", "White"], ["#000000", "Black"]].forEach(([v, l]) => {
          const o = document.createElement("option"); o.value = v; o.textContent = l; extraSel.appendChild(o);
        });
        extraWrap.hidden = false;
      } else {
        extraWrap.hidden = true;
      }
      qual.input.disabled = !(fmtSel.value === "jpg" || fmtSel.value === "webp");
    }

    const bar = el("div", "sr-bar");
    bar.hidden = true;
    const summary = el("p", "sr-count", "");
    const barBtns = el("div", "sr-bar-actions");
    const clearBtn = el("button", "btn btn-outline-sm", "Clear all"); clearBtn.type = "button";
    const zipBtn = el("button", "btn-action-red sr-save-all", "Save all as ZIP"); zipBtn.type = "button";
    barBtns.appendChild(clearBtn);
    barBtns.appendChild(zipBtn);
    bar.appendChild(summary);
    bar.appendChild(barBtns);

    const list = el("div", "it-batch-list");

    const drop = makeDropzone(
      "image/*",
      true,
      "Drop images to convert",
      "Convert between PNG, JPG, WebP, BMP & ICO favicon · batch ZIP",
      ["PNG", "JPG", "WebP", "BMP", "ICO"],
      async (files) => {
        syncExtra();
        controls.hidden = false;
        bar.hidden = false;
        for (const f of files) await addFile(f);
        updateSummary();
      }
    );

    function updateSummary() {
      bar.hidden = items.length === 0;
      controls.hidden = items.length === 0;
      zipBtn.hidden = items.length < 2;
      const fmt = FORMAT_MAP[fmtSel.value] || FORMAT_MAP.png;
      summary.textContent = `${items.length} file${items.length === 1 ? "" : "s"} → ${fmt.short}`;
    }

    async function processOne(it) {
      const cv = makeScaleCanvas(it.img, 0);
      const bg = fmtSel.value === "jpg" || fmtSel.value === "bmp" ? (extraSel.value || "#ffffff") : "#ffffff";
      const icoSize = fmtSel.value === "ico" ? Number(extraSel.value || 32) : 32;
      const { blob, fmt } = await encodeCanvas(cv, fmtSel.value, Number(qual.input.value) / 100, bg, icoSize);
      it.outBlob = blob;
      it.outFmt = fmt;
      const oldExt = (it.file.name.match(/\.([^.]+)$/) || ["", "img"])[1].toUpperCase();
      it.badge.textContent = `${oldExt} → ${fmt.short}`;
      it.sizeInfo.textContent = `${formatBytes(it.file.size)} → ${blob ? formatBytes(blob.size) : "—"} (${fmt.key === "ico" ? `${icoSize}×${icoSize}` : `${cv.width}×${cv.height}`})`;
      it.dlBtn.textContent = `Save ${fmt.short}`;
      if (it.thumbUrl) URL.revokeObjectURL(it.thumbUrl);
      it.thumbUrl = URL.createObjectURL(blob);
      it.thumb.src = it.thumbUrl;
    }

    async function reprocessAll() {
      for (const it of items) await processOne(it);
      updateSummary();
    }

    async function addFile(file) {
      try {
        const img = await loadImage(file);
        const card = el("div", "it-batch-card");
        const thumb = document.createElement("img"); thumb.className = "it-thumb"; thumb.alt = file.name;
        const info = el("div", "it-batch-info");
        const top = el("div", "it-batch-top");
        top.appendChild(el("span", "sr-name", file.name));
        const badge = el("span", "it-delta good", "…");
        top.appendChild(badge);
        const sizeInfo = el("span", "it-status", "Converting…");
        info.appendChild(top);
        info.appendChild(sizeInfo);
        const acts = el("div", "it-batch-acts");
        const dlBtn = el("button", "btn-action-red sr-btn-save", "Save"); dlBtn.type = "button";
        const rmBtn = el("button", "btn btn-outline-sm sr-btn-rm", "Remove"); rmBtn.type = "button";
        acts.appendChild(dlBtn); acts.appendChild(rmBtn);
        card.appendChild(thumb); card.appendChild(info); card.appendChild(acts);
        list.appendChild(card);

        const it = { file, img, card, thumb, badge, sizeInfo, dlBtn, outBlob: null, outFmt: FORMAT_MAP.png, thumbUrl: "" };
        items.push(it);
        dlBtn.addEventListener("click", () => {
          if (it.outBlob) triggerDownload(outName(file.name, "", it.outFmt.ext), it.outBlob);
        });
        rmBtn.addEventListener("click", () => {
          if (it.thumbUrl) URL.revokeObjectURL(it.thumbUrl);
          const idx = items.indexOf(it);
          if (idx >= 0) items.splice(idx, 1);
          card.remove();
          updateSummary();
        });
        await processOne(it);
      } catch {
        // skip unreadable
      }
    }

    fmtSel.addEventListener("change", () => { syncExtra(); reprocessAll(); });
    extraSel.addEventListener("change", reprocessAll);
    clearBtn.addEventListener("click", () => {
      while (items.length) {
        const it = items.pop();
        if (it.thumbUrl) URL.revokeObjectURL(it.thumbUrl);
        it.card.remove();
      }
      updateSummary();
    });
    zipBtn.addEventListener("click", async () => {
      if (items.length < 2) return;
      zipBtn.disabled = true;
      zipBtn.textContent = "Packing ZIP…";
      const files = [];
      for (const it of items) {
        if (it.outBlob) files.push([outName(it.file.name, "", it.outFmt.ext), new Uint8Array(await it.outBlob.arrayBuffer())]);
      }
      triggerDownload(`converted_${fmtSel.value}.zip`, makeZip(files));
      zipBtn.disabled = false;
      zipBtn.textContent = "Save all as ZIP";
    });

    root.appendChild(drop);
    root.appendChild(controls);
    root.appendChild(bar);
    root.appendChild(list);
  }

  // =========================================================================
  // 5. IMAGE WATERMARK (Live Text Stamp / Tiled Grid)
  // =========================================================================
  function mountWatermark(root) {
    let cur = null;
    const work = el("div", "it-workbench");
    work.hidden = true;

    const previewBox = el("div", "it-preview-box");
    const cv = document.createElement("canvas"); cv.className = "it-canvas";
    previewBox.appendChild(cv);

    const side = el("div", "it-side");
    const textInput = document.createElement("input");
    textInput.type = "text";
    textInput.className = "it-input";
    textInput.value = "© DocPress";
    textInput.placeholder = "Enter watermark text…";

    const layoutSel = el("select", "it-select");
    [["tiled", "Tiled grid"], ["center", "Center"], ["br", "Bottom right"], ["bl", "Bottom left"], ["tr", "Top right"], ["tl", "Top left"]].forEach(([v, l]) => {
      const o = document.createElement("option"); o.value = v; o.textContent = l; layoutSel.appendChild(o);
    });

    const colorSel = el("select", "it-select");
    [["#ffffff", "White"], ["#161412", "Ink Black"], ["#d83a2e", "Vermilion Red"]].forEach(([v, l]) => {
      const o = document.createElement("option"); o.value = v; o.textContent = l; colorSel.appendChild(o);
    });

    const sizeSl = makeSlider("Text size", 14, 140, 2, 42, " px", () => render());
    const opSl = makeSlider("Opacity", 5, 100, 5, 35, "%", () => render());
    const angSl = makeSlider("Angle", -45, 45, 5, -25, "°", () => render());

    const status = el("p", "it-status", "");
    const saveUI = makeSaveRow(
      "png",
      async (fmtKey) => {
        if (!cur) return;
        const out = drawWatermark(cur.img.naturalWidth, cur.img.naturalHeight);
        const { blob, fmt } = await encodeCanvas(out, fmtKey, 0.92);
        if (!blob) return;
        const name = outName(cur.file.name, "-watermarked", fmt.ext);
        triggerDownload(name, blob);
        status.textContent = `Saved ${name} (${formatBytes(blob.size)}).`;
        status.className = "it-status ok";
      },
      (btn) => { if (cur) copyCanvasToClipboard(drawWatermark(cur.img.naturalWidth, cur.img.naturalHeight), btn, status); }
    );
    const changeBtn = el("button", "btn btn-outline-sm", "Choose another image");
    changeBtn.type = "button";

    const two = el("div", "it-grid-2");
    two.appendChild(makeField("Layout", layoutSel));
    two.appendChild(makeField("Color", colorSel));

    side.appendChild(makeField("Watermark text", textInput));
    side.appendChild(two);
    side.appendChild(sizeSl.wrap);
    side.appendChild(opSl.wrap);
    side.appendChild(angSl.wrap);
    side.appendChild(saveUI.wrap);
    side.appendChild(status);
    side.appendChild(changeBtn);

    work.appendChild(previewBox);
    work.appendChild(side);

    function drawWatermark(w, h) {
      const out = document.createElement("canvas");
      out.width = w; out.height = h;
      const ctx = out.getContext("2d");
      ctx.drawImage(cur.img, 0, 0, w, h);

      const txt = textInput.value || "";
      if (!txt) return out;
      const scale = w / Math.max(1, cur.img.naturalWidth);
      const fs = Math.max(10, Math.round(Number(sizeSl.input.value) * (w > 1200 ? w / 1000 : 1) * (scale < 1 ? 1 : 1)));
      const rad = (Number(angSl.input.value) * Math.PI) / 180;
      ctx.save();
      ctx.globalAlpha = Number(opSl.input.value) / 100;
      ctx.fillStyle = colorSel.value;
      ctx.font = `700 ${fs}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const mode = layoutSel.value;
      if (mode === "tiled") {
        const stepX = Math.max(fs * 4.5, ctx.measureText(txt).width + fs * 1.6);
        const stepY = Math.max(fs * 3.2, 80);
        for (let y = -h; y < h * 2; y += stepY) {
          for (let x = -w; x < w * 2; x += stepX) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rad);
            ctx.fillText(txt, 0, 0);
            ctx.restore();
          }
        }
      } else {
        const pad = Math.max(24, fs * 1.2);
        let x = w / 2; let y = h / 2;
        if (mode === "br") { x = w - pad; y = h - pad; ctx.textAlign = "right"; }
        else if (mode === "bl") { x = pad; y = h - pad; ctx.textAlign = "left"; }
        else if (mode === "tr") { x = w - pad; y = pad; ctx.textAlign = "right"; }
        else if (mode === "tl") { x = pad; y = pad; ctx.textAlign = "left"; }
        ctx.translate(x, y);
        ctx.rotate(rad);
        ctx.fillText(txt, 0, 0);
      }
      ctx.restore();
      return out;
    }

    function render() {
      if (!cur) return;
      const out = drawWatermark(cur.img.naturalWidth, cur.img.naturalHeight);
      const maxW = 580;
      const sc = Math.min(1, maxW / out.width);
      cv.width = Math.max(1, Math.round(out.width * sc));
      cv.height = Math.max(1, Math.round(out.height * sc));
      cv.getContext("2d").drawImage(out, 0, 0, cv.width, cv.height);
    }

    [textInput, layoutSel, colorSel].forEach((n) => n.addEventListener("input", render));

    const drop = makeDropzone(
      "image/png,image/jpeg,image/webp,image/bmp",
      false,
      "Drop an image to watermark",
      "Stamp custom text or tiled grid · live preview · PNG / JPG / WebP",
      ["Text stamp", "Tiled grid", "Opacity"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          cur = { file, img };
          status.textContent = "";
          drop.hidden = true;
          work.hidden = false;
          render();
        } catch {
          status.textContent = "Could not load image.";
        }
      }
    );

    changeBtn.addEventListener("click", () => { cur = null; work.hidden = true; drop.hidden = false; });

    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 6. BLUR & FILTERS (Live Canvas adjustments + Before/After hold)
  // =========================================================================
  function mountFilters(root) {
    let cur = null;
    const state = { brightness: 100, contrast: 100, saturate: 100, blur: 0, grayscale: 0, sepia: 0, invert: 0 };

    const PRESETS = [
      { lbl: "Original", vals: { brightness: 100, contrast: 100, saturate: 100, blur: 0, grayscale: 0, sepia: 0, invert: 0 } },
      { lbl: "B&W", vals: { brightness: 102, contrast: 120, saturate: 0, blur: 0, grayscale: 100, sepia: 0, invert: 0 } },
      { lbl: "Warm", vals: { brightness: 105, contrast: 106, saturate: 125, blur: 0, grayscale: 0, sepia: 25, invert: 0 } },
      { lbl: "Vintage", vals: { brightness: 98, contrast: 92, saturate: 78, blur: 0, grayscale: 10, sepia: 55, invert: 0 } },
      { lbl: "Punch", vals: { brightness: 104, contrast: 128, saturate: 138, blur: 0, grayscale: 0, sepia: 0, invert: 0 } },
      { lbl: "Soft Blur", vals: { brightness: 102, contrast: 100, saturate: 100, blur: 6, grayscale: 0, sepia: 0, invert: 0 } },
      { lbl: "Invert", vals: { brightness: 100, contrast: 100, saturate: 100, blur: 0, grayscale: 0, sepia: 0, invert: 100 } },
    ];

    const work = el("div", "it-workbench");
    work.hidden = true;

    const previewBox = el("div", "it-preview-box");
    const cvWrap = el("div", "it-filter-wrap");
    const cv = document.createElement("canvas"); cv.className = "it-canvas";
    const tag = el("span", "sr-tag", "Press & hold for Before");
    cvWrap.appendChild(cv);
    cvWrap.appendChild(tag);
    previewBox.appendChild(cvWrap);

    const side = el("div", "it-side");
    const presetRow = el("div", "it-chip-row");
    const sliders = {};

    function applyFilterString() {
      return `brightness(${state.brightness}%) contrast(${state.contrast}%) saturate(${state.saturate}%) blur(${state.blur}px) grayscale(${state.grayscale}%) sepia(${state.sepia}%) invert(${state.invert}%)`;
    }

    function drawFiltered(targetCv, w, h, withFilter) {
      targetCv.width = w; targetCv.height = h;
      const ctx = targetCv.getContext("2d");
      ctx.filter = withFilter ? applyFilterString() : "none";
      ctx.drawImage(cur.img, 0, 0, w, h);
      ctx.filter = "none";
    }

    function render(showOriginal = false) {
      if (!cur) return;
      const maxW = 580;
      const sc = Math.min(1, maxW / cur.img.naturalWidth);
      drawFiltered(cv, Math.max(1, Math.round(cur.img.naturalWidth * sc)), Math.max(1, Math.round(cur.img.naturalHeight * sc)), !showOriginal);
    }

    PRESETS.forEach((p) => {
      const b = el("button", "it-chip", p.lbl); b.type = "button";
      b.addEventListener("click", () => {
        Object.assign(state, p.vals);
        Object.keys(sliders).forEach((k) => sliders[k].set(state[k]));
        render(false);
      });
      presetRow.appendChild(b);
    });

    sliders.brightness = makeSlider("Brightness", 30, 200, 2, 100, "%", (v) => { state.brightness = v; render(); });
    sliders.contrast = makeSlider("Contrast", 30, 200, 2, 100, "%", (v) => { state.contrast = v; render(); });
    sliders.saturate = makeSlider("Saturation", 0, 220, 2, 100, "%", (v) => { state.saturate = v; render(); });
    sliders.blur = makeSlider("Blur", 0, 24, 1, 0, " px", (v) => { state.blur = v; render(); });
    sliders.grayscale = makeSlider("Grayscale", 0, 100, 5, 0, "%", (v) => { state.grayscale = v; render(); });
    sliders.sepia = makeSlider("Sepia", 0, 100, 5, 0, "%", (v) => { state.sepia = v; render(); });
    sliders.invert = makeSlider("Invert", 0, 100, 5, 0, "%", (v) => { state.invert = v; render(); });

    const status = el("p", "it-status", "");
    const saveUI = makeSaveRow(
      "png",
      async (fmtKey) => {
        if (!cur) return;
        const out = document.createElement("canvas");
        drawFiltered(out, cur.img.naturalWidth, cur.img.naturalHeight, true);
        const { blob, fmt } = await encodeCanvas(out, fmtKey, 0.92);
        if (!blob) return;
        const name = outName(cur.file.name, "-filtered", fmt.ext);
        triggerDownload(name, blob);
        status.textContent = `Saved ${name} (${formatBytes(blob.size)}).`;
        status.className = "it-status ok";
      },
      (btn) => {
        if (!cur) return;
        const out = document.createElement("canvas");
        drawFiltered(out, cur.img.naturalWidth, cur.img.naturalHeight, true);
        copyCanvasToClipboard(out, btn, status);
      }
    );
    const changeBtn = el("button", "btn btn-outline-sm", "Choose another image");
    changeBtn.type = "button";

    side.appendChild(makeField("Presets", presetRow));
    Object.values(sliders).forEach((s) => side.appendChild(s.wrap));
    side.appendChild(saveUI.wrap);
    side.appendChild(status);
    side.appendChild(changeBtn);

    work.appendChild(previewBox);
    work.appendChild(side);

    cvWrap.addEventListener("pointerdown", () => { if (cur) { render(true); tag.textContent = "Original"; } });
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) =>
      cvWrap.addEventListener(ev, () => { if (cur) { render(false); tag.textContent = "Press & hold for Before"; } })
    );

    const drop = makeDropzone(
      "image/png,image/jpeg,image/webp,image/bmp",
      false,
      "Drop an image to adjust or blur",
      "Brightness, contrast, saturation, blur, B&W, sepia & presets",
      ["Live preview", "Blur", "B&W & Vintage"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          cur = { file, img };
          Object.assign(state, PRESETS[0].vals);
          Object.keys(sliders).forEach((k) => sliders[k].set(state[k]));
          status.textContent = "";
          drop.hidden = true;
          work.hidden = false;
          render(false);
        } catch {
          status.textContent = "Could not load image.";
        }
      }
    );

    changeBtn.addEventListener("click", () => { cur = null; work.hidden = true; drop.hidden = false; });

    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 7. IMAGE TO PDF (pure client-side PDF-1.4, one JPEG per page)
  // =========================================================================
  async function buildPdfBlobFromCanvases(entries, pageMode, margin) {
    const enc = new TextEncoder();
    const parts = [];
    const offsets = [];
    let length = 0;
    const add = (x) => {
      const b = typeof x === "string" ? enc.encode(x) : x;
      parts.push(b);
      length += b.length;
    };
    const obj = (id, head, stream) => {
      offsets[id] = length;
      add(`${id} 0 obj\n${head}\n`);
      if (stream) {
        add("stream\n");
        add(stream);
        add("\nendstream\n");
      }
      add("endobj\n");
    };
    add("%PDF-1.4\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(2, `<< /Type /Pages /Count ${entries.length} /Kids [${entries.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`);
    for (let i = 0; i < entries.length; i++) {
      const src = entries[i].cv;
      const c = document.createElement("canvas");
      c.width = src.width;
      c.height = src.height;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(src, 0, 0);
      const jpgBlob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.92));
      const jpg = new Uint8Array(await jpgBlob.arrayBuffer());
      let pw = c.width * 0.75 + margin * 2;
      let ph = c.height * 0.75 + margin * 2;
      if (pageMode === "a4") [pw, ph] = c.width > c.height ? [842, 595] : [595, 842];
      else if (pageMode === "letter") [pw, ph] = c.width > c.height ? [792, 612] : [612, 792];
      const k = Math.min((pw - margin * 2) / c.width, (ph - margin * 2) / c.height);
      const w = c.width * k;
      const h = c.height * k;
      const id = 3 + i * 3;
      const drawCmd = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((pw - w) / 2).toFixed(2)} ${((ph - h) / 2).toFixed(2)} cm /I Do Q`;
      obj(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw.toFixed(2)} ${ph.toFixed(2)}] /Resources << /XObject << /I ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
      obj(id + 1, `<< /Length ${drawCmd.length} >>`, drawCmd);
      obj(id + 2, `<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>`, jpg);
    }
    const xref = length;
    const count = offsets.length;
    add(`xref\n0 ${count}\n0000000000 65535 f \n`);
    for (let i = 1; i < count; i++) add(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
    add(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: "application/pdf" });
  }

  function mountImgToPdf(root) {
    const items = [];
    const controls = el("div", "it-panel it-grid-3");
    const pageSel = el("select", "it-select");
    [["fit", "Fit to image"], ["a4", "A4"], ["letter", "US Letter"]].forEach(([v, l]) => {
      const o = document.createElement("option"); o.value = v; o.textContent = l; pageSel.appendChild(o);
    });
    const marginSel = el("select", "it-select");
    [["0", "None (0 pt)"], ["20", "Small (20 pt)"], ["50", "Large (50 pt)"]].forEach(([v, l]) => {
      const o = document.createElement("option"); o.value = v; o.textContent = l; marginSel.appendChild(o);
    });
    const dlBtn = el("button", "btn-action-red it-full-btn", "Download PDF");
    dlBtn.type = "button";
    dlBtn.disabled = true;
    controls.appendChild(makeField("Page size", pageSel));
    controls.appendChild(makeField("Margin", marginSel));
    controls.appendChild(makeField("Export", dlBtn));
    controls.hidden = true;

    const status = el("p", "it-status", "");
    const list = el("div", "it-batch-list");

    const drop = makeDropzone(
      "image/png,image/jpeg,image/webp,image/bmp",
      true,
      "Drop images to turn into a PDF",
      "One image per page · reorder pages · zero upload",
      [".png", ".jpg", ".webp", "Client PDF"],
      async (files) => {
        for (const f of files) {
          try {
            const img = await loadImage(f);
            const cv = makeScaleCanvas(img, 3600);
            const url = URL.createObjectURL(f);
            items.push({ file: f, img, cv, url });
          } catch {
            // skip unreadable
          }
        }
        renderList();
      }
    );

    function renderList() {
      list.textContent = "";
      controls.hidden = items.length === 0;
      dlBtn.disabled = items.length === 0;
      items.forEach((it, idx) => {
        const card = el("div", "it-batch-card");
        const thumb = document.createElement("img");
        thumb.className = "it-thumb";
        thumb.src = it.url;
        thumb.alt = it.file.name;
        const info = el("div", "it-batch-info");
        const top = el("div", "it-batch-top");
        top.appendChild(el("span", "sr-name", it.file.name));
        top.appendChild(el("span", "it-delta good", `Page ${idx + 1}`));
        info.appendChild(top);
        info.appendChild(el("span", "it-status", `${it.cv.width} × ${it.cv.height} px · ${formatBytes(it.file.size)}`));
        const acts = el("div", "it-batch-acts");
        if (idx > 0) {
          const up = el("button", "btn btn-outline-sm", "↑");
          up.type = "button"; up.setAttribute("aria-label", "Move up");
          up.addEventListener("click", () => { [items[idx - 1], items[idx]] = [items[idx], items[idx - 1]]; renderList(); });
          acts.appendChild(up);
        }
        const rm = el("button", "btn btn-outline-sm sr-btn-rm", "Remove");
        rm.type = "button";
        rm.addEventListener("click", () => { URL.revokeObjectURL(it.url); items.splice(idx, 1); renderList(); });
        acts.appendChild(rm);
        card.appendChild(thumb); card.appendChild(info); card.appendChild(acts);
        list.appendChild(card);
      });
    }

    dlBtn.addEventListener("click", async () => {
      if (!items.length) return;
      dlBtn.disabled = true;
      dlBtn.textContent = "Building PDF…";
      try {
        const blob = await buildPdfBlobFromCanvases(items, pageSel.value, Number(marginSel.value));
        triggerDownload("images.pdf", blob);
        status.textContent = `Saved images.pdf (${items.length} page${items.length === 1 ? "" : "s"}, ${formatBytes(blob.size)}).`;
        status.className = "it-status ok";
      } catch {
        status.textContent = "Could not build PDF. Try smaller images.";
        status.className = "it-status warn";
      } finally {
        dlBtn.disabled = items.length === 0;
        dlBtn.textContent = "Download PDF";
      }
    });

    root.appendChild(drop);
    root.appendChild(controls);
    root.appendChild(status);
    root.appendChild(list);
  }

  // =========================================================================
  // 8. MERGE IMAGES (Side by side / Stacked / Grid)
  // =========================================================================
  function mountMerge(root) {
    const items = [];
    const work = el("div", "it-workbench");
    work.hidden = true;

    const previewBox = el("div", "it-preview-box");
    const cv = document.createElement("canvas"); cv.className = "it-canvas";
    const metaLine = el("p", "it-meta-line", "");
    previewBox.appendChild(cv);
    previewBox.appendChild(metaLine);

    const side = el("div", "it-side");
    const layoutSel = el("select", "it-select");
    [["row", "Side by side"], ["col", "Stacked vertically"], ["grid", "Auto grid"]].forEach(([v, l]) => {
      const o = document.createElement("option"); o.value = v; o.textContent = l; layoutSel.appendChild(o);
    });
    const gapSl = makeSlider("Gap", 0, 80, 2, 12, " px", () => render());
    const bgInput = document.createElement("input");
    bgInput.type = "color";
    bgInput.className = "it-color-input";
    bgInput.value = "#ffffff";
    const orderList = el("div", "it-mini-list");

    const status = el("p", "it-status", "");
    const saveUI = makeSaveRow(
      "png",
      async (fmtKey) => {
        if (!items.length) return;
        const out = buildMerged();
        const { blob, fmt } = await encodeCanvas(out, fmtKey, 0.92, bgInput.value);
        if (!blob) return;
        triggerDownload(`merged${fmt.ext}`, blob);
        status.textContent = `Saved merged${fmt.ext} (${out.width}×${out.height} px, ${formatBytes(blob.size)}).`;
        status.className = "it-status ok";
      },
      (btn) => { if (items.length) copyCanvasToClipboard(buildMerged(), btn, status); }
    );
    const clearBtn = el("button", "btn btn-outline-sm", "Clear all");
    clearBtn.type = "button";

    const topRow = el("div", "it-grid-2");
    topRow.appendChild(makeField("Layout", layoutSel));
    topRow.appendChild(makeField("Background", bgInput));

    side.appendChild(topRow);
    side.appendChild(gapSl.wrap);
    side.appendChild(makeField("Order", orderList));
    side.appendChild(saveUI.wrap);
    side.appendChild(status);
    side.appendChild(clearBtn);

    work.appendChild(previewBox);
    work.appendChild(side);

    function buildMerged() {
      const n = items.length;
      const layout = layoutSel.value;
      const cols = layout === "row" ? n : layout === "col" ? 1 : Math.ceil(Math.sqrt(n));
      const rows = Math.ceil(n / cols);
      const gap = Number(gapSl.input.value);
      const first = items[0].cv;
      let cw = first.width;
      let ch = first.height;
      const k = Math.min(1, 5000 / Math.max(1, cols * cw), 5000 / Math.max(1, rows * ch));
      cw *= k; ch *= k;
      const out = document.createElement("canvas");
      out.width = Math.max(1, Math.round(cols * cw + gap * (cols + 1)));
      out.height = Math.max(1, Math.round(rows * ch + gap * (rows + 1)));
      const ctx = out.getContext("2d");
      ctx.fillStyle = bgInput.value;
      ctx.fillRect(0, 0, out.width, out.height);
      items.forEach(({ cv: c }, i) => {
        const s = Math.min(cw / c.width, ch / c.height);
        const dx = gap + (i % cols) * (cw + gap) + (cw - c.width * s) / 2;
        const dy = gap + Math.floor(i / cols) * (ch + gap) + (ch - c.height * s) / 2;
        ctx.drawImage(c, dx, dy, c.width * s, c.height * s);
      });
      return out;
    }

    function render() {
      work.hidden = items.length === 0;
      orderList.textContent = "";
      if (!items.length) return;
      items.forEach((it, idx) => {
        const row = el("div", "it-mini-row");
        row.appendChild(el("span", "sr-name", `${idx + 1}. ${it.file.name}`));
        const btns = el("div", "it-mini-btns");
        if (idx > 0) {
          const up = el("button", "it-chip", "↑"); up.type = "button";
          up.addEventListener("click", () => { [items[idx - 1], items[idx]] = [items[idx], items[idx - 1]]; render(); });
          btns.appendChild(up);
        }
        const rm = el("button", "it-chip", "×"); rm.type = "button";
        rm.addEventListener("click", () => { items.splice(idx, 1); render(); });
        btns.appendChild(rm);
        row.appendChild(btns);
        orderList.appendChild(row);
      });
      const out = buildMerged();
      const sc = Math.min(1, 580 / out.width, 460 / out.height);
      cv.width = Math.max(1, Math.round(out.width * sc));
      cv.height = Math.max(1, Math.round(out.height * sc));
      cv.getContext("2d").drawImage(out, 0, 0, cv.width, cv.height);
      metaLine.textContent = `${items.length} images merged → ${out.width} × ${out.height} px`;
    }

    const drop = makeDropzone(
      "image/*",
      true,
      "Drop images to merge",
      "Side by side, stacked, or grid · reorder easily · custom gap & background",
      ["Row", "Column", "Grid"],
      async (files) => {
        for (const f of files) {
          try {
            const img = await loadImage(f);
            items.push({ file: f, img, cv: makeScaleCanvas(img, 2400) });
          } catch {
            // skip
          }
        }
        render();
      }
    );

    layoutSel.addEventListener("change", render);
    bgInput.addEventListener("input", render);
    clearBtn.addEventListener("click", () => { items.length = 0; render(); });

    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 9. SPLIT IMAGE (Rows × Cols grid → ZIP)
  // =========================================================================
  function mountSplit(root) {
    let cur = null;
    const work = el("div", "it-workbench");
    work.hidden = true;

    const previewBox = el("div", "it-preview-box");
    const cv = document.createElement("canvas"); cv.className = "it-canvas";
    const metaLine = el("p", "it-meta-line", "");
    previewBox.appendChild(cv);
    previewBox.appendChild(metaLine);

    const side = el("div", "it-side");
    const rowsIn = document.createElement("input"); rowsIn.type = "number"; rowsIn.min = "1"; rowsIn.max = "10"; rowsIn.value = "3"; rowsIn.className = "it-input";
    const colsIn = document.createElement("input"); colsIn.type = "number"; colsIn.min = "1"; colsIn.max = "10"; colsIn.value = "3"; colsIn.className = "it-input";
    const grid2 = el("div", "it-grid-2");
    grid2.appendChild(makeField("Rows", rowsIn));
    grid2.appendChild(makeField("Columns", colsIn));

    const presetRow = el("div", "it-chip-row");
    [["1×2", 1, 2], ["2×1", 2, 1], ["2×2", 2, 2], ["3×3 (IG)", 3, 3], ["1×3 Carousel", 1, 3]].forEach(([lbl, r, c]) => {
      const b = el("button", "it-chip", lbl); b.type = "button";
      b.addEventListener("click", () => { rowsIn.value = String(r); colsIn.value = String(c); render(); });
      presetRow.appendChild(b);
    });

    const fmtSel = makeFormatSelect(STANDARD_FORMATS, "png", "Piece format");
    const zipBtn = el("button", "btn-action-red it-full-btn", "Download ZIP");
    zipBtn.type = "button";
    const status = el("p", "it-status", "");
    const changeBtn = el("button", "btn btn-outline-sm", "Choose another image");
    changeBtn.type = "button";

    side.appendChild(grid2);
    side.appendChild(makeField("Quick presets", presetRow));
    side.appendChild(makeField("Piece format", fmtSel));
    side.appendChild(zipBtn);
    side.appendChild(status);
    side.appendChild(changeBtn);

    work.appendChild(previewBox);
    work.appendChild(side);

    function dims() {
      return {
        r: Math.min(10, Math.max(1, Math.round(Number(rowsIn.value) || 1))),
        k: Math.min(10, Math.max(1, Math.round(Number(colsIn.value) || 1))),
      };
    }

    function render() {
      if (!cur) return;
      const { r, k } = dims();
      const c = cur.cv;
      const sc = Math.min(1, 580 / c.width, 460 / c.height);
      cv.width = Math.max(1, Math.round(c.width * sc));
      cv.height = Math.max(1, Math.round(c.height * sc));
      const ctx = cv.getContext("2d");
      ctx.drawImage(c, 0, 0, cv.width, cv.height);
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#1e60d5";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 1; i < k; i++) { const x = (cv.width * i) / k; ctx.moveTo(x, 0); ctx.lineTo(x, cv.height); }
      for (let i = 1; i < r; i++) { const y = (cv.height * i) / r; ctx.moveTo(0, y); ctx.lineTo(cv.width, y); }
      ctx.stroke();
      metaLine.textContent = `${r * k} pieces · each ~${Math.round(c.width / k)} × ${Math.round(c.height / r)} px`;
    }

    zipBtn.addEventListener("click", async () => {
      if (!cur) return;
      const { r, k } = dims();
      zipBtn.disabled = true;
      zipBtn.textContent = "Cutting & packing…";
      try {
        const files = [];
        const c = cur.cv;
        for (let i = 0; i < r; i++) {
          for (let j = 0; j < k; j++) {
            const sx = Math.round((c.width * j) / k);
            const sy = Math.round((c.height * i) / r);
            const pw = Math.max(1, Math.round((c.width * (j + 1)) / k) - sx);
            const ph = Math.max(1, Math.round((c.height * (i + 1)) / r) - sy);
            const piece = document.createElement("canvas");
            piece.width = pw; piece.height = ph;
            piece.getContext("2d").drawImage(c, -sx, -sy);
            const { blob, fmt } = await encodeCanvas(piece, fmtSel.value, 0.92);
            if (blob) files.push([`${baseName(cur.file.name)}-${i + 1}-${j + 1}${fmt.ext}`, new Uint8Array(await blob.arrayBuffer())]);
          }
        }
        const z = makeZip(files);
        triggerDownload(`${baseName(cur.file.name)}-pieces.zip`, z);
        status.textContent = `Saved ${files.length} pieces in ZIP (${formatBytes(z.size)}).`;
        status.className = "it-status ok";
      } finally {
        zipBtn.disabled = false;
        zipBtn.textContent = "Download ZIP";
      }
    });

    rowsIn.addEventListener("input", render);
    colsIn.addEventListener("input", render);
    changeBtn.addEventListener("click", () => { cur = null; work.hidden = true; drop.hidden = false; });

    const drop = makeDropzone(
      "image/*",
      false,
      "Drop an image to split into a grid",
      "Cut into rows × columns for Instagram grids & carousels · exports ZIP",
      ["2×2", "3×3", "Carousel", "ZIP"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          cur = { file, img, cv: makeScaleCanvas(img, 0) };
          status.textContent = "";
          drop.hidden = true;
          work.hidden = false;
          render();
        } catch {
          status.textContent = "Could not load image.";
        }
      }
    );

    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 10. ROUND & CIRCLE CROP (Avatar / Rounded corners)
  // =========================================================================
  function mountRound(root) {
    let cur = null;
    const work = el("div", "it-workbench");
    work.hidden = true;

    const previewBox = el("div", "it-preview-box");
    const cv = document.createElement("canvas"); cv.className = "it-canvas it-checker";
    const metaLine = el("p", "it-meta-line", "");
    previewBox.appendChild(cv);
    previewBox.appendChild(metaLine);

    const side = el("div", "it-side");
    const shapeSel = el("select", "it-select");
    [["circle", "Circle (avatar)"], ["rounded", "Rounded corners"]].forEach(([v, l]) => {
      const o = document.createElement("option"); o.value = v; o.textContent = l; shapeSel.appendChild(o);
    });
    const radSl = makeSlider("Corner radius", 0, 50, 1, 18, "%", () => render());
    const status = el("p", "it-status", "PNG and WebP keep transparent corners.");
    const saveUI = makeSaveRow(
      "png",
      async (fmtKey) => {
        if (!cur) return;
        const out = buildRounded();
        const { blob, fmt } = await encodeCanvas(out, fmtKey, 0.92, "#ffffff");
        if (!blob) return;
        const name = outName(cur.file.name, "-round", fmt.ext);
        triggerDownload(name, blob);
        status.textContent = `Saved ${name} (${formatBytes(blob.size)}).`;
        status.className = "it-status ok";
      },
      (btn) => { if (cur) copyCanvasToClipboard(buildRounded(), btn, status); }
    );
    const changeBtn = el("button", "btn btn-outline-sm", "Choose another image");
    changeBtn.type = "button";

    side.appendChild(makeField("Shape", shapeSel));
    side.appendChild(radSl.wrap);
    side.appendChild(saveUI.wrap);
    side.appendChild(status);
    side.appendChild(changeBtn);

    work.appendChild(previewBox);
    work.appendChild(side);

    function buildRounded() {
      const c = cur.cv;
      const circle = shapeSel.value === "circle";
      const sideLen = Math.min(c.width, c.height);
      const w = circle ? sideLen : c.width;
      const h = circle ? sideLen : c.height;
      const r = circle ? sideLen / 2 : (sideLen * Number(radSl.input.value)) / 100;
      const out = document.createElement("canvas");
      out.width = w; out.height = h;
      const ctx = out.getContext("2d");
      ctx.beginPath();
      ctx.moveTo(r, 0);
      ctx.arcTo(w, 0, w, h, r);
      ctx.arcTo(w, h, 0, h, r);
      ctx.arcTo(0, h, 0, 0, r);
      ctx.arcTo(0, 0, w, 0, r);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(c, (w - c.width) / 2, (h - c.height) / 2);
      return out;
    }

    function render() {
      if (!cur) return;
      radSl.input.disabled = shapeSel.value === "circle";
      const out = buildRounded();
      const sc = Math.min(1, 520 / out.width, 440 / out.height);
      cv.width = Math.max(1, Math.round(out.width * sc));
      cv.height = Math.max(1, Math.round(out.height * sc));
      cv.getContext("2d").drawImage(out, 0, 0, cv.width, cv.height);
      metaLine.textContent = `${out.width} × ${out.height} px · transparent corners`;
    }

    shapeSel.addEventListener("change", render);
    changeBtn.addEventListener("click", () => { cur = null; work.hidden = true; drop.hidden = false; });

    const drop = makeDropzone(
      "image/*",
      false,
      "Drop an image to round or circle-crop",
      "Create circular avatars or rounded-corner cards with transparency",
      ["Circle", "Rounded", "Transparent PNG"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          cur = { file, img, cv: makeScaleCanvas(img, 0) };
          drop.hidden = true;
          work.hidden = false;
          render();
        } catch {
          status.textContent = "Could not load image.";
        }
      }
    );

    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 11. BACKGROUND ERASER (Solid-color flood-fill or global key)
  // =========================================================================
  function mountBgEraser(root) {
    let cur = null;
    let picked = null;
    const work = el("div", "it-workbench");
    work.hidden = true;

    const previewBox = el("div", "it-preview-box");
    const cv = document.createElement("canvas"); cv.className = "it-canvas it-checker it-pick-cursor";
    const metaLine = el("p", "it-meta-line", "Click any background area on the image to pick its color.");
    previewBox.appendChild(cv);
    previewBox.appendChild(metaLine);

    const side = el("div", "it-side");
    const tolSl = makeSlider("Tolerance", 0, 150, 2, 40, "", () => render());
    const edgesChk = document.createElement("input"); edgesChk.type = "checkbox"; edgesChk.checked = true;
    const edgesLbl = el("label", "opt-check it-check");
    edgesLbl.appendChild(edgesChk);
    edgesLbl.appendChild(el("span", "", "Only areas touching the edge"));

    const status = el("p", "it-status", "Click the color you want to erase.");
    const saveUI = makeSaveRow(
      "png",
      async (fmtKey) => {
        if (!cur) return;
        const out = buildErased();
        const { blob, fmt } = await encodeCanvas(out, fmtKey, 0.92);
        if (!blob) return;
        const name = outName(cur.file.name, "-no-bg", fmt.ext);
        triggerDownload(name, blob);
        status.textContent = `Saved ${name} (${formatBytes(blob.size)}).`;
        status.className = "it-status ok";
      },
      (btn) => { if (cur) copyCanvasToClipboard(buildErased(), btn, status); }
    );
    const changeBtn = el("button", "btn btn-outline-sm", "Choose another image");
    changeBtn.type = "button";

    side.appendChild(tolSl.wrap);
    side.appendChild(edgesLbl);
    side.appendChild(saveUI.wrap);
    side.appendChild(status);
    side.appendChild(changeBtn);

    work.appendChild(previewBox);
    work.appendChild(side);

    function buildErased() {
      const c = cur.cv;
      const w = c.width;
      const h = c.height;
      const out = document.createElement("canvas");
      out.width = w; out.height = h;
      const ctx = out.getContext("2d");
      ctx.drawImage(c, 0, 0);
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      const at = picked ? (Math.floor(picked.y * (h - 1)) * w + Math.floor(picked.x * (w - 1))) * 4 : 0;
      const key = [d[at], d[at + 1], d[at + 2]];
      const limit = Number(tolSl.input.value) ** 2;
      const match = (p) => (d[p * 4] - key[0]) ** 2 + (d[p * 4 + 1] - key[1]) ** 2 + (d[p * 4 + 2] - key[2]) ** 2 <= limit;
      if (edgesChk.checked) {
        const seen = new Uint8Array(w * h);
        const stack = [];
        const visit = (p) => { if (!seen[p] && match(p)) { seen[p] = 1; stack.push(p); } };
        for (let i = 0; i < w; i++) { visit(i); visit((h - 1) * w + i); }
        for (let i = 0; i < h; i++) { visit(i * w); visit(i * w + w - 1); }
        while (stack.length) {
          const p = stack.pop();
          d[p * 4 + 3] = 0;
          if (p % w) visit(p - 1);
          if (p % w < w - 1) visit(p + 1);
          if (p >= w) visit(p - w);
          if (p < w * (h - 1)) visit(p + w);
        }
      } else {
        for (let p = 0; p < w * h; p++) if (match(p)) d[p * 4 + 3] = 0;
      }
      ctx.putImageData(imgData, 0, 0);
      return out;
    }

    function render() {
      if (!cur) return;
      const out = buildErased();
      cv.width = out.width; cv.height = out.height;
      cv.getContext("2d").drawImage(out, 0, 0);
    }

    cv.addEventListener("click", (e) => {
      if (!cur) return;
      const r = cv.getBoundingClientRect();
      picked = {
        x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
        y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
      };
      status.textContent = "Updated target background color.";
      status.className = "it-status ok";
      render();
    });
    edgesChk.addEventListener("change", render);
    changeBtn.addEventListener("click", () => { cur = null; picked = null; work.hidden = true; drop.hidden = false; });

    const drop = makeDropzone(
      "image/*",
      false,
      "Drop an image to erase a solid background",
      "Click the background color to remove it · adjust tolerance · transparent PNG",
      ["Click to pick", "Tolerance", "Transparent PNG"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          cur = { file, img, cv: makeScaleCanvas(img, 2400) };
          picked = null;
          drop.hidden = true;
          work.hidden = false;
          render();
        } catch {
          status.textContent = "Could not load image.";
        }
      }
    );

    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 12. COLOR PALETTE & PICKER (Extract dominant colors + pixel eyedropper)
  // =========================================================================
  function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
  }

  function mountPalette(root) {
    let cur = null;
    let swatches = [];
    const work = el("div", "it-workbench");
    work.hidden = true;

    const previewBox = el("div", "it-preview-box");
    const cv = document.createElement("canvas"); cv.className = "it-canvas it-pick-cursor";
    const metaLine = el("p", "it-meta-line", "Click any pixel on the image to pick its exact HEX color.");
    previewBox.appendChild(cv);
    previewBox.appendChild(metaLine);

    const side = el("div", "it-side");
    const swGrid = el("div", "it-swatches");
    const status = el("p", "it-status", "Click any swatch below to copy its HEX code.");
    const changeBtn = el("button", "btn btn-outline-sm", "Choose another image");
    changeBtn.type = "button";

    side.appendChild(el("label", "opt-label", "Extracted palette"));
    side.appendChild(swGrid);
    side.appendChild(status);
    side.appendChild(changeBtn);

    work.appendChild(previewBox);
    work.appendChild(side);

    function renderSwatches() {
      swGrid.textContent = "";
      swatches.forEach((hexCode) => {
        const b = el("button", "it-swatch-btn");
        b.type = "button";
        const box = el("span", "it-swatch-box");
        box.style.backgroundColor = hexCode;
        b.appendChild(box);
        b.appendChild(el("span", "it-swatch-hex", hexCode.toUpperCase()));
        b.addEventListener("click", () => {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(hexCode).then(
              () => { status.textContent = `Copied ${hexCode.toUpperCase()}`; status.className = "it-status ok"; },
              () => { status.textContent = `HEX: ${hexCode.toUpperCase()}`; status.className = "it-status"; }
            );
          } else {
            status.textContent = `HEX: ${hexCode.toUpperCase()}`;
          }
        });
        swGrid.appendChild(b);
      });
    }

    function extract() {
      const s = document.createElement("canvas");
      s.width = 80; s.height = 80;
      const ctx = s.getContext("2d");
      ctx.drawImage(cur.cv, 0, 0, 80, 80);
      const d = ctx.getImageData(0, 0, 80, 80).data;
      const bins = {};
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 128) continue;
        const k = `${d[i] >> 5},${d[i + 1] >> 5},${d[i + 2] >> 5}`;
        const b = bins[k] || (bins[k] = [0, 0, 0, 0]);
        b[0] += d[i]; b[1] += d[i + 1]; b[2] += d[i + 2]; b[3]++;
      }
      swatches = Object.values(bins)
        .sort((a, b) => b[3] - a[3])
        .slice(0, 8)
        .map((b) => rgbToHex(Math.round(b[0] / b[3]), Math.round(b[1] / b[3]), Math.round(b[2] / b[3])));
      renderSwatches();
    }

    cv.addEventListener("click", (e) => {
      if (!cur) return;
      const r = cv.getBoundingClientRect();
      const px = Math.floor(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (cur.cv.width - 1));
      const py = Math.floor(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) * (cur.cv.height - 1));
      const d = cur.cv.getContext("2d").getImageData(px, py, 1, 1).data;
      const color = rgbToHex(d[0], d[1], d[2]);
      swatches = [color, ...swatches.filter((c) => c !== color)].slice(0, 10);
      renderSwatches();
      status.textContent = `Picked ${color.toUpperCase()} — click swatch to copy.`;
      status.className = "it-status ok";
    });

    changeBtn.addEventListener("click", () => { cur = null; work.hidden = true; drop.hidden = false; });

    const drop = makeDropzone(
      "image/*",
      false,
      "Drop an image to extract colors",
      "Auto-detect top 8 dominant colors or click any pixel for its HEX code",
      ["Palette", "Eyedropper", "Copy HEX"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          cur = { file, img, cv: makeScaleCanvas(img, 2400) };
          cv.width = cur.cv.width; cv.height = cur.cv.height;
          cv.getContext("2d").drawImage(cur.cv, 0, 0);
          drop.hidden = true;
          work.hidden = false;
          extract();
        } catch {
          status.textContent = "Could not load image.";
        }
      }
    );

    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 13. MEME MAKER (Dynamic multi-layer drag-and-drop meme studio)
  // =========================================================================
  function mountMeme(root) {
    let cur = null;
    let nextId = 1;
    let layout = "overlay"; // "overlay" | "top-bar" | "both-bars"
    let barColor = "#ffffff";
    let borderPad = 0;

    const FONTS = [
      { key: "impact", label: "Impact", css: 'Impact, "Arial Black", "Helvetica Neue", sans-serif', weight: 900 },
      { key: "sans", label: "Bold Sans", css: 'system-ui, -apple-system, "Segoe UI", Arial, sans-serif', weight: 800 },
      { key: "serif", label: "Georgia", css: 'Georgia, "Times New Roman", serif', weight: 700 },
      { key: "mono", label: "Monospace", css: 'ui-monospace, "Courier New", monospace', weight: 700 },
      { key: "comic", label: "Casual", css: '"Comic Sans MS", "Trebuchet MS", sans-serif', weight: 700 },
    ];
    const FONT_MAP = Object.fromEntries(FONTS.map((f) => [f.key, f]));

    const makeLayer = (overrides = {}) => ({
      id: nextId++,
      text: "",
      x: 0.5, // normalized 0..1 of output canvas
      y: 0.12,
      size: 9, // % of image width
      font: "impact",
      color: "#ffffff",
      strokeColor: "#000000",
      strokeWidth: 10, // 0..24
      align: "center",
      upper: true,
      shadow: true,
      bgBox: false,
      bgColor: "#000000",
      opacity: 100,
      angle: 0,
      ...overrides,
    });

    let layers = [
      makeLayer({ text: "", x: 0.5, y: 0.11 }),
      makeLayer({ text: "", x: 0.5, y: 0.89 }),
    ];
    let selectedId = layers[0].id;
    let layerBoxes = new Map(); // id -> { x0, y0, x1, y1 } in output canvas coords

    const work = el("div", "it-workbench mm-workbench");
    work.hidden = true;

    // Left column: Canvas preview + Export bar directly underneath (zero dead space)
    const leftCol = el("div", "mm-left");
    const previewBox = el("div", "it-preview-box mm-preview-box");
    const cv = document.createElement("canvas");
    cv.className = "it-canvas mm-canvas";
    const hintLine = el("p", "it-meta-line", "Drag text to move · drag corner squares to resize.");
    previewBox.appendChild(cv);
    previewBox.appendChild(hintLine);

    const status = el("p", "it-status mm-status", "");
    const saveUI = makeSaveRow(
      "png",
      async (fmtKey) => {
        if (!cur) return;
        const out = drawMeme(false);
        const { blob, fmt } = await encodeCanvas(out, fmtKey, 0.92, barColor);
        if (!blob) return;
        const name = outName(cur.file.name, "-meme", fmt.ext);
        triggerDownload(name, blob);
        status.textContent = `Saved ${name} (${out.width}×${out.height} px, ${formatBytes(blob.size)}).`;
        status.className = "it-status mm-status ok";
      },
      (btn) => { if (cur) copyCanvasToClipboard(drawMeme(false), btn, status); }
    );

    const exportBar = el("div", "mm-export-bar");
    const footBtns = el("div", "mm-foot-btns");
    const resetLayoutBtn = el("button", "btn btn-outline-sm", "Reset text");
    resetLayoutBtn.type = "button";
    const changeBtn = el("button", "btn btn-outline-sm", "Change image");
    changeBtn.type = "button";
    footBtns.appendChild(resetLayoutBtn);
    footBtns.appendChild(changeBtn);
    exportBar.appendChild(saveUI.wrap);
    exportBar.appendChild(footBtns);

    leftCol.appendChild(previewBox);
    leftCol.appendChild(exportBar);
    leftCol.appendChild(status);

    // Right column: Compact single-screen control deck
    const side = el("div", "it-side mm-side");

    // Quick Style Presets (single crisp row)
    const presetRow = el("div", "it-chip-row mm-preset-row");
    const applyPreset = (name) => {
      if (name === "classic") {
        layout = "overlay"; borderPad = 0;
        layers.forEach((l, i) => Object.assign(l, { font: "impact", color: "#ffffff", strokeColor: "#000000", strokeWidth: 12, upper: true, bgBox: false, shadow: true, align: "center", x: 0.5, ...(i === 0 ? { y: 0.11 } : i === 1 ? { y: 0.89 } : {}) }));
      } else if (name === "modern") {
        layout = "top-bar"; barColor = "#ffffff"; borderPad = 0;
        if (layers[0]) Object.assign(layers[0], { font: "sans", color: "#111111", strokeWidth: 0, upper: false, bgBox: false, shadow: false, size: 6.2, align: "left", x: 0.05, y: 0.068 });
        if (layers[1]) Object.assign(layers[1], { font: "sans", color: "#ffffff", strokeColor: "#000000", strokeWidth: 8, upper: false, bgBox: false, shadow: true, align: "center", x: 0.5, y: 0.90 });
      } else if (name === "darkbar") {
        layout = "both-bars"; barColor = "#141311"; borderPad = 0;
        layers.forEach((l, i) => Object.assign(l, { font: "sans", color: "#f6f2ea", strokeWidth: 0, upper: false, bgBox: false, shadow: false, size: 6.2, align: "center", x: 0.5, ...(i === 0 ? { y: 0.062 } : i === 1 ? { y: 0.938 } : {}) }));
      } else if (name === "yellow") {
        layout = "overlay"; borderPad = 0;
        layers.forEach((l, i) => Object.assign(l, { font: "impact", color: "#ffe135", strokeColor: "#000000", strokeWidth: 14, upper: true, bgBox: false, shadow: true, align: "center", x: 0.5, ...(i === 0 ? { y: 0.11 } : i === 1 ? { y: 0.89 } : {}) }));
      } else if (name === "strip") {
        layout = "overlay"; borderPad = 0;
        layers.forEach((l, i) => Object.assign(l, { font: "sans", color: "#ffffff", strokeWidth: 0, upper: false, bgBox: true, bgColor: "#000000", shadow: false, align: "center", x: 0.5, ...(i === 0 ? { y: 0.11 } : i === 1 ? { y: 0.89 } : {}) }));
      }
      layoutSel.value = layout;
      barColorIn.value = barColor;
      borderSl.set(borderPad);
      syncBarVisibility();
      syncEditorFromLayer();
      render(true);
    };
    [
      ["Classic", "classic"],
      ["Top Bar", "modern"],
      ["Dark Bars", "darkbar"],
      ["Yellow", "yellow"],
      ["Boxed", "strip"],
    ].forEach(([lbl, key]) => {
      const b = el("button", "it-chip", lbl);
      b.type = "button";
      b.addEventListener("click", () => applyPreset(key));
      presetRow.appendChild(b);
    });

    // Layout & Outer frame on one compact row
    const layoutSel = el("select", "it-select");
    [
      ["overlay", "Overlay"],
      ["top-bar", "Top bar"],
      ["both-bars", "Top & bottom"],
    ].forEach(([v, l]) => {
      const o = document.createElement("option"); o.value = v; o.textContent = l; layoutSel.appendChild(o);
    });
    const barColorIn = document.createElement("input");
    barColorIn.type = "color"; barColorIn.className = "it-color-input"; barColorIn.value = barColor;
    const barColorWrap = makeField("Bar", barColorIn);
    const borderSl = makeSlider("Frame", 0, 60, 2, 0, " px", (v) => { borderPad = v; syncBarVisibility(); render(true); });

    const layoutGrid = el("div", "mm-layout-row");
    layoutGrid.appendChild(makeField("Template", layoutSel));
    layoutGrid.appendChild(borderSl.wrap);
    layoutGrid.appendChild(barColorWrap);

    function syncBarVisibility() {
      const showBar = layout !== "overlay" || borderPad > 0;
      barColorWrap.hidden = !showBar;
      layoutGrid.classList.toggle("has-bar", showBar);
    }

    // Dynamic Layer List — label, tabs, and + Add in one tight bar
    const layerBarHead = el("div", "mm-layer-head");
    const layerTabs = el("div", "mm-layer-tabs");
    const addLayerBtn = el("button", "it-chip mm-add-btn", "+ Add");
    addLayerBtn.type = "button";
    layerBarHead.appendChild(el("label", "opt-label mm-layer-lbl", "Layers"));
    layerBarHead.appendChild(layerTabs);
    layerBarHead.appendChild(addLayerBtn);

    // Selected Layer Editor (compact)
    const editorCard = el("div", "mm-editor");
    const textArea = document.createElement("textarea");
    textArea.className = "it-input mm-textarea";
    textArea.rows = 2;
    textArea.placeholder = "Type caption here… (Enter for new line)";

    const fontSel = el("select", "it-select");
    FONTS.forEach((f) => {
      const o = document.createElement("option"); o.value = f.key; o.textContent = f.label; fontSel.appendChild(o);
    });
    const alignSel = el("select", "it-select");
    [["left", "Left"], ["center", "Center"], ["right", "Right"]].forEach(([v, l]) => {
      const o = document.createElement("option"); o.value = v; o.textContent = l; alignSel.appendChild(o);
    });

    const colorIn = document.createElement("input"); colorIn.type = "color"; colorIn.className = "it-color-input";
    const strokeIn = document.createElement("input"); strokeIn.type = "color"; strokeIn.className = "it-color-input";
    const bgColorIn = document.createElement("input"); bgColorIn.type = "color"; bgColorIn.className = "it-color-input";

    const sizeSl = makeSlider("Size", 3, 22, 0.5, 9, "%", (v) => { const l = activeLayer(); if (l) { l.size = v; render(true); } });
    const strokeSl = makeSlider("Outline", 0, 24, 1, 10, " px", (v) => { const l = activeLayer(); if (l) { l.strokeWidth = v; render(true); } });
    const angleSl = makeSlider("Rotate", -45, 45, 1, 0, "°", (v) => { const l = activeLayer(); if (l) { l.angle = v; render(true); } });
    const opSl = makeSlider("Opacity", 20, 100, 5, 100, "%", (v) => { const l = activeLayer(); if (l) { l.opacity = v; render(true); } });

    const upperChk = document.createElement("input"); upperChk.type = "checkbox";
    const upperLbl = el("label", "opt-check it-check"); upperLbl.appendChild(upperChk); upperLbl.appendChild(el("span", "", "CAPS"));
    const shadowChk = document.createElement("input"); shadowChk.type = "checkbox";
    const shadowLbl = el("label", "opt-check it-check"); shadowLbl.appendChild(shadowChk); shadowLbl.appendChild(el("span", "", "Shadow"));
    const bgBoxChk = document.createElement("input"); bgBoxChk.type = "checkbox";
    const bgBoxLbl = el("label", "opt-check it-check"); bgBoxLbl.appendChild(bgBoxChk); bgBoxLbl.appendChild(el("span", "", "Text box"));

    const fontAlignGrid = el("div", "it-grid-2 mm-compact-grid");
    fontAlignGrid.appendChild(makeField("Font", fontSel));
    fontAlignGrid.appendChild(makeField("Align", alignSel));

    const colorGrid = el("div", "mm-color-grid");
    colorGrid.appendChild(makeField("Text", colorIn));
    colorGrid.appendChild(makeField("Outline", strokeIn));
    const bgField = makeField("Box bg", bgColorIn);
    colorGrid.appendChild(bgField);

    const toggleRow = el("div", "mm-toggle-row");
    toggleRow.appendChild(upperLbl);
    toggleRow.appendChild(shadowLbl);
    toggleRow.appendChild(bgBoxLbl);

    const sliderGrid = el("div", "it-grid-2 mm-slider-grid");
    sliderGrid.appendChild(sizeSl.wrap);
    sliderGrid.appendChild(strokeSl.wrap);
    sliderGrid.appendChild(angleSl.wrap);
    sliderGrid.appendChild(opSl.wrap);

    const layerActs = el("div", "mm-layer-acts");
    const centerBtn = el("button", "it-chip", "Center X"); centerBtn.type = "button";
    const dupBtn = el("button", "it-chip", "Duplicate"); dupBtn.type = "button";
    const delBtn = el("button", "it-chip mm-del-btn", "Delete"); delBtn.type = "button";
    layerActs.appendChild(centerBtn);
    layerActs.appendChild(dupBtn);
    layerActs.appendChild(delBtn);

    editorCard.appendChild(makeField("Caption text", textArea));
    editorCard.appendChild(fontAlignGrid);
    editorCard.appendChild(colorGrid);
    editorCard.appendChild(toggleRow);
    editorCard.appendChild(sliderGrid);
    editorCard.appendChild(layerActs);

    side.appendChild(makeField("Quick styles", presetRow));
    side.appendChild(layoutGrid);
    side.appendChild(layerBarHead);
    side.appendChild(editorCard);

    work.appendChild(leftCol);
    work.appendChild(side);

    function activeLayer() {
      return layers.find((l) => l.id === selectedId) || layers[0] || null;
    }

    function renderLayerTabs() {
      layerTabs.textContent = "";
      layers.forEach((l, i) => {
        const preview = (l.text || "").trim().replace(/\s+/g, " ").slice(0, 14) || `Layer ${i + 1}`;
        const b = el("button", `it-chip${l.id === selectedId ? " active" : ""}`, preview);
        b.type = "button";
        b.addEventListener("click", () => {
          selectedId = l.id;
          syncEditorFromLayer();
          render(true);
        });
        layerTabs.appendChild(b);
      });
    }

    function syncEditorFromLayer() {
      renderLayerTabs();
      const l = activeLayer();
      editorCard.hidden = !l;
      if (!l) return;
      selectedId = l.id;
      textArea.value = l.text;
      fontSel.value = l.font;
      alignSel.value = l.align;
      colorIn.value = l.color;
      strokeIn.value = l.strokeColor;
      bgColorIn.value = l.bgColor;
      bgField.hidden = !l.bgBox;
      upperChk.checked = l.upper;
      shadowChk.checked = l.shadow;
      bgBoxChk.checked = l.bgBox;
      sizeSl.set(l.size);
      strokeSl.set(l.strokeWidth);
      angleSl.set(l.angle);
      opSl.set(l.opacity);
      delBtn.disabled = layers.length <= 1;
    }

    function drawMeme(showSelection = false) {
      const c = cur.cv;
      const topH = layout === "top-bar" || layout === "both-bars" ? Math.round(c.height * 0.16) : 0;
      const botH = layout === "both-bars" ? Math.round(c.height * 0.16) : 0;
      const pad = Math.round(borderPad * (c.width / 800));

      const outW = c.width + pad * 2;
      const outH = c.height + topH + botH + pad * 2;
      const out = document.createElement("canvas");
      out.width = outW;
      out.height = outH;
      const ctx = out.getContext("2d");

      ctx.fillStyle = barColor;
      ctx.fillRect(0, 0, outW, outH);
      ctx.drawImage(c, pad, pad + topH, c.width, c.height);

      layerBoxes = new Map();

      layers.forEach((l) => {
        const raw = l.upper ? l.text.toUpperCase() : l.text;
        const display = raw.trim();
        if (!display) return;

        const fontDef = FONT_MAP[l.font] || FONT_MAP.impact;
        const sz = Math.max(12, Math.round((outW * l.size) / 100));
        ctx.save();
        ctx.globalAlpha = l.opacity / 100;
        ctx.font = `${fontDef.weight} ${sz}px ${fontDef.css}`;
        ctx.textAlign = l.align;
        ctx.textBaseline = "middle";
        ctx.lineJoin = "round";

        const maxLineW = outW * 0.92;
        const lines = [];
        raw.split("\n").forEach((para) => {
          const words = para.split(/\s+/).filter(Boolean);
          if (!words.length) { lines.push(""); return; }
          let curLine = words[0];
          for (let i = 1; i < words.length; i++) {
            const candidate = `${curLine} ${words[i]}`;
            if (ctx.measureText(candidate).width <= maxLineW) curLine = candidate;
            else { lines.push(curLine); curLine = words[i]; }
          }
          lines.push(curLine);
        });

        const lh = sz * 1.16;
        const totalH = lines.length * lh;
        const maxMeasured = Math.max(sz, ...lines.map((t) => ctx.measureText(t).width));
        const anchorX = outW * l.x;
        const anchorY = outH * l.y;

        ctx.translate(anchorX, anchorY);
        if (l.angle) ctx.rotate((l.angle * Math.PI) / 180);

        const boxX = l.align === "center" ? -maxMeasured / 2 : l.align === "right" ? -maxMeasured : 0;
        const boxY = -totalH / 2;

        if (l.bgBox) {
          const bxPad = sz * 0.3;
          ctx.fillStyle = l.bgColor;
          ctx.globalAlpha = (l.opacity / 100) * 0.78;
          ctx.fillRect(boxX - bxPad, boxY - sz * 0.14, maxMeasured + bxPad * 2, totalH + sz * 0.2);
          ctx.globalAlpha = l.opacity / 100;
        }

        if (l.shadow) {
          ctx.shadowColor = "rgba(0,0,0,0.65)";
          ctx.shadowBlur = Math.max(4, sz * 0.12);
          ctx.shadowOffsetX = 0;
          ctx.shadowOffsetY = Math.max(2, sz * 0.05);
        }

        lines.forEach((line, idx) => {
          const ly = boxY + lh * (idx + 0.5);
          if (l.strokeWidth > 0) {
            ctx.strokeStyle = l.strokeColor;
            ctx.lineWidth = Math.max(1, (sz * l.strokeWidth) / 80);
            ctx.strokeText(line, 0, ly, maxLineW);
          }
          ctx.fillStyle = l.color;
          ctx.fillText(line, 0, ly, maxLineW);
        });

        ctx.shadowColor = "transparent";
        const padSel = sz * 0.2;
        const sx0 = boxX - padSel;
        const sy0 = boxY - padSel;
        const sw = maxMeasured + padSel * 2;
        const sh = totalH + padSel * 2;
        const angRad = (l.angle * Math.PI) / 180;
        const cosA = Math.cos(angRad);
        const sinA = Math.sin(angRad);
        const toCanvas = (lx, ly) => ({
          x: anchorX + lx * cosA - ly * sinA,
          y: anchorY + lx * sinA + ly * cosA,
        });
        const handles = [
          { id: "tl", ...toCanvas(sx0, sy0), cursor: "nwse-resize" },
          { id: "tr", ...toCanvas(sx0 + sw, sy0), cursor: "nesw-resize" },
          { id: "bl", ...toCanvas(sx0, sy0 + sh), cursor: "nesw-resize" },
          { id: "br", ...toCanvas(sx0 + sw, sy0 + sh), cursor: "nwse-resize" },
        ];
        const centerPt = toCanvas(sx0 + sw / 2, sy0 + sh / 2);

        if (showSelection && l.id === selectedId) {
          const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#4c8dff";
          const lw = Math.max(2, outW / 320);
          ctx.strokeStyle = accent;
          ctx.lineWidth = lw;
          ctx.setLineDash([Math.max(6, outW / 100), Math.max(4, outW / 140)]);
          ctx.strokeRect(sx0, sy0, sw, sh);
          ctx.setLineDash([]);

          // Square corner resize handles
          const hs = Math.max(10, Math.round(outW / 72));
          ctx.fillStyle = accent;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = Math.max(2, lw * 0.9);
          [
            [sx0, sy0],
            [sx0 + sw, sy0],
            [sx0, sy0 + sh],
            [sx0 + sw, sy0 + sh],
          ].forEach(([hx, hy]) => {
            ctx.fillRect(hx - hs / 2, hy - hs / 2, hs, hs);
            ctx.strokeRect(hx - hs / 2, hy - hs / 2, hs, hs);
          });
        }
        ctx.restore();

        // Store rotated geometry + corner resize handles for hit-testing
        layerBoxes.set(l.id, {
          anchorX,
          anchorY,
          cos: cosA,
          sin: sinA,
          lx0: sx0 - sz * 0.15,
          ly0: sy0 - sz * 0.15,
          lx1: sx0 + sw + sz * 0.15,
          ly1: sy0 + sh + sz * 0.15,
          centerX: centerPt.x,
          centerY: centerPt.y,
          handles,
        });
      });

      return out;
    }

    function render(showSel = true) {
      if (!cur) return;
      const out = drawMeme(showSel);
      cv.width = out.width;
      cv.height = out.height;
      cv.getContext("2d").drawImage(out, 0, 0);
    }

    function canvasPoint(e) {
      const rc = cv.getBoundingClientRect();
      return {
        px: ((e.clientX - rc.left) / rc.width) * cv.width,
        py: ((e.clientY - rc.top) / rc.height) * cv.height,
        scale: cv.width / Math.max(1, rc.width),
      };
    }

    function hitHandle(px, py, scale) {
      const l = activeLayer();
      if (!l) return null;
      const box = layerBoxes.get(l.id);
      if (!box || !box.handles) return null;
      const tol = Math.max(18, cv.width / 44, 16 * scale);
      for (const h of box.handles) {
        if (Math.hypot(px - h.x, py - h.y) <= tol) {
          return { layer: l, box, handle: h };
        }
      }
      return null;
    }

    function hitLayer(px, py) {
      for (let i = layers.length - 1; i >= 0; i--) {
        const l = layers[i];
        const box = layerBoxes.get(l.id);
        if (!box) continue;
        const dx = px - box.anchorX;
        const dy = py - box.anchorY;
        const lx = dx * box.cos + dy * box.sin;
        const ly = -dx * box.sin + dy * box.cos;
        if (lx >= box.lx0 && lx <= box.lx1 && ly >= box.ly0 && ly <= box.ly1) {
          return l;
        }
      }
      return null;
    }

    // Drag corner handles to resize font, or drag text body to move
    let dragState = null;
    cv.addEventListener("pointerdown", (e) => {
      if (!cur) return;
      const { px, py, scale } = canvasPoint(e);

      const hHit = hitHandle(px, py, scale);
      if (hHit) {
        e.preventDefault();
        const startDist = Math.max(12, Math.hypot(px - hHit.box.centerX, py - hHit.box.centerY));
        dragState = {
          mode: "resize",
          layer: hHit.layer,
          centerX: hHit.box.centerX,
          centerY: hHit.box.centerY,
          startDist,
          origSize: hHit.layer.size,
          cursor: hHit.handle.cursor,
        };
        cv.style.cursor = hHit.handle.cursor;
        cv.setPointerCapture(e.pointerId);
        return;
      }

      const hit = hitLayer(px, py);
      if (!hit) return;
      e.preventDefault();
      selectedId = hit.id;
      dragState = {
        mode: "move",
        layer: hit,
        startX: px,
        startY: py,
        origX: hit.x,
        origY: hit.y,
      };
      cv.style.cursor = "grabbing";
      cv.setPointerCapture(e.pointerId);
      syncEditorFromLayer();
      render(true);
    });
    cv.addEventListener("pointermove", (e) => {
      if (!cur) return;
      const { px, py, scale } = canvasPoint(e);

      if (!dragState) {
        const hHit = hitHandle(px, py, scale);
        if (hHit) { cv.style.cursor = hHit.handle.cursor; return; }
        cv.style.cursor = hitLayer(px, py) ? "grab" : "default";
        return;
      }

      if (dragState.mode === "resize") {
        const dist = Math.max(8, Math.hypot(px - dragState.centerX, py - dragState.centerY));
        const nextSize = Math.min(22, Math.max(3, dragState.origSize * (dist / dragState.startDist)));
        const rounded = Math.round(nextSize * 2) / 2;
        dragState.layer.size = rounded;
        sizeSl.set(rounded);
        render(true);
        return;
      }

      dragState.layer.x = Math.max(0.04, Math.min(0.96, dragState.origX + (px - dragState.startX) / cv.width));
      dragState.layer.y = Math.max(0.04, Math.min(0.96, dragState.origY + (py - dragState.startY) / cv.height));
      render(true);
    });
    ["pointerup", "pointercancel"].forEach((ev) => cv.addEventListener(ev, () => {
      dragState = null;
      cv.style.cursor = "grab";
    }));

    // Wire editor inputs
    textArea.addEventListener("input", () => {
      const l = activeLayer(); if (!l) return;
      l.text = textArea.value;
      renderLayerTabs();
      render(true);
    });
    fontSel.addEventListener("change", () => { const l = activeLayer(); if (l) { l.font = fontSel.value; render(true); } });
    alignSel.addEventListener("change", () => { const l = activeLayer(); if (l) { l.align = alignSel.value; render(true); } });
    colorIn.addEventListener("input", () => { const l = activeLayer(); if (l) { l.color = colorIn.value; render(true); } });
    strokeIn.addEventListener("input", () => { const l = activeLayer(); if (l) { l.strokeColor = strokeIn.value; render(true); } });
    bgColorIn.addEventListener("input", () => { const l = activeLayer(); if (l) { l.bgColor = bgColorIn.value; render(true); } });
    upperChk.addEventListener("change", () => { const l = activeLayer(); if (l) { l.upper = upperChk.checked; render(true); } });
    shadowChk.addEventListener("change", () => { const l = activeLayer(); if (l) { l.shadow = shadowChk.checked; render(true); } });
    bgBoxChk.addEventListener("change", () => {
      const l = activeLayer(); if (!l) return;
      l.bgBox = bgBoxChk.checked;
      bgField.hidden = !l.bgBox;
      render(true);
    });

    layoutSel.addEventListener("change", () => {
      layout = layoutSel.value;
      syncBarVisibility();
      render(true);
    });
    barColorIn.addEventListener("input", () => { barColor = barColorIn.value; render(true); });

    addLayerBtn.addEventListener("click", () => {
      const nl = makeLayer({ text: "NEW TEXT", x: 0.5, y: 0.5, size: 7 });
      layers.push(nl);
      selectedId = nl.id;
      syncEditorFromLayer();
      render(true);
      textArea.focus();
      textArea.select();
    });

    centerBtn.addEventListener("click", () => {
      const l = activeLayer(); if (!l) return;
      l.x = 0.5; l.align = "center"; alignSel.value = "center";
      render(true);
    });

    dupBtn.addEventListener("click", () => {
      const l = activeLayer(); if (!l) return;
      const copy = { ...l, id: nextId++, y: Math.min(0.92, l.y + 0.08) };
      layers.push(copy);
      selectedId = copy.id;
      syncEditorFromLayer();
      render(true);
    });

    delBtn.addEventListener("click", () => {
      if (layers.length <= 1) return;
      layers = layers.filter((l) => l.id !== selectedId);
      selectedId = layers[0].id;
      syncEditorFromLayer();
      render(true);
    });

    resetLayoutBtn.addEventListener("click", () => {
      layout = "overlay"; barColor = "#ffffff"; borderPad = 0;
      layoutSel.value = layout; barColorIn.value = barColor; borderSl.set(0);
      layers = [
        makeLayer({ text: "", x: 0.5, y: 0.11 }),
        makeLayer({ text: "", x: 0.5, y: 0.89 }),
      ];
      selectedId = layers[0].id;
      syncBarVisibility();
      syncEditorFromLayer();
      render(true);
    });

    changeBtn.addEventListener("click", () => { cur = null; work.hidden = true; drop.hidden = false; });

    const drop = makeDropzone(
      "image/*",
      false,
      "Drop an image to make a meme",
      "Multi-layer draggable captions, fonts, bars, highlight boxes & instant presets",
      ["Drag text", "Multi-layer", "5 Presets"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          cur = { file, img, cv: makeScaleCanvas(img, 2400) };
          status.textContent = "";
          drop.hidden = true;
          work.hidden = false;
          syncBarVisibility();
          syncEditorFromLayer();
          render(true);
        } catch {
          status.textContent = "Could not load image.";
        }
      }
    );

    syncBarVisibility();
    syncEditorFromLayer();
    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 14. METADATA REMOVER (Inspect EXIF / GPS / XMP / IPTC + download clean copy)
  // =========================================================================
  async function inspectJpegMetadata(file) {
    const buf = await file.arrayBuffer();
    const d = new DataView(buf);
    if (d.byteLength < 4 || d.getUint16(0) !== 0xffd8) {
      return "Detailed scan supports JPG/JPEG. Saving a clean copy still strips all embedded metadata from PNG/WebP/JPG.";
    }
    const found = new Set();
    for (let p = 2; p + 4 <= d.byteLength && d.getUint8(p) === 0xff;) {
      const marker = d.getUint8(p + 1);
      const len = d.getUint16(p + 2);
      if (marker === 0xda) break;
      if (marker === 0xe1 && p + 18 <= d.byteLength && d.getUint32(p + 4) === 0x45786966) {
        found.add("Camera data (EXIF)");
        try {
          const t = p + 10;
          const le = d.getUint16(t) === 0x4949;
          const ifd = t + d.getUint32(t + 4, le);
          const count = d.getUint16(ifd, le);
          for (let i = 0; i < count; i++) {
            if (d.getUint16(ifd + 2 + i * 12, le) === 0x8825) found.add("GPS location");
          }
        } catch {
          // ignore malformed EXIF
        }
      } else if (marker === 0xe1) found.add("XMP info");
      else if (marker === 0xed) found.add("IPTC info");
      else if (marker === 0xfe) found.add("Comment block");
      p += 2 + len;
    }
    return found.size ? `Found hidden data: ${[...found].join(", ")}.` : "No common EXIF/GPS/XMP metadata markers found.";
  }

  function mountMetaRemover(root) {
    let cur = null;
    const work = el("div", "it-workbench");
    work.hidden = true;

    const previewBox = el("div", "it-preview-box");
    const cv = document.createElement("canvas"); cv.className = "it-canvas";
    const metaLine = el("p", "it-meta-line", "");
    previewBox.appendChild(cv);
    previewBox.appendChild(metaLine);

    const side = el("div", "it-side");
    const scanBox = el("div", "it-panel");
    const scanText = el("p", "it-status", "Scanning file headers…");
    scanBox.appendChild(el("label", "opt-label", "Header inspection"));
    scanBox.appendChild(scanText);

    const status = el("p", "it-status", "");
    const saveUI = makeSaveRow(
      "jpg",
      async (fmtKey) => {
        if (!cur) return;
        const { blob, fmt } = await encodeCanvas(cur.cv, fmtKey, 0.95);
        if (!blob) return;
        const name = outName(cur.file.name, "-clean", fmt.ext);
        triggerDownload(name, blob);
        status.textContent = `Saved clean copy: ${name} (${formatBytes(blob.size)}).`;
        status.className = "it-status ok";
      },
      (btn) => { if (cur) copyCanvasToClipboard(cur.cv, btn, status); }
    );
    const changeBtn = el("button", "btn btn-outline-sm", "Choose another image");
    changeBtn.type = "button";

    side.appendChild(scanBox);
    side.appendChild(saveUI.wrap);
    side.appendChild(status);
    side.appendChild(changeBtn);

    work.appendChild(previewBox);
    work.appendChild(side);

    changeBtn.addEventListener("click", () => { cur = null; work.hidden = true; drop.hidden = false; });

    const drop = makeDropzone(
      "image/*",
      false,
      "Drop a photo to check & strip metadata",
      "Detect EXIF, GPS location, XMP & IPTC data · save a clean copy",
      ["EXIF scan", "GPS check", "Strip all"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          cur = { file, img, cv: makeScaleCanvas(img, 0) };
          cv.width = cur.cv.width; cv.height = cur.cv.height;
          cv.getContext("2d").drawImage(cur.cv, 0, 0);
          metaLine.textContent = `${file.name} · ${cur.cv.width} × ${cur.cv.height} px · ${formatBytes(file.size)}`;
          status.textContent = "";
          saveUI.sel.value = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
          saveUI.saveBtn.textContent = `Save ${(FORMAT_MAP[saveUI.sel.value] || FORMAT_MAP.jpg).short}`;
          drop.hidden = true;
          work.hidden = false;
          scanText.textContent = "Scanning headers…";
          scanText.className = "it-status";
          const report = await inspectJpegMetadata(file);
          scanText.textContent = report;
          scanText.className = report.startsWith("Found") ? "it-status warn" : "it-status ok";
        } catch {
          status.textContent = "Could not load image.";
        }
      }
    );

    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 15. CHANGE IMAGE DPI (Real PNG pHYs chunk & JPEG JFIF density writer)
  // =========================================================================
  function crc32Bytes(buf) {
    const tbl = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      tbl[i] = c >>> 0;
    }
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = tbl[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function setPngDpi(bytes, dpi) {
    const ppm = Math.round(dpi / 0.0254);
    const data = new Uint8Array(13);
    data.set([0x70, 0x48, 0x59, 0x73], 0); // "pHYs"
    const dv = new DataView(data.buffer);
    dv.setUint32(4, ppm, false);
    dv.setUint32(8, ppm, false);
    data[12] = 1; // meter unit
    const crc = crc32Bytes(data);
    const chunk = new Uint8Array(21);
    const cdv = new DataView(chunk.buffer);
    cdv.setUint32(0, 9, false);
    chunk.set(data, 4);
    cdv.setUint32(17, crc, false);

    // Strip any existing pHYs chunk and insert right after IHDR
    const out = [bytes.slice(0, 8)];
    let pos = 8;
    let inserted = false;
    while (pos + 12 <= bytes.length) {
      const len = new DataView(bytes.buffer, bytes.byteOffset + pos, 4).getUint32(0, false);
      const type = String.fromCharCode(bytes[pos + 4], bytes[pos + 5], bytes[pos + 6], bytes[pos + 7]);
      const full = bytes.slice(pos, pos + 12 + len);
      if (type !== "pHYs") out.push(full);
      if (type === "IHDR" && !inserted) { out.push(chunk); inserted = true; }
      pos += 12 + len;
    }
    return new Blob(out, { type: "image/png" });
  }

  function setJpegDpi(bytes, dpi) {
    const copy = new Uint8Array(bytes);
    if (copy.length > 18 && copy[0] === 0xff && copy[1] === 0xd8 && copy[2] === 0xff && copy[3] === 0xe0) {
      const tag = String.fromCharCode(copy[6], copy[7], copy[8], copy[9]);
      if (tag === "JFIF") {
        copy[13] = 1; // dots per inch
        copy[14] = (dpi >>> 8) & 0xff;
        copy[15] = dpi & 0xff;
        copy[16] = (dpi >>> 8) & 0xff;
        copy[17] = dpi & 0xff;
        return new Blob([copy], { type: "image/jpeg" });
      }
    }
    // Insert fresh JFIF APP0 header right after SOI
    const app0 = new Uint8Array([
      0xff, 0xe0, 0x00, 0x10,
      0x4a, 0x46, 0x49, 0x46, 0x00,
      0x01, 0x02, 0x01,
      (dpi >>> 8) & 0xff, dpi & 0xff,
      (dpi >>> 8) & 0xff, dpi & 0xff,
      0x00, 0x00,
    ]);
    return new Blob([copy.slice(0, 2), app0, copy.slice(2)], { type: "image/jpeg" });
  }

  function mountDpi(root) {
    let cur = null;
    const work = el("div", "it-workbench");
    work.hidden = true;
    const previewBox = el("div", "it-preview-box");
    const cv = document.createElement("canvas");
    cv.className = "it-canvas";
    const meta = el("p", "it-meta-line", "");
    previewBox.appendChild(cv);
    previewBox.appendChild(meta);

    const side = el("div", "it-side");
    const dpiIn = el("input", "it-input");
    dpiIn.type = "number"; dpiIn.min = "36"; dpiIn.max = "1200"; dpiIn.value = "300";
    const presets = el("div", "it-chip-row");
    [72, 96, 150, 300, 600].forEach((d) => {
      const b = el("button", "it-chip", `${d} DPI`);
      b.type = "button";
      b.addEventListener("click", () => { dpiIn.value = String(d); updatePrintSize(); });
      presets.appendChild(b);
    });
    const fmtSel = makeFormatSelect(
      [
        { key: "png", label: "PNG (pHYs metadata)", short: "PNG", mime: "image/png", ext: ".png" },
        { key: "jpg", label: "JPG (JFIF metadata)", short: "JPG", mime: "image/jpeg", ext: ".jpg" },
      ],
      "jpg",
      "Output format"
    );
    const status = el("p", "it-status", "");
    const saveBtn = el("button", "btn-action-red", "Save with DPI");
    saveBtn.type = "button";
    const changeBtn = el("button", "btn btn-outline-sm", "Change image");
    changeBtn.type = "button";

    function updatePrintSize() {
      if (!cur) return;
      const dpi = Math.max(36, Math.min(1200, Math.round(+dpiIn.value) || 300));
      const wi = (cur.img.naturalWidth / dpi).toFixed(2);
      const hi = (cur.img.naturalHeight / dpi).toFixed(2);
      meta.textContent = `${cur.img.naturalWidth}×${cur.img.naturalHeight} px · Print size @ ${dpi} DPI: ${wi}" × ${hi}"`;
    }
    dpiIn.addEventListener("input", updatePrintSize);

    saveBtn.addEventListener("click", async () => {
      if (!cur) return;
      const dpi = Math.max(36, Math.min(1200, Math.round(+dpiIn.value) || 300));
      const fmtKey = fmtSel.value;
      const { blob } = await encodeCanvas(cur.cv, fmtKey, 0.95, "#ffffff");
      if (!blob) return;
      const raw = new Uint8Array(await blob.arrayBuffer());
      const outBlob = fmtKey === "png" ? setPngDpi(raw, dpi) : setJpegDpi(raw, dpi);
      const ext = fmtKey === "png" ? ".png" : ".jpg";
      const name = outName(cur.file.name, `-${dpi}dpi`, ext);
      triggerDownload(name, outBlob);
      status.textContent = `Saved ${name} with ${dpi} DPI metadata (${formatBytes(outBlob.size)}).`;
      status.className = "it-status ok";
    });
    changeBtn.addEventListener("click", () => { cur = null; work.hidden = true; drop.hidden = false; });

    side.appendChild(makeField("Target DPI", dpiIn));
    side.appendChild(makeField("Presets", presets));
    side.appendChild(makeField("Format", fmtSel));
    side.appendChild(saveBtn);
    side.appendChild(status);
    side.appendChild(changeBtn);
    work.appendChild(previewBox);
    work.appendChild(side);

    const drop = makeDropzone(
      "image/*",
      false,
      "Drop an image to change print DPI",
      "Writes real PNG pHYs / JPG JFIF DPI headers right in your browser",
      ["72–1200 DPI", "PNG & JPG", "Print size"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          const c = makeScaleCanvas(img, 6000);
          cur = { file, img, cv: c };
          const prev = makeScaleCanvas(img, 1200);
          cv.width = prev.width; cv.height = prev.height;
          cv.getContext("2d").drawImage(prev, 0, 0);
          updatePrintSize();
          status.textContent = "";
          drop.hidden = true;
          work.hidden = false;
        } catch {
          status.textContent = "Could not load image.";
        }
      }
    );

    root.appendChild(drop);
    root.appendChild(work);
  }

  // =========================================================================
  // 16. ENHANCE IMAGE (Auto-contrast stretch + unsharp sharpen + vibrance)
  // =========================================================================
  function mountEnhance(root) {
    let cur = null;
    let autoLvl = 70;
    let sharpAmt = 40;
    let vibAmt = 20;

    const work = el("div", "it-workbench");
    work.hidden = true;
    const previewBox = el("div", "it-preview-box");
    const cv = document.createElement("canvas");
    cv.className = "it-canvas";
    const meta = el("p", "it-meta-line", "Hold image to compare Before / After");
    previewBox.appendChild(cv);
    previewBox.appendChild(meta);

    const side = el("div", "it-side");
    const autoSl = makeSlider("Auto-contrast", 0, 100, 5, autoLvl, "%", (v) => { autoLvl = v; render(); });
    const sharpSl = makeSlider("Sharpen", 0, 100, 5, sharpAmt, "%", (v) => { sharpAmt = v; render(); });
    const vibSl = makeSlider("Vibrance", 0, 100, 5, vibAmt, "%", (v) => { vibAmt = v; render(); });
    const status = el("p", "it-status", "");

    function processCanvas(srcCv) {
      const w = srcCv.width;
      const h = srcCv.height;
      const out = document.createElement("canvas");
      out.width = w;
      out.height = h;
      const ctx = out.getContext("2d");
      ctx.drawImage(srcCv, 0, 0);
      const id = ctx.getImageData(0, 0, w, h);
      const d = id.data;

      // Auto-levels (1st–99th luminance stretch)
      if (autoLvl > 0) {
        const hist = new Uint32Array(256);
        const total = w * h;
        for (let i = 0; i < d.length; i += 4) {
          hist[Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])]++;
        }
        let lo = 0, hi = 255, acc = 0;
        const cut = Math.floor(total * 0.01);
        for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= cut) { lo = v; break; } }
        acc = 0;
        for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc >= cut) { hi = v; break; } }
        const span = Math.max(20, hi - lo);
        const k = autoLvl / 100;
        for (let i = 0; i < d.length; i += 4) {
          for (let c = 0; c < 3; c++) {
            const stretched = ((d[i + c] - lo) * 255) / span;
            d[i + c] = Math.max(0, Math.min(255, Math.round(d[i + c] * (1 - k) + stretched * k)));
          }
        }
      }

      // Vibrance boost (gentler on already saturated pixels)
      if (vibAmt > 0) {
        const vk = (vibAmt / 100) * 0.65;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const avg = (r + g + b) / 3;
          const mx = Math.max(r, g, b);
          const amt = (1 - Math.abs(mx - avg) / 128) * vk;
          d[i] = Math.max(0, Math.min(255, r + (r - avg) * amt));
          d[i + 1] = Math.max(0, Math.min(255, g + (g - avg) * amt));
          d[i + 2] = Math.max(0, Math.min(255, b + (b - avg) * amt));
        }
      }

      // Unsharp / 3x3 sharpening convolution
      if (sharpAmt > 0) {
        const copy = new Uint8ClampedArray(d);
        const sk = (sharpAmt / 100) * 0.7;
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const p = (y * w + x) * 4;
            for (let c = 0; c < 3; c++) {
              const lap = copy[p + c] * 5 - copy[p + c - 4] - copy[p + c + 4] - copy[p + c - w * 4] - copy[p + c + w * 4];
              d[p + c] = Math.max(0, Math.min(255, Math.round(copy[p + c] * (1 - sk) + lap * sk)));
            }
          }
        }
      }
      ctx.putImageData(id, 0, 0);
      return out;
    }

    function render(showOrig = false) {
      if (!cur) return;
      const src = showOrig ? cur.prev : processCanvas(cur.prev);
      cv.width = src.width; cv.height = src.height;
      cv.getContext("2d").drawImage(src, 0, 0);
    }

    cv.addEventListener("pointerdown", () => render(true));
    ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => cv.addEventListener(ev, () => render(false)));

    const saveUI = makeSaveRow(
      "jpg",
      async (fmtKey) => {
        if (!cur) return;
        const out = processCanvas(cur.full);
        const { blob, fmt } = await encodeCanvas(out, fmtKey, 0.94, "#ffffff");
        if (!blob) return;
        const name = outName(cur.file.name, "-enhanced", fmt.ext);
        triggerDownload(name, blob);
        status.textContent = `Saved ${name} (${formatBytes(blob.size)}).`;
        status.className = "it-status ok";
      },
      (btn) => { if (cur) copyCanvasToClipboard(processCanvas(cur.prev), btn, status); }
    );

    const changeBtn = el("button", "btn btn-outline-sm", "Change image");
    changeBtn.type = "button";
    changeBtn.addEventListener("click", () => { cur = null; work.hidden = true; drop.hidden = false; });

    side.appendChild(autoSl.wrap);
    side.appendChild(sharpSl.wrap);
    side.appendChild(vibSl.wrap);
    side.appendChild(saveUI.wrap);
    side.appendChild(status);
    side.appendChild(changeBtn);
    work.appendChild(previewBox);
    work.appendChild(side);

    const drop = makeDropzone(
      "image/*",
      false,
      "Drop a photo to enhance",
      "Auto-contrast normalization, crisp sharpening & natural vibrance boost",
      ["Auto-levels", "Sharpen", "Vibrance"],
      async ([file]) => {
        try {
          const img = await loadImage(file);
          cur = { file, img, full: makeScaleCanvas(img, 3200), prev: makeScaleCanvas(img, 1100) };
          status.textContent = "";
          drop.hidden = true;
          work.hidden = false;
          render(false);
        } catch {
          status.textContent = "Could not load image.";
        }
      }
    );

    root.appendChild(drop);
    root.appendChild(work);
  }

  const MOUNTERS = {
    "image-compress": mountCompress,
    "image-resize": mountResize,
    "image-crop": mountCrop,
    "image-convert": mountConvert,
    "image-watermark-tool": mountWatermark,
    "image-filters": mountFilters,
    "img-to-pdf": mountImgToPdf,
    "img-merge": mountMerge,
    "img-split": mountSplit,
    "img-round": mountRound,
    "img-bg-eraser": mountBgEraser,
    "img-palette": mountPalette,
    "img-meme": mountMeme,
    "img-meta-remover": mountMetaRemover,
    "img-dpi": mountDpi,
    "img-enhance": mountEnhance,
  };

  function mount(toolId, root) {
    if (!root) return;
    const fn = MOUNTERS[toolId];
    if (!fn) return;
    root.textContent = "";
    fn(root);
  }

  window.DocPressImageTools = { mount };
})();
