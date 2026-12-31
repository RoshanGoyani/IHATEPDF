/* DocPress Backend Tool Workbench — handles all 39 Advanced PDF, Word & PowerPoint endpoints.
 * CSP-compliant: zero inline scripts, zero inline style attributes, zero innerHTML.
 */
(function () {
  "use strict";

  const SPECS = {
    // Advanced PDF (17)
    "pdf-duplicate-pages": { endpoint: "/api/tools/duplicate-pages", accept: ".pdf", fields: [{ name: "page_ranges", label: "Pages (blank = all, e.g. 1,3-4)", type: "text", value: "" }, { name: "copies", label: "Copies per page", type: "number", value: 2, min: 2, max: 10 }] },
    "pdf-remove-metadata": { endpoint: "/api/tools/remove-metadata", accept: ".pdf" },
    "pdf-remove-annotations": { endpoint: "/api/tools/remove-annotations", accept: ".pdf" },
    "pdf-remove-attachments": { endpoint: "/api/tools/remove-attachments", accept: ".pdf" },
    "pdf-extract-attachments": { endpoint: "/api/tools/extract-attachments", accept: ".pdf" },
    "pdf-page-info": { endpoint: "/api/tools/pdf-page-info", accept: ".pdf", json: true },
    "pdf-font-inspector": { endpoint: "/api/tools/pdf-font-inspector", accept: ".pdf", json: true },
    "pdf-extract-bookmarks": { endpoint: "/api/tools/extract-bookmarks", accept: ".pdf", fields: [{ name: "fmt", label: "Export format", type: "select", value: "md", options: [["md", "Markdown (.md)"], ["txt", "Plain Text (.txt)"], ["json", "JSON (.json)"]] }] },
    "pdf-extract-links": { endpoint: "/api/tools/extract-links", accept: ".pdf" },
    "pdf-extract-form-fields": { endpoint: "/api/tools/extract-form-fields", accept: ".pdf" },
    "pdf-to-csv": { endpoint: "/api/tools/pdf-to-csv", accept: ".pdf" },
    "pdf-to-json": { endpoint: "/api/tools/pdf-to-json", accept: ".pdf" },
    "pdf-to-svg": { endpoint: "/api/tools/pdf-to-svg", accept: ".pdf" },
    "pdf-to-html": { endpoint: "/api/tools/pdf-to-html", accept: ".pdf" },
    "txt-to-pdf": { endpoint: "/api/tools/txt-to-pdf", accept: ".txt,.md,.markdown", pasteField: "text_content", pastePlaceholder: "Or paste plain text here…", fields: [{ name: "page_size", label: "Page size", type: "select", value: "a4", options: [["a4", "A4"], ["letter", "Letter"]] }, { name: "font_size", label: "Font size (pt)", type: "number", value: 10, min: 7, max: 18 }] },
    "csv-to-pdf": { endpoint: "/api/tools/csv-to-pdf", accept: ".csv,.tsv,.txt", fields: [{ name: "orientation", label: "Orientation", type: "select", value: "landscape", options: [["landscape", "Landscape"], ["portrait", "Portrait"]] }] },
    "json-to-pdf": { endpoint: "/api/tools/json-to-pdf", accept: ".json,.txt", pasteField: "json_content", pastePlaceholder: 'Or paste JSON here… e.g. {"hello": "world"}' },

    // Word (.docx) (13)
    "word-merge": { endpoint: "/api/tools/word-merge", accept: ".docx", multiple: true, minFiles: 2, fieldName: "files" },
    "word-to-txt": { endpoint: "/api/tools/word-to-txt", accept: ".docx" },
    "word-to-md": { endpoint: "/api/tools/word-to-md", accept: ".docx" },
    "word-to-html": { endpoint: "/api/tools/word-to-html", accept: ".docx" },
    "word-extract-images": { endpoint: "/api/tools/word-extract-images", accept: ".docx" },
    "word-compare": { endpoint: "/api/tools/word-compare", accept: ".docx", multiple: true, minFiles: 2, maxFiles: 2, fieldName: "files" },
    "word-strip-format": { endpoint: "/api/tools/word-strip-format", accept: ".docx" },
    "word-watermark": { endpoint: "/api/tools/word-watermark", accept: ".docx", fields: [{ name: "text", label: "Watermark text", type: "text", value: "CONFIDENTIAL" }] },
    "word-page-numbers": { endpoint: "/api/tools/word-page-numbers", accept: ".docx", fields: [{ name: "include_total", label: "Include total pages (Page 1 of N)", type: "checkbox", value: true }] },
    "word-remove-blanks": { endpoint: "/api/tools/word-remove-blanks", accept: ".docx" },
    "word-compress": { endpoint: "/api/tools/word-compress", accept: ".docx", fields: [{ name: "quality", label: "Image JPEG quality (25–95)", type: "number", value: 72, min: 25, max: 95 }] },
    "txt-to-word": { endpoint: "/api/tools/txt-to-word", accept: ".txt,.md", pasteField: "text_content", pastePlaceholder: "Or paste plain text to turn into a Word (.docx) file…" },
    "md-to-word": { endpoint: "/api/tools/md-to-word", accept: ".md,.markdown,.txt", pasteField: "text_content", pastePlaceholder: "Or paste Markdown (# Heading, - list item) to export as .docx…" },

    // PowerPoint (.pptx) (9)
    "ppt-to-images": { endpoint: "/api/tools/ppt-to-images", accept: ".pptx,.ppt,.odp", fields: [{ name: "fmt", label: "Format", type: "select", value: "png", options: [["png", "PNG"], ["jpg", "JPG"]] }, { name: "dpi", label: "DPI (72–300)", type: "number", value: 150, min: 72, max: 300 }] },
    "images-to-pptx": { endpoint: "/api/tools/images-to-pptx", accept: ".png,.jpg,.jpeg,.webp", multiple: true, minFiles: 1, fieldName: "files" },
    "ppt-extract-text": { endpoint: "/api/tools/ppt-extract-text", accept: ".pptx" },
    "ppt-extract-images": { endpoint: "/api/tools/ppt-extract-images", accept: ".pptx" },
    "ppt-remove-slides": { endpoint: "/api/tools/ppt-remove-slides", accept: ".pptx", fields: [{ name: "page_ranges", label: "Slides to remove (e.g. 2, 4-5)", type: "text", value: "1" }] },
    "ppt-slide-numbers": { endpoint: "/api/tools/ppt-slide-numbers", accept: ".pptx" },
    "ppt-compress": { endpoint: "/api/tools/ppt-compress", accept: ".pptx", fields: [{ name: "quality", label: "Image JPEG quality (25–95)", type: "number", value: 72, min: 25, max: 95 }] },
    "ppt-info": { endpoint: "/api/tools/ppt-info", accept: ".pptx", json: true },
    "txt-to-pptx": { endpoint: "/api/tools/txt-to-pptx", accept: ".txt,.md", pasteField: "text_content", pastePlaceholder: "Separate slides with --- or blank lines.\nFirst line = slide title, next lines = bullets." },

    // Extra 23 zero-install real tools
    "pdf-add-pages": { endpoint: "/api/tools/pdf-add-pages", accept: ".pdf", fields: [{ name: "count", label: "Blank pages to add", type: "number", value: 1, min: 1, max: 50 }, { name: "position", label: "Position", type: "select", value: "end", options: [["end", "At end"], ["start", "At start"], ["after", "After page #"]] }, { name: "after_page", label: "After page # (if selected)", type: "number", value: 1, min: 1 }] },
    "pdf-overlay": { endpoint: "/api/tools/pdf-overlay", accept: ".pdf", multiple: true, minFiles: 2, maxFiles: 2, fieldName: "files", fields: [{ name: "page_ranges", label: "Pages to stamp (blank = all)", type: "text", value: "" }] },
    "pdf-color-inspector": { endpoint: "/api/tools/pdf-color-inspector", accept: ".pdf", json: true },
    "pdf-bookmark-editor": { endpoint: "/api/tools/pdf-bookmark-editor", accept: ".pdf", fields: [{ name: "bookmarks_text", label: "One bookmark per line: level | Title | page", type: "textarea", value: "1 | Introduction | 1\n1 | Summary | 2" }] },
    "pdf-diagnostics": { endpoint: "/api/tools/pdf-diagnostics", accept: ".pdf", json: true },
    "pdf-accessibility": { endpoint: "/api/tools/pdf-accessibility", accept: ".pdf", json: true },
    "pdf-to-xml": { endpoint: "/api/tools/pdf-to-xml", accept: ".pdf" },
    "xml-to-pdf": { endpoint: "/api/tools/xml-to-pdf", accept: ".xml,.txt", pasteField: "xml_content", pastePlaceholder: "Or paste XML here…" },
    "pdf-permissions": { endpoint: "/api/tools/pdf-permissions", accept: ".pdf", fields: [{ name: "owner_password", label: "Owner password (required)", type: "password", value: "" }, { name: "user_password", label: "Open password (optional)", type: "password", value: "" }, { name: "allow_print", label: "Allow printing", type: "checkbox", value: true }, { name: "allow_copy", label: "Allow copying text", type: "checkbox", value: false }, { name: "allow_modify", label: "Allow modifying", type: "checkbox", value: false }, { name: "allow_annotate", label: "Allow annotations", type: "checkbox", value: false }] },
    "rtf-to-pdf": { endpoint: "/api/tools/rtf-to-pdf", accept: ".rtf" },
    "pdf-to-rtf": { endpoint: "/api/tools/pdf-to-rtf", accept: ".pdf" },
    "word-split": { endpoint: "/api/tools/word-split", accept: ".docx", fields: [{ name: "paragraphs_per_file", label: "Paragraphs per file", type: "number", value: 10, min: 1, max: 500 }] },
    "word-template": { endpoint: "/api/tools/word-template", accept: ".docx", fields: [{ name: "values_json", label: "JSON values for {{placeholders}}", type: "textarea", value: '{\n  "name": "Alice",\n  "date": "2026-12-31"\n}' }] },
    "doc-to-docx": { endpoint: "/api/tools/doc-to-docx", accept: ".doc" },
    "docx-to-doc": { endpoint: "/api/tools/docx-to-doc", accept: ".docx" },
    "xl-formula-viewer": { endpoint: "/api/tools/xl-formula-viewer", accept: ".xlsx,.xlsm", json: true },
    "xl-to-html": { endpoint: "/api/tools/xl-to-html", accept: ".xlsx,.xlsm" },
    "xl-merge-sheets": { endpoint: "/api/tools/xl-merge-sheets", accept: ".xlsx,.xlsm", fields: [{ name: "add_sheet_col", label: "Add Source Sheet column", type: "checkbox", value: true }] },
    "xl-split-sheets": { endpoint: "/api/tools/xl-split-sheets", accept: ".xlsx,.xlsm" },
    "xl-chart": { endpoint: "/api/tools/xl-chart", accept: ".xlsx,.xlsm", fields: [{ name: "chart_type", label: "Chart type", type: "select", value: "bar", options: [["bar", "Bar Chart"], ["line", "Line Chart"], ["pie", "Pie Chart"]] }, { name: "label_col", label: "Category column #", type: "number", value: 1, min: 1 }, { name: "value_col", label: "Value column #", type: "number", value: 2, min: 1 }] },
    "ppt-to-pptx": { endpoint: "/api/tools/ppt-to-pptx", accept: ".ppt" },
    "ppt-split": { endpoint: "/api/tools/ppt-split", accept: ".pptx" },
    "ppt-reorder": { endpoint: "/api/tools/ppt-reorder", accept: ".pptx", fields: [{ name: "order_spec", label: "New slide order (e.g. 3,1,2)", type: "text", value: "1,2" }] },
  };

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = String(text);
    return n;
  }

  function parseFilename(cd, fallback = "output") {
    if (!cd) return fallback;
    const utf = cd.match(/filename\*=UTF-8''([^;]+)/i);
    if (utf) {
      try { return decodeURIComponent(utf[1]); } catch { /* fallback */ }
    }
    const plain = cd.match(/filename="([^"]+)"/i) || cd.match(/filename=([^;]+)/i);
    return plain ? plain[1].trim() : fallback;
  }

  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function mount(toolId, root) {
    root.textContent = "";
    const spec = SPECS[toolId];
    if (!spec) {
      root.textContent = "Tool configuration not found.";
      return;
    }

    let files = [];
    const wrap = el("div", "df-workbench");
    const status = el("p", "it-status df-status", "");
    const jsonOut = el("pre", "df-json-out");
    jsonOut.hidden = true;

    // Upload dropzone
    const zone = el("div", "select-drop-box it-dropzone");
    zone.setAttribute("role", "button");
    zone.tabIndex = 0;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = spec.accept;
    input.multiple = !!spec.multiple;
    input.hidden = true;

    zone.appendChild(input);
    zone.appendChild(el("div", "it-drop-title", spec.multiple ? "Drop files here" : "Drop a file here"));
    zone.appendChild(el("p", "it-drop-sub", `Accepted: ${spec.accept.replace(/,/g, " · ")}`));
    const pickBtn = el("button", "btn-primary-green", spec.multiple ? "Select files" : "Select file");
    pickBtn.type = "button";
    zone.appendChild(pickBtn);

    const fileList = el("ul", "xl-file-list");
    fileList.hidden = true;

    const renderFiles = () => {
      fileList.textContent = "";
      fileList.hidden = files.length === 0;
      files.forEach((f, i) => {
        const li = el("li", "xl-file-item");
        li.appendChild(el("span", "xl-file-name", `${f.name} (${(f.size / 1024).toFixed(1)} KB)`));
        const rm = el("button", "it-chip xl-rm-btn", "Remove");
        rm.type = "button";
        rm.addEventListener("click", () => { files.splice(i, 1); renderFiles(); });
        li.appendChild(rm);
        fileList.appendChild(li);
      });
    };

    const allowedExts = spec.accept.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    const maxMb = () => Number(window.DOCPRESS_MAX_UPLOAD_MB) || 25;

    const showErr = (msg, title = "Validation Error") => {
      status.textContent = msg;
      status.className = "it-status err";
      window.DocPressToast?.error(msg, title);
    };

    const clearInvalid = (target) => {
      if (!target) return;
      target.classList.remove("is-invalid");
      const next = target.nextElementSibling;
      if (next && next.classList.contains("df-field-err")) next.remove();
    };
    const clearAllInvalid = () => {
      wrap.querySelectorAll(".is-invalid").forEach((n) => n.classList.remove("is-invalid"));
      wrap.querySelectorAll(".df-field-err").forEach((n) => n.remove());
    };
    const markInvalid = (target, msg, title = "Validation Error") => {
      clearInvalid(target);
      if (target) {
        target.classList.add("is-invalid");
        const errP = el("p", "df-field-err", msg);
        target.insertAdjacentElement("afterend", errP);
        if (typeof target.focus === "function") target.focus();
      }
      showErr(msg, title);
    };

    const addFiles = (list) => {
      clearInvalid(zone);
      if (!list.length) return;
      const valid = [];
      for (const f of list) {
        const dot = f.name.lastIndexOf(".");
        const ext = dot >= 0 ? f.name.slice(dot).toLowerCase() : "";
        if (allowedExts.length && !allowedExts.includes(ext)) {
          markInvalid(zone, `Unsupported file type "${ext || "unknown"}" for ${f.name}. Allowed: ${allowedExts.join(", ")}.`, "Invalid File Type");
          continue;
        }
        if (f.size === 0) {
          markInvalid(zone, `"${f.name}" is empty (0 bytes). Please choose a valid file.`, "Empty File");
          continue;
        }
        if (f.size > maxMb() * 1024 * 1024) {
          markInvalid(zone, `"${f.name}" is too large (${(f.size / (1024 * 1024)).toFixed(1)} MB). Max allowed: ${maxMb()} MB.`, "File Too Large");
          continue;
        }
        valid.push(f);
      }
      if (!valid.length) return;
      const maxCount = spec.maxFiles || 40;
      const next = spec.multiple ? files.concat(valid) : valid.slice(0, 1);
      if (next.length > maxCount) {
        showErr(`You can upload up to ${maxCount} file(s) at a time.`, "Too Many Files");
        files = next.slice(0, maxCount);
      } else {
        files = next;
        status.textContent = "";
        status.className = "it-status";
      }
      renderFiles();
      jsonOut.hidden = true;
    };

    const triggerPick = () => input.click();
    pickBtn.addEventListener("click", (e) => { e.stopPropagation(); triggerPick(); });
    zone.addEventListener("click", triggerPick);
    zone.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); triggerPick(); } });
    input.addEventListener("change", () => { addFiles([...input.files]); input.value = ""; });
    ["dragenter", "dragover"].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add("drag-active"); }));
    ["dragleave", "drop"].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove("drag-active"); }));
    zone.addEventListener("drop", (e) => addFiles([...(e.dataTransfer?.files || [])]));

    // Optional paste box
    let pasteArea = null;
    if (spec.pasteField) {
      pasteArea = el("textarea", "it-input tt-textarea");
      pasteArea.rows = 6;
      pasteArea.placeholder = spec.pastePlaceholder || "Or paste text here…";
      pasteArea.addEventListener("input", () => clearInvalid(pasteArea));
    }

    // Options row
    const optsBox = el("div", "xl-opts-box");
    const fieldGetters = [];
    const fieldInputs = {};
    (spec.fields || []).forEach((f) => {
      const box = el("div", "it-field xl-field");
      if (f.type === "checkbox") {
        const lbl = el("label", "opt-check it-check xl-check");
        const chk = document.createElement("input");
        chk.type = "checkbox";
        chk.checked = !!f.value;
        lbl.appendChild(chk);
        lbl.appendChild(el("span", "", f.label));
        box.appendChild(lbl);
        fieldInputs[f.name] = chk;
        fieldGetters.push(() => [f.name, String(chk.checked)]);
      } else if (f.type === "textarea") {
        box.appendChild(el("label", "opt-label", f.label));
        const ta = el("textarea", "it-input tt-textarea");
        ta.rows = 4;
        ta.value = String(f.value ?? "");
        ta.addEventListener("input", () => clearInvalid(ta));
        box.appendChild(ta);
        fieldInputs[f.name] = ta;
        fieldGetters.push(() => [f.name, ta.value]);
      } else if (f.type === "select") {
        box.appendChild(el("label", "opt-label", f.label));
        const sel = el("select", "it-select");
        f.options.forEach(([v, l]) => {
          const o = document.createElement("option"); o.value = v; o.textContent = l; sel.appendChild(o);
        });
        sel.value = f.value;
        sel.addEventListener("change", () => clearInvalid(sel));
        box.appendChild(sel);
        fieldInputs[f.name] = sel;
        fieldGetters.push(() => [f.name, sel.value]);
      } else {
        box.appendChild(el("label", "opt-label", f.label));
        const inp = el("input", "it-input");
        inp.type = f.type || "text";
        inp.value = String(f.value ?? "");
        if (f.min !== undefined) inp.min = String(f.min);
        if (f.max !== undefined) inp.max = String(f.max);
        inp.addEventListener("input", () => clearInvalid(inp));
        box.appendChild(inp);
        fieldInputs[f.name] = inp;
        fieldGetters.push(() => [f.name, inp.value]);
      }
      optsBox.appendChild(box);
    });

    const runBtn = el("button", "btn-action-red df-run-btn", spec.json ? "Inspect file" : "Run & Download");
    runBtn.type = "button";
    const clearBtn = el("button", "it-chip", "Clear");
    clearBtn.type = "button";
    clearBtn.addEventListener("click", () => {
      files = [];
      if (pasteArea) pasteArea.value = "";
      renderFiles();
      jsonOut.hidden = true;
      status.textContent = "";
    });

    const actionRow = el("div", "tt-actions");
    actionRow.appendChild(runBtn);
    actionRow.appendChild(clearBtn);

    runBtn.addEventListener("click", async () => {
      clearAllInvalid();
      const hasPaste = pasteArea && pasteArea.value.trim().length > 0;
      const minF = spec.minFiles || 1;
      if (!hasPaste && files.length < minF) {
        const msg = spec.pasteField
          ? "Please upload a file or enter text before continuing."
          : minF > 1
            ? `Please select at least ${minF} files first.`
            : "Please select a file first.";
        markInvalid(pasteArea && !files.length ? pasteArea : zone, msg, "Missing Data");
        return;
      }

      // Field-level validation with red highlight on exact input
      const collected = fieldGetters.map((g) => g());
      for (const [k, v] of collected) {
        const target = fieldInputs[k];
        if (k === "owner_password" && !String(v).trim()) {
          return markInvalid(target, "Please enter an owner password to set PDF permissions.", "Password Required");
        }
        if (k === "text" && toolId === "word-watermark" && !String(v).trim()) {
          return markInvalid(target, "Please enter watermark text.", "Missing Watermark");
        }
        if ((k === "page_ranges" || k === "order_spec") && (toolId === "ppt-remove-slides" || toolId === "ppt-reorder") && !String(v).trim()) {
          return markInvalid(target, "Please enter slide numbers (e.g. 1, 2).", "Missing Slide Numbers");
        }
        if ((k === "page_ranges" || k === "order_spec") && String(v).trim()) {
          if (!/^[\d,\s-]+$/.test(String(v).trim())) {
            return markInvalid(target, "Use only numbers, commas, and hyphens (e.g. 1, 3-5).", "Invalid Page Range");
          }
        }
        if (k === "bookmarks_text" && !String(v).trim()) {
          return markInvalid(target, "Please add at least one bookmark line (level | Title | page).", "Missing Bookmarks");
        }
        if (k === "values_json") {
          if (!String(v).trim()) return markInvalid(target, 'Please enter JSON values like {"name": "Alice"}.', "Missing JSON");
          try {
            const parsed = JSON.parse(String(v));
            if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
              return markInvalid(target, 'Template values must be a JSON object like {"name": "Alice"}.', "Invalid JSON");
            }
          } catch (err) {
            return markInvalid(target, `Invalid template JSON: ${err.message}`, "Invalid JSON");
          }
        }
        if (k === "bookmarks_text" && String(v).trim()) {
          const bad = String(v).split("\n").map((l) => l.trim()).filter(Boolean).find((l) => {
            const parts = l.split("|").map((p) => p.trim());
            return parts.length < 2 || parts.length > 3 || !/^\d+$/.test(parts[parts.length - 1]);
          });
          if (bad) {
            return markInvalid(target, `Invalid bookmark line: "${bad}". Use: level | Title | page`, "Invalid Bookmark");
          }
        }
        const fMeta = (spec.fields || []).find((fm) => fm.name === k);
        if (fMeta && fMeta.type === "number") {
          const num = Number(v);
          if (!String(v).trim() || !Number.isFinite(num)) return markInvalid(target, `${fMeta.label} must be a valid number.`);
          if (fMeta.min !== undefined && num < fMeta.min) return markInvalid(target, `${fMeta.label} must be at least ${fMeta.min}.`);
          if (fMeta.max !== undefined && num > fMeta.max) return markInvalid(target, `${fMeta.label} must be at most ${fMeta.max}.`);
        }
      }
      if (hasPaste && spec.pasteField === "json_content") {
        try { JSON.parse(pasteArea.value); }
        catch (err) { return markInvalid(pasteArea, `Invalid JSON: ${err.message}`, "Invalid JSON"); }
      }
      if (hasPaste && spec.pasteField === "xml_content") {
        const xmlDoc = new DOMParser().parseFromString(pasteArea.value, "application/xml");
        if (xmlDoc.querySelector("parsererror")) {
          return markInvalid(pasteArea, "Invalid XML syntax. Please check opening and closing tags.", "Invalid XML");
        }
      }

      const fd = new FormData();
      if (spec.multiple) {
        files.forEach((f) => fd.append(spec.fieldName || "files", f));
      } else if (files[0]) {
        fd.append("file", files[0]);
      }
      if (hasPaste) fd.append(spec.pasteField, pasteArea.value);
      collected.forEach(([k, v]) => fd.append(k, v));

      runBtn.disabled = true;
      const origLabel = runBtn.textContent;
      runBtn.textContent = "Processing…";
      status.textContent = "Processing…";
      status.className = "it-status";
      jsonOut.hidden = true;

      try {
        const res = await fetch(spec.endpoint, { method: "POST", body: fd });
        if (!res.ok) {
          let msg = `Request failed (${res.status}).`;
          try {
            const err = await res.json();
            if (err.detail) msg = String(err.detail);
          } catch { /* ignore */ }
          throw new Error(msg);
        }
        if (spec.json) {
          const data = await res.json();
          jsonOut.textContent = JSON.stringify(data, null, 2);
          jsonOut.hidden = false;
          status.textContent = "Inspection complete.";
          status.className = "it-status ok";
          window.DocPressToast?.success("Inspection complete.", "Success");
        } else {
          const blob = await res.blob();
          const fname = parseFilename(res.headers.get("content-disposition"), "output");
          downloadBlob(blob, fname);
          const msg = `Downloaded ${fname} (${(blob.size / 1024).toFixed(1)} KB).`;
          status.textContent = msg;
          status.className = "it-status ok";
          window.DocPressToast?.success(msg, "Success");
        }
      } catch (e) {
        const isNet = e instanceof TypeError;
        const msg = isNet
          ? "Cannot reach the server. Check your connection and try again."
          : (e.message || "Processing failed.");
        showErr(msg, "Failed");
      } finally {
        runBtn.disabled = false;
        runBtn.textContent = origLabel;
      }
    });

    wrap.appendChild(zone);
    wrap.appendChild(fileList);
    if (pasteArea) wrap.appendChild(pasteArea);
    if (optsBox.childNodes.length) wrap.appendChild(optsBox);
    wrap.appendChild(actionRow);
    wrap.appendChild(status);
    wrap.appendChild(jsonOut);
    root.appendChild(wrap);
  }

  window.DocPressDocuFlowTools = { mount, SPECS };
})();
