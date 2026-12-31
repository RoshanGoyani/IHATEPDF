/* DocPress Excel & CSV Studio — 16 Client-Side Spreadsheet Tools
 * Uses locally bundled SheetJS (/static/vendor/xlsx.full.min.js).
 * Runs 100% in the browser — files are never uploaded.
 * CSP-compliant: zero inline scripts, zero inline style attributes.
 */
(function () {
  "use strict";

  const ACCEPT = ".csv,.tsv,.txt,.xlsx,.xls,.xlsm,.ods";
  let xlsxPromise = null;

  function loadXlsx() {
    if (window.XLSX) return Promise.resolve(window.XLSX);
    if (xlsxPromise) return xlsxPromise;
    xlsxPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "/static/vendor/xlsx.full.min.js?v=0.20.3";
      s.async = true;
      s.onload = () => (window.XLSX ? resolve(window.XLSX) : reject(new Error("SheetJS did not initialize.")));
      s.onerror = () => {
        xlsxPromise = null;
        reject(new Error("Could not load local spreadsheet engine."));
      };
      document.head.appendChild(s);
    });
    return xlsxPromise;
  }

  /* ---------- DOM helpers ---------- */
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = String(text);
    return node;
  }

  function makeField(labelText, control) {
    const wrap = el("div", "it-field xl-field");
    if (labelText) wrap.appendChild(el("label", "opt-label", labelText));
    wrap.appendChild(control);
    return wrap;
  }

  function makeCheck(labelText, checked, onChange) {
    const lbl = el("label", "opt-check it-check xl-check");
    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.checked = !!checked;
    if (onChange) chk.addEventListener("change", () => onChange(chk.checked));
    lbl.appendChild(chk);
    lbl.appendChild(el("span", "", labelText));
    return { wrap: lbl, input: chk };
  }

  function makeSelect(options, value, onChange, cls = "it-select") {
    const sel = el("select", cls);
    options.forEach(([v, label]) => {
      const opt = document.createElement("option");
      opt.value = String(v);
      opt.textContent = label;
      sel.appendChild(opt);
    });
    if (value !== undefined) sel.value = String(value);
    if (onChange) sel.addEventListener("change", () => onChange(sel.value));
    return sel;
  }

  function fillColumnSelect(sel, head, includeAll) {
    const prev = sel.value;
    sel.textContent = "";
    if (includeAll) {
      const allOpt = document.createElement("option");
      allOpt.value = "";
      allOpt.textContent = "All columns";
      sel.appendChild(allOpt);
    }
    head.forEach((h, i) => {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = cleanText(h) || `Column ${i + 1}`;
      sel.appendChild(opt);
    });
    if ([...sel.options].some((o) => o.value === prev)) sel.value = prev;
  }

  function triggerDownload(data, name, mime = "application/octet-stream") {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  /* ---------- Spreadsheet data helpers ---------- */
  const cleanText = (v) => String(v ?? "").trim();
  const toNum = (v) => {
    const s = cleanText(v).replace(/,/g, "");
    return s !== "" && Number.isFinite(Number(s)) ? Number(s) : null;
  };
  const roundNum = (n) => Math.round(n * 1e6) / 1e6;
  const colTitle = (head, i) => cleanText(head[i]) || `Column ${i + 1}`;
  const dataRows = (rows) => rows.slice(1).filter((r) => r.some((v) => cleanText(v) !== ""));
  const activeRows = (f) => f.sheets[f.index].rows;

  // Plain numbers become numbers; values like 00123 or long IDs (>15 digits) stay text
  const typed = (v) =>
    typeof v === "string" &&
    /^-?(0|[1-9]\d*)(\.\d+)?$/.test(v) &&
    v.replace(/\D/g, "").length <= 15
      ? Number(v)
      : v;

  function cellValue(cell) {
    if (!cell || cell.v === undefined) return "";
    if (cell.t === "e") return cell.w || "#ERROR";
    if (cell.t === "n" && cell.z && window.XLSX.SSF.is_date(cell.z)) {
      const d = window.XLSX.SSF.parse_date_code(cell.v);
      const two = (n) => String(n).padStart(2, "0");
      const time = `${two(d.H)}:${two(d.M)}:${two(Math.floor(d.S))}`;
      if (cell.v < 1) return time;
      return `${d.y}-${two(d.m)}-${two(d.d)}` + (d.H || d.M || d.S ? ` ${time}` : "");
    }
    return cell.v;
  }

  async function readSpreadsheetFile(file) {
    const XLSX = await loadXlsx();
    const isText = /\.(csv|tsv|txt)$/i.test(file.name);
    const book = isText
      ? XLSX.read((await file.text()).replace(/^\uFEFF/, ""), { type: "string", raw: true })
      : XLSX.read(await file.arrayBuffer(), { type: "array", cellNF: true });
    const sheets = book.SheetNames.map((name) => {
      const ws = book.Sheets[name];
      const rows = [];
      if (ws && ws["!ref"]) {
        const range = XLSX.utils.decode_range(ws["!ref"]);
        for (let r = range.s.r; r <= range.e.r; r++) {
          const row = [];
          for (let c = range.s.c; c <= range.e.c; c++) {
            row.push(cellValue(ws[XLSX.utils.encode_cell({ r, c })]));
          }
          rows.push(row);
        }
      }
      return { name, rows };
    });
    const base = file.name.replace(/\.[^.]+$/, "") || "sheet";
    if (isText && sheets[0]) sheets[0].name = base;
    return { name: file.name, base, sheets: sheets.length ? sheets : [{ name: "Sheet1", rows: [] }], index: 0 };
  }

  function toSheet(rows) {
    const XLSX = window.XLSX;
    return XLSX.utils.aoa_to_sheet(rows.map((r, i) => (i ? r.map(typed) : r)));
  }

  function toCsv(rows) {
    const XLSX = window.XLSX;
    return "\uFEFF" + XLSX.utils.sheet_to_csv(XLSX.utils.aoa_to_sheet(rows));
  }

  function toJson(rows) {
    const [head = [], ...body] = rows;
    const seen = {};
    const keys = head.map((h, i) => {
      let k = String(h) || `column${i + 1}`;
      while (seen[k]) k += `_${++seen[k]}`;
      seen[k] = 1;
      return k;
    });
    return JSON.stringify(
      body.map((r) => Object.fromEntries(keys.map((k, i) => [k, typed(r[i] ?? "")]))),
      null,
      2
    );
  }

  function sheetName(name, used) {
    const clean = String(name).replace(/[\\/?*[\]:]/g, " ").slice(0, 31) || "Sheet";
    let out = clean;
    let n = 2;
    while (used.has(out.toLowerCase())) out = `${clean.slice(0, 27)} ${n++}`;
    used.add(out.toLowerCase());
    return out;
  }

  function rowsToBytes(rows, type, name) {
    if (type === "csv") return new TextEncoder().encode(toCsv(rows));
    if (type === "json") return new TextEncoder().encode(toJson(rows));
    const XLSX = window.XLSX;
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, toSheet(rows), sheetName(name, new Set()));
    return new Uint8Array(XLSX.write(book, { type: "array", bookType: "xlsx" }));
  }

  function makeZip(entries) {
    const table = Array.from({ length: 256 }, (_, n) => {
      for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
      return n >>> 0;
    });
    const crc = (d) => {
      let c = -1;
      for (const b of d) c = table[(c ^ b) & 255] ^ (c >>> 8);
      return (c ^ -1) >>> 0;
    };
    const rec = (size, fields) => {
      const v = new DataView(new ArrayBuffer(size));
      fields.forEach(([at, n, len]) => (len === 4 ? v.setUint32(at, n, true) : v.setUint16(at, n, true)));
      return new Uint8Array(v.buffer);
    };
    const local = [];
    const central = [];
    let offset = 0;
    for (const { name, data } of entries) {
      const n = new TextEncoder().encode(name);
      const c = crc(data);
      const len = data.length;
      local.push(rec(30, [[0, 0x04034b50, 4], [4, 20], [6, 0x800], [12, 33], [14, c, 4], [18, len, 4], [22, len, 4], [26, n.length]]), n, data);
      central.push(rec(46, [[0, 0x02014b50, 4], [4, 20], [6, 20], [8, 0x800], [14, 33], [16, c, 4], [20, len, 4], [24, len, 4], [28, n.length], [42, offset, 4]]), n);
      offset += 30 + n.length + len;
    }
    const size = central.reduce((s, p) => s + p.length, 0);
    return new Blob(
      [...local, ...central, rec(22, [[0, 0x06054b50, 4], [8, entries.length], [10, entries.length], [12, size, 4], [16, offset, 4]])],
      { type: "application/zip" }
    );
  }

  /* ---------- Dropzone ---------- */
  function makeDropzone(multiple, titleText, subText, onFiles) {
    const zone = el("div", "select-drop-box it-dropzone");
    zone.setAttribute("role", "button");
    zone.tabIndex = 0;
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ACCEPT;
    input.multiple = !!multiple;
    input.hidden = true;

    zone.appendChild(input);
    zone.appendChild(el("div", "it-drop-title", titleText));
    zone.appendChild(el("p", "it-drop-sub", subText));
    const chips = el("div", "it-chip-row");
    [".xlsx", ".xls", ".csv", ".tsv", ".ods"].forEach((t) => chips.appendChild(el("span", "it-drop-pill", t)));
    zone.appendChild(chips);
    const btn = el("button", "btn-primary-green", multiple ? "Choose CSV / Excel files" : "Choose CSV / Excel file");
    btn.type = "button";
    zone.appendChild(btn);

    const open = () => input.click();
    btn.addEventListener("click", (e) => { e.stopPropagation(); open(); });
    zone.addEventListener("click", open);
    zone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    });
    input.addEventListener("change", () => {
      const list = [...input.files];
      input.value = "";
      if (list.length) onFiles(list);
    });
    ["dragenter", "dragover"].forEach((ev) => zone.addEventListener(ev, (e) => {
      e.preventDefault();
      zone.classList.add("drag-active");
    }));
    ["dragleave", "drop"].forEach((ev) => zone.addEventListener(ev, (e) => {
      e.preventDefault();
      zone.classList.remove("drag-active");
    }));
    zone.addEventListener("drop", (e) => {
      const list = [...(e.dataTransfer?.files || [])];
      if (list.length) onFiles(list);
    });
    return { zone, trigger: open };
  }

  /* ---------- Tool Specifications (all 16) ---------- */
  function buildToolSpec(toolId, ctx) {
    const { getFiles, setMsg, update, getSort } = ctx;
    const first = () => getFiles()[0];
    const currentRows = () => activeRows(first());

    switch (toolId) {
      case "xlsx-view": {
        const qIn = el("input", "it-input xl-search");
        qIn.placeholder = "Search all or one column…";
        qIn.setAttribute("aria-label", "Search");
        const colSel = makeSelect([], "", () => update());
        colSel.dataset.cols = "1";
        colSel.dataset.all = "true";
        qIn.addEventListener("input", () => update());
        return {
          buildOpts: (box) => {
            box.appendChild(makeField("Search", qIn));
            box.appendChild(makeField("Column", colSel));
          },
          sortable: true,
          run: ([head = [], ...body]) => {
            const q = qIn.value.toLowerCase();
            const col = colSel.value;
            let out = body.filter((r) => !q || (col === "" ? r : [r[+col]]).some((v) => String(v ?? "").toLowerCase().includes(q)));
            const sort = getSort();
            if (sort) {
              out = [...out].sort((a, b) => sort.dir * String(a[sort.col] ?? "").localeCompare(String(b[sort.col] ?? ""), undefined, { numeric: true }));
            }
            return [head, ...out];
          },
        };
      }

      case "xlsx-convert": {
        const allBtn = el("button", "it-chip xl-accent-btn", "All sheets as CSV (ZIP)");
        allBtn.type = "button";
        allBtn.addEventListener("click", () => {
          const f = first();
          if (!f) return;
          const used = new Set();
          const entries = f.sheets.map((s) => ({
            name: `${sheetName(s.name, used)}.csv`,
            data: rowsToBytes(s.rows, "csv"),
          }));
          triggerDownload(makeZip(entries), `${f.base}-sheets.zip`, "application/zip");
          setMsg(`Exported ${entries.length} sheets as ZIP.`, true);
        });
        return {
          buildOpts: (box) => { box.appendChild(allBtn); },
          run: (rows) => rows,
        };
      }

      case "xlsx-merge": {
        const modeSel = makeSelect([["one", "One table"], ["many", "Excel with a sheet per file"]], "one", () => update());
        const srcChk = makeCheck("Add source file column", false, () => update());
        return {
          multi: true,
          buildOpts: (box) => {
            box.appendChild(makeField("Result", modeSel));
            box.appendChild(srcChk.wrap);
          },
          run: () => {
            const tables = getFiles().map((f) => ({
              name: f.name,
              rows: activeRows(f).filter((r) => r.some((v) => v !== "")),
            }));
            const keysOf = (head) => {
              const n = {};
              return head.map((h) => {
                const t = String(h ?? "").trim();
                n[t] = (n[t] || 0) + 1;
                return JSON.stringify([t, n[t]]);
              });
            };
            const keys = [...new Set(tables.flatMap((t) => keysOf(t.rows[0] || [])))];
            const out = [[...keys.map((k) => JSON.parse(k)[0]), ...(srcChk.input.checked ? ["Source file"] : [])]];
            for (const t of tables) {
              const own = keysOf(t.rows[0] || []);
              const at = keys.map((k) => own.indexOf(k));
              for (const r of t.rows.slice(1)) {
                out.push([...at.map((i) => (i < 0 ? "" : r[i] ?? "")), ...(srcChk.input.checked ? [t.name] : [])]);
              }
            }
            return out;
          },
          download: (type) => {
            if (modeSel.value !== "many") return false;
            if (type !== "xlsx") {
              setMsg("Separate sheets can only be saved as Excel (.xlsx).");
              return true;
            }
            const XLSX = window.XLSX;
            const book = XLSX.utils.book_new();
            const used = new Set();
            getFiles().forEach((f) => XLSX.utils.book_append_sheet(book, toSheet(activeRows(f)), sheetName(f.base, used)));
            XLSX.writeFile(book, "merged.xlsx");
            setMsg(`Saved merged.xlsx (${getFiles().length} sheets).`);
            return true;
          },
        };
      }

      case "xlsx-split": {
        const sizeIn = el("input", "it-input xl-num");
        sizeIn.type = "number";
        sizeIn.min = "1";
        sizeIn.value = "1000";
        const typeSel = makeSelect([["csv", "CSV"], ["xlsx", "Excel (.xlsx)"]], "csv");
        const zipBtn = el("button", "btn-action-red xl-primary-btn", "Download ZIP");
        zipBtn.type = "button";
        zipBtn.addEventListener("click", () => {
          const f = first();
          if (!f) return;
          const [head = [], ...body] = currentRows();
          const size = Math.max(1, Math.floor(+sizeIn.value) || 1000);
          const type = typeSel.value;
          const count = Math.ceil(body.length / size);
          if (!count) return setMsg("There are no data rows to split.");
          if (count > 500) return setMsg("That makes more than 500 files. Use more rows per file.");
          const parts = Array.from({ length: count }, (_, i) => ({
            name: `${f.base}-part${i + 1}.${type}`,
            data: rowsToBytes([head, ...body.slice(i * size, (i + 1) * size)], type, `Part ${i + 1}`),
          }));
          triggerDownload(makeZip(parts), `${f.base}-split.zip`, "application/zip");
          setMsg(`Created ${count} files in ${f.base}-split.zip.`, true);
        });
        return {
          noSave: true,
          buildOpts: (box) => {
            box.appendChild(makeField("Rows per file", sizeIn));
            box.appendChild(makeField("Format", typeSel));
            box.appendChild(zipBtn);
          },
          run: (rows) => rows,
        };
      }

      case "xlsx-dedupe": {
        const colSel = makeSelect([], "", () => update());
        colSel.dataset.cols = "1";
        colSel.dataset.all = "true";
        const ncChk = makeCheck("Ignore capital letters & extra spaces", true, () => update());
        return {
          buildOpts: (box) => {
            box.appendChild(makeField("Compare", colSel));
            box.appendChild(ncChk.wrap);
          },
          run: ([head = [], ...body]) => {
            const col = colSel.value;
            const seen = new Set();
            const out = body.filter((r) => {
              const cells = col === "" ? r : [r[+col]];
              const key = JSON.stringify(cells.map((v) => (ncChk.input.checked ? String(v ?? "").trim().toLowerCase() : String(v ?? ""))));
              if (col !== "" && String(r[+col] ?? "").trim() === "") return true;
              if (seen.has(key)) return false;
              seen.add(key);
              return true;
            });
            setMsg(`Removed ${body.length - out.length} duplicate rows.`);
            return [head, ...out];
          },
        };
      }

      case "xlsx-clean": {
        const trimChk = makeCheck("Trim extra spaces", true, () => update());
        const rowsChk = makeCheck("Remove empty rows", true, () => update());
        const colsChk = makeCheck("Remove empty columns", true, () => update());
        const caseSel = makeSelect([["", "Keep"], ["upper", "UPPER"], ["lower", "lower"], ["title", "Title Case"]], "", () => update());
        return {
          buildOpts: (box) => {
            box.appendChild(trimChk.wrap);
            box.appendChild(rowsChk.wrap);
            box.appendChild(colsChk.wrap);
            box.appendChild(makeField("Case", caseSel));
          },
          run: (rows) => {
            const mode = caseSel.value;
            let out = rows.map((r, i) =>
              r.map((v) => {
                if (typeof v !== "string") return v;
                if (trimChk.input.checked) v = v.trim().replace(/[ \t\u00a0]+/g, " ");
                if (i && mode === "upper") v = v.toUpperCase();
                if (i && mode === "lower") v = v.toLowerCase();
                if (i && mode === "title") v = v.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
                return v;
              })
            );
            const filled = (v) => String(v ?? "").trim() !== "";
            if (rowsChk.input.checked) out = out.filter((r, i) => !i || r.some(filled));
            if (colsChk.input.checked && out[0]) {
              const keep = out[0].map((_, c) => out.some((r) => filled(r[c])));
              out = out.map((r) => r.filter((_, c) => keep[c]));
            }
            return out;
          },
        };
      }

      case "xlsx-columns": {
        const picker = el("div", "xl-col-picker");
        let order = [];
        const drawPicker = () => {
          picker.textContent = "";
          order.forEach((c, n) => {
            const row = el("div", "xl-col-item");
            const lbl = el("label", "opt-check it-check xl-check");
            const chk = document.createElement("input");
            chk.type = "checkbox";
            chk.checked = c.keep;
            chk.addEventListener("change", () => { c.keep = chk.checked; update(); });
            lbl.appendChild(chk);
            lbl.appendChild(el("span", "", c.name || `Column ${c.i + 1}`));
            row.appendChild(lbl);
            if (n > 0) {
              const up = el("button", "it-chip xl-move-btn", "↑");
              up.type = "button";
              up.setAttribute("aria-label", "Move up");
              up.addEventListener("click", () => {
                [order[n - 1], order[n]] = [order[n], order[n - 1]];
                drawPicker();
                update();
              });
              row.appendChild(up);
            }
            picker.appendChild(row);
          });
        };
        return {
          buildOpts: (box) => { box.appendChild(picker); },
          loaded: () => {
            const head = currentRows()[0] || [];
            order = head.map((name, i) => ({ name: cleanText(name), i, keep: true }));
            drawPicker();
          },
          run: (rows) => {
            const keep = order.filter((c) => c.keep);
            return rows.map((r) => keep.map((c) => r[c.i] ?? ""));
          },
        };
      }

      case "xlsx-replace": {
        const findIn = el("input", "it-input"); findIn.placeholder = "Find text"; findIn.setAttribute("aria-label", "Find");
        const withIn = el("input", "it-input"); withIn.placeholder = "Replace with"; withIn.setAttribute("aria-label", "Replace with");
        const colSel = makeSelect([], "", () => update());
        colSel.dataset.cols = "1";
        colSel.dataset.all = "true";
        const matchChk = makeCheck("Match capitals", false, () => update());
        const wholeChk = makeCheck("Whole cell only", false, () => update());
        findIn.addEventListener("input", () => update());
        withIn.addEventListener("input", () => update());
        return {
          buildOpts: (box) => {
            box.appendChild(makeField("Find", findIn));
            box.appendChild(makeField("Replace with", withIn));
            box.appendChild(makeField("Column", colSel));
            box.appendChild(matchChk.wrap);
            box.appendChild(wholeChk.wrap);
          },
          run: ([head = [], ...body]) => {
            const find = findIn.value;
            if (!find) return [head, ...body];
            const src = find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const re = new RegExp(wholeChk.input.checked ? `^${src}$` : src, matchChk.input.checked ? "g" : "gi");
            const col = colSel.value;
            const rep = withIn.value;
            let changed = 0;
            const out = body.map((r) =>
              r.map((v, c) => {
                if (col !== "" && c !== +col) return v;
                const s = String(v ?? "");
                const next = s.replace(re, () => rep);
                if (next === s) return v;
                changed++;
                return next;
              })
            );
            setMsg(`Changed ${changed} cells.`);
            return [head, ...out];
          },
        };
      }

      case "xlsx-compare": {
        const keySel = makeSelect([], "0", () => update());
        keySel.dataset.cols = "1";
        return {
          need: 2,
          buildOpts: (box) => { box.appendChild(makeField("Match rows by", keySel)); },
          run: () => {
            const [a, b] = getFiles().map(activeRows);
            const head = a[0] || [];
            const other = (b[0] || []).map(cleanText);
            const k = +keySel.value || 0;
            const k2 = other.indexOf(cleanText(head[k]));
            if (k2 < 0) {
              setMsg(`The second file has no "${colTitle(head, k)}" column.`);
              return null;
            }
            const names = head.map(cleanText);
            const at = names.map((n, i) => {
              const nth = names.slice(0, i).filter((x) => x === n).length;
              return other.map((x, j) => (x === n ? j : -1)).filter((j) => j >= 0)[nth] ?? -1;
            });
            const extra = other.map((_, j) => j).filter((j) => !at.includes(j));
            const pool = new Map();
            for (const r of dataRows(b)) {
              const key = cleanText(r[k2]);
              if (!pool.has(key)) pool.set(key, []);
              pool.get(key).push(r);
            }
            const buildRow = (status, changed, r, map) => [status, changed, ...map.map((i) => (i < 0 ? "" : r[i] ?? ""))];
            const out = [["Status", "What changed", ...head.map((_, i) => colTitle(head, i)), ...extra.map((j) => colTitle(b[0], j))]];
            const all = [...at, ...extra];
            for (const r of dataRows(a)) {
              const match = pool.get(cleanText(r[k]))?.shift();
              if (!match) {
                out.push(buildRow("Removed", "", r, [...head.map((_, i) => i), ...extra.map(() => -1)]));
                continue;
              }
              const changes = head
                .map((_, i) => (at[i] >= 0 && String(r[i] ?? "") !== String(match[at[i]] ?? "") ? `${colTitle(head, i)}: ${r[i]} → ${match[at[i]]}` : ""))
                .filter(Boolean);
              if (changes.length) out.push(buildRow("Changed", changes.join("; "), match, all));
            }
            for (const left of pool.values()) {
              for (const r of left) out.push(buildRow("Added", "", r, all));
            }
            const missing = head.filter((_, i) => at[i] < 0).map(cleanText);
            setMsg(`${out.length - 1} differences.` + (missing.length ? ` Not in second file: ${missing.join(", ")}.` : ""));
            return out;
          },
        };
      }

      case "xlsx-lookup": {
        const k1Sel = makeSelect([], "0", () => update()); k1Sel.dataset.cols = "1";
        const k2Sel = makeSelect([], "0", () => update()); k2Sel.dataset.cols = "2";
        return {
          need: 2,
          buildOpts: (box) => {
            box.appendChild(makeField("Column in first file", k1Sel));
            box.appendChild(makeField("Matches column in second", k2Sel));
          },
          run: () => {
            const [a, b] = getFiles().map(activeRows);
            const k = +k1Sel.value || 0;
            const k2 = +k2Sel.value || 0;
            const norm = (v) => cleanText(v).toLowerCase();
            const map = new Map();
            for (const r of dataRows(b)) {
              if (cleanText(r[k2]) && !map.has(norm(r[k2]))) map.set(norm(r[k2]), r);
            }
            const add = (b[0] || []).map((_, i) => i).filter((i) => i !== k2);
            let found = 0;
            const body = dataRows(a).map((r) => {
              const m = map.get(norm(r[k]));
              if (m) found++;
              return [...r, ...add.map((i) => (m ? m[i] ?? "" : ""))];
            });
            setMsg(`Matched ${found} of ${body.length} rows.`);
            return [[...(a[0] || []), ...add.map((i) => colTitle(b[0], i))], ...body];
          },
        };
      }

      case "xlsx-pivot": {
        const gSel = makeSelect([], "0", () => update()); gSel.dataset.cols = "1";
        const fnSel = makeSelect([
          ["count", "Count rows"],
          ["sum", "Sum"],
          ["avg", "Average"],
          ["min", "Minimum"],
          ["max", "Maximum"],
        ], "count", () => update());
        const vSel = makeSelect([], "0", () => update()); vSel.dataset.cols = "1";
        return {
          buildOpts: (box) => {
            box.appendChild(makeField("Group by", gSel));
            box.appendChild(makeField("Calculate", fnSel));
            box.appendChild(makeField("Of column", vSel));
          },
          run: (rows) => {
            const g = +gSel.value || 0;
            const v = +vSel.value || 0;
            const fn = fnSel.value;
            const groups = new Map();
            let skipped = 0;
            for (const r of dataRows(rows)) {
              const key = cleanText(r[g]);
              if (!groups.has(key)) groups.set(key, { count: 0, nums: 0, sum: 0, min: Infinity, max: -Infinity });
              const s = groups.get(key);
              const n = toNum(r[v]);
              s.count++;
              if (n === null) { skipped++; continue; }
              s.nums++;
              s.sum += n;
              s.min = Math.min(s.min, n);
              s.max = Math.max(s.max, n);
            }
            const calc = (s) => (fn === "count" ? s.count : !s.nums ? "" : roundNum(fn === "avg" ? s.sum / s.nums : s[fn]));
            if (fn !== "count" && skipped) setMsg(`Ignored ${skipped} non-numeric cells.`);
            const label = fn === "count" ? "Count" : `${fn} of ${colTitle(rows[0], v)}`;
            return [[colTitle(rows[0], g), label], ...[...groups].map(([key, s]) => [key, calc(s)])];
          },
        };
      }

      case "xlsx-filter": {
        const colSel = makeSelect([], "0", () => update()); colSel.dataset.cols = "1";
        const opSel = makeSelect([
          ["has", "contains"],
          ["not", "does not contain"],
          ["eq", "equals"],
          ["ne", "does not equal"],
          ["gt", "greater than"],
          ["lt", "less than"],
          ["empty", "is empty"],
          ["full", "is not empty"],
        ], "has", () => update());
        const qIn = el("input", "it-input");
        qIn.placeholder = "Value";
        qIn.setAttribute("aria-label", "Value");
        qIn.addEventListener("input", () => update());
        return {
          buildOpts: (box) => {
            box.appendChild(makeField("Column", colSel));
            box.appendChild(makeField("Condition", opSel));
            box.appendChild(makeField("Value", qIn));
          },
          run: ([head = [], ...body]) => {
            const c = +colSel.value || 0;
            const op = opSel.value;
            const q = cleanText(qIn.value).toLowerCase();
            const n = toNum(q);
            if (!q && op !== "empty" && op !== "full") return [head, ...body];
            return [
              head,
              ...body.filter((r) => {
                const v = cleanText(r[c]).toLowerCase();
                const x = toNum(v);
                const diff = n !== null ? (x === null ? NaN : x - n) : (v ? v.localeCompare(q) : NaN);
                return {
                  has: v.includes(q),
                  not: !v.includes(q),
                  eq: v === q,
                  ne: v !== q,
                  gt: diff > 0,
                  lt: diff < 0,
                  empty: !v,
                  full: !!v,
                }[op];
              }),
            ];
          },
        };
      }

      case "xlsx-splitcol": {
        const colSel = makeSelect([], "0", () => update()); colSel.dataset.cols = "1";
        const sepSel = makeSelect([
          [" ", "Space"],
          [",", "Comma"],
          ["-", "Hyphen"],
          ["@", "@"],
          ["other", "Other"],
        ], " ", () => { customWrap.hidden = sepSel.value !== "other"; update(); });
        const customIn = el("input", "it-input"); customIn.placeholder = "Custom separator"; customIn.addEventListener("input", () => update());
        const customWrap = makeField("Separator", customIn);
        customWrap.hidden = true;
        const keepChk = makeCheck("Keep original", false, () => update());
        return {
          buildOpts: (box) => {
            box.appendChild(makeField("Column", colSel));
            box.appendChild(makeField("Split at", sepSel));
            box.appendChild(customWrap);
            box.appendChild(keepChk.wrap);
          },
          run: ([head = [], ...body]) => {
            const c = +colSel.value || 0;
            const sep = sepSel.value === "other" ? customIn.value : sepSel.value;
            if (!sep) return [head, ...body];
            const parts = body.map((r) => (sep === " " ? cleanText(r[c]).split(/\s+/) : String(r[c] ?? "").split(sep).map((s) => s.trim())));
            const count = parts.reduce((m, p) => Math.max(m, p.length), 1);
            if (count > 50) {
              setMsg("That makes more than 50 columns. Choose another separator.");
              return null;
            }
            const splice = (r, add) => [...r.slice(0, c), ...(keepChk.input.checked ? [r[c] ?? ""] : []), ...add, ...r.slice(c + 1)];
            return [
              splice(head, Array.from({ length: count }, (_, i) => `${colTitle(head, c)} ${i + 1}`)),
              ...body.map((r, i) => splice(r, Array.from({ length: count }, (_, j) => parts[i][j] ?? ""))),
            ];
          },
        };
      }

      case "xlsx-combine": {
        const aSel = makeSelect([], "0", () => update()); aSel.dataset.cols = "1";
        const bSel = makeSelect([], "0", () => update()); bSel.dataset.cols = "1";
        const sepIn = el("input", "it-input xl-sep"); sepIn.value = " "; sepIn.addEventListener("input", () => update());
        const nameIn = el("input", "it-input"); nameIn.placeholder = "Combined"; nameIn.addEventListener("input", () => update());
        return {
          buildOpts: (box) => {
            box.appendChild(makeField("First", aSel));
            box.appendChild(makeField("Second", bSel));
            box.appendChild(makeField("Between", sepIn));
            box.appendChild(makeField("New column name", nameIn));
          },
          run: ([head = [], ...body]) => {
            const a = +aSel.value || 0;
            const b = +bSel.value || 0;
            return [
              [...head, cleanText(nameIn.value) || "Combined"],
              ...body.map((r) => [...r, [r[a], r[b]].filter((v) => cleanText(v) !== "").join(sepIn.value)]),
            ];
          },
        };
      }

      case "xlsx-stats": {
        return {
          buildOpts: () => {},
          run: (rows) => {
            const head = rows[0] || [];
            const body = dataRows(rows);
            return [
              ["Column", "Filled", "Empty", "Unique", "Numbers", "Sum", "Average", "Min", "Max"],
              ...head.map((_, c) => {
                const filled = body.map((r) => cleanText(r[c])).filter(Boolean);
                const nums = filled.map(toNum).filter((n) => n !== null);
                const sum = nums.reduce((s, n) => s + n, 0);
                const calc = nums.length
                  ? [
                      roundNum(sum),
                      roundNum(sum / nums.length),
                      nums.reduce((m, n) => Math.min(m, n)),
                      nums.reduce((m, n) => Math.max(m, n)),
                    ]
                  : ["", "", "", ""];
                return [colTitle(head, c), filled.length, body.length - filled.length, new Set(filled).size, nums.length, ...calc];
              }),
            ];
          },
        };
      }

      case "xlsx-sql": {
        const tIn = el("input", "it-input"); tIn.value = "my_table";
        const dbSel = makeSelect([["mysql", "MySQL"], ["std", "PostgreSQL / SQLite"]], "mysql");
        const sqlBtn = el("button", "btn-action-red xl-primary-btn", "Download .sql");
        sqlBtn.type = "button";
        sqlBtn.addEventListener("click", () => {
          const f = first();
          if (!f) return;
          const rows = currentRows();
          const body = dataRows(rows);
          const mysql = dbSel.value === "mysql";
          if (!body.length) return setMsg("There are no data rows.");
          const q = mysql ? "`" : '"';
          const qName = (s) => `${q}${String(s).replaceAll(q, q + q)}${q}`;
          const used = new Set();
          const cols = (rows[0] || []).map((_, i) => {
            let c = colTitle(rows[0], i);
            let n = 2;
            while (used.has(c.toLowerCase())) c = `${colTitle(rows[0], i)}_${n++}`;
            used.add(c.toLowerCase());
            return qName(c);
          }).join(", ");
          const valSql = (v) => {
            if (v === "" || v === undefined || v === null) return "NULL";
            const t = typed(v);
            if (typeof t === "number") return t;
            const s = mysql ? String(t).replace(/\\/g, "\\\\") : String(t);
            return `'${s.replace(/'/g, "''")}'`;
          };
          const tbl = qName(cleanText(tIn.value) || "my_table");
          if (!cleanText(tIn.value)) return setMsg("Please enter a table name.", false, true);
          const lines = body.map((r) => `INSERT INTO ${tbl} (${cols}) VALUES (${r.map(valSql).join(", ")});`);
          triggerDownload(`${lines.join("\n")}\n`, `${f.base}.sql`, "text/sql;charset=utf-8");
          setMsg(`Wrote ${lines.length} INSERT statements. Create the table first.`, true);
        });
        return {
          noSave: true,
          buildOpts: (box) => {
            box.appendChild(makeField("Table name", tIn));
            box.appendChild(makeField("Database", dbSel));
            box.appendChild(sqlBtn);
          },
          run: (rows) => rows,
        };
      }

      default:
        return { buildOpts: () => {}, run: (rows) => rows };
    }
  }

  /* ---------- Mount entry ---------- */
  function mount(toolId, root) {
    root.textContent = "";
    let files = [];
    let result = null;
    let sort = null;
    let extraMsg = "";

    const setMsg = (t, isOk = false, isErr = false) => {
      extraMsg = t;
      if (statusLine) {
        statusLine.textContent = t;
        statusLine.className = `it-status xl-status${isOk ? " ok" : isErr ? " err" : ""}`;
      }
      if (isOk && t) window.DocPressToast?.success(t, "Success");
      if (isErr && t) window.DocPressToast?.error(t, "Failed");
    };
    const getFiles = () => files;
    const getSort = () => sort;

    let statusLine = null;
    const spec = buildToolSpec(toolId, { getFiles, setMsg, update: renderPreview, getSort });

    const work = el("div", "xl-workbench");
    work.hidden = true;

    const fileList = el("ul", "xl-file-list");
    const addMoreRow = el("div", "xl-add-row");
    const addMoreBtn = el("button", "it-chip xl-accent-btn", spec.multi ? "+ Add files" : spec.need ? "+ Add 2nd file" : "Replace file");
    addMoreBtn.type = "button";
    const clearBtn = el("button", "it-chip", "Clear all");
    clearBtn.type = "button";
    addMoreRow.appendChild(addMoreBtn);
    addMoreRow.appendChild(clearBtn);

    const fileBar = el("div", "xl-file-bar");
    fileBar.appendChild(fileList);
    fileBar.appendChild(addMoreRow);

    const optsBox = el("div", "xl-opts-box");
    spec.buildOpts(optsBox);
    const hasOpts = optsBox.childNodes.length > 0;

    const saveBar = el("div", "xl-save-bar");
    saveBar.hidden = true;
    saveBar.appendChild(el("span", "opt-label xl-save-lbl", "Download"));
    [
      ["xlsx", "Excel (.xlsx)"],
      ["csv", "CSV"],
      ["json", "JSON"],
    ].forEach(([type, label]) => {
      const b = el("button", "it-chip xl-dl-btn", label);
      b.type = "button";
      b.addEventListener("click", () => {
        if (!result || !files.length) return;
        if (spec.download && spec.download(type)) {
          statusLine.textContent = extraMsg;
          return;
        }
        const base = spec.multi ? "merged" : `${files[0].base}-${toolId.replace(/^xlsx-/, "")}`;
        try {
          const data = rowsToBytes(result, type, spec.multi ? "Merged" : files[0].sheets[files[0].index].name);
          const mime = type === "csv" ? "text/csv;charset=utf-8" : type === "json" ? "application/json" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
          triggerDownload(data, `${base}.${type}`, mime);
          statusLine.textContent = `Saved ${base}.${type}.`;
          statusLine.className = "it-status xl-status ok";
          window.DocPressToast?.success(`Saved ${base}.${type}.`, "Download Complete");
        } catch {
          statusLine.textContent = "Could not create the file. It may be too large for Excel.";
          statusLine.className = "it-status xl-status err";
          window.DocPressToast?.error("Could not create the file. It may be too large for Excel.", "Export Failed");
        }
      });
      saveBar.appendChild(b);
    });

    statusLine = el("p", "it-status xl-status", "");
    const scrollWrap = el("div", "xl-table-wrap");

    work.appendChild(fileBar);
    if (hasOpts) work.appendChild(optsBox);
    work.appendChild(saveBar);
    work.appendChild(statusLine);
    work.appendChild(scrollWrap);

    function renderPreview() {
      extraMsg = "";
      saveBar.hidden = true;
      scrollWrap.textContent = "";
      result = null;
      statusLine.className = "it-status xl-status";

      if (!files.length) {
        statusLine.textContent = "";
        return;
      }
      if (spec.need && files.length < spec.need) {
        statusLine.textContent = "Now add the second file.";
        return;
      }
      if (!spec.multi && files.some((f) => !activeRows(f).length)) {
        statusLine.textContent = "This sheet is empty.";
        return;
      }

      result = spec.run(spec.multi || spec.need ? null : activeRows(files[0]));
      if (!result) {
        statusLine.textContent = extraMsg;
        return;
      }

      saveBar.hidden = !!spec.noSave;
      const [head = [], ...body] = result;
      const tbl = el("table", "xl-table");
      const thead = document.createElement("thead");
      const htr = document.createElement("tr");
      head.forEach((h, i) => {
        const th = el("th", spec.sortable ? "xl-sort" : "");
        const arrow = spec.sortable && sort && sort.col === i ? (sort.dir > 0 ? " ▲" : " ▼") : "";
        th.textContent = `${h ?? ""}${arrow}`;
        if (spec.sortable) {
          th.tabIndex = 0;
          const toggleSort = () => {
            sort = { col: i, dir: sort && sort.col === i ? -sort.dir : 1 };
            renderPreview();
          };
          th.addEventListener("click", toggleSort);
          th.addEventListener("keydown", (e) => { if (e.key === "Enter") toggleSort(); });
        }
        htr.appendChild(th);
      });
      thead.appendChild(htr);
      tbl.appendChild(thead);

      const tbody = document.createElement("tbody");
      body.slice(0, 200).forEach((r) => {
        const tr = document.createElement("tr");
        const statusCell = toolId === "xlsx-compare" ? String(r[0] || "").toLowerCase() : "";
        if (statusCell === "added" || statusCell === "removed" || statusCell === "changed") {
          tr.className = `xl-row-${statusCell}`;
        }
        for (let i = 0; i < Math.max(head.length, r.length); i++) {
          const td = document.createElement("td");
          td.textContent = String(r[i] ?? "");
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      scrollWrap.appendChild(tbl);

      const count = `${body.length} rows, ${head.length} columns${body.length > 200 ? " (showing first 200)" : ""}`;
      statusLine.textContent = extraMsg ? `${extraMsg} · ${count}` : count;
    }

    function syncLoaded() {
      sort = null;
      const showWork = files.length > 0;
      drop.zone.hidden = showWork;
      work.hidden = !showWork;

      fileList.textContent = "";
      files.forEach((f, i) => {
        const li = el("li", "xl-file-item");
        li.appendChild(el("span", "xl-file-name", f.name));
        if (f.sheets.length > 1) {
          const sel = makeSelect(
            f.sheets.map((s, idx) => [idx, s.name]),
            f.index,
            (v) => { f.index = +v; syncLoaded(); },
            "it-select xl-sheet-sel"
          );
          sel.setAttribute("aria-label", "Sheet");
          li.appendChild(sel);
        }
        const rm = el("button", "it-chip xl-rm-btn", "Remove");
        rm.type = "button";
        rm.addEventListener("click", () => { files.splice(i, 1); syncLoaded(); });
        li.appendChild(rm);
        fileList.appendChild(li);
      });

      // Refresh column menus inside optsBox while preserving selections
      const head0 = files[0]?.sheets[files[0].index].rows[0] || [];
      const head1 = files[1]?.sheets[files[1].index].rows[0] || [];
      optsBox.querySelectorAll("select[data-cols]").forEach((s) => {
        fillColumnSelect(s, s.dataset.cols === "2" ? head1 : head0, s.dataset.all === "true");
      });

      if (files.length && spec.loaded && activeRows(files[0]).length) spec.loaded();
      optsBox.hidden = !hasOpts || !files.length;
      renderPreview();
    }

    async function handleFiles(list) {
      if (!list.length) return;
      const allowed = ACCEPT.split(",").map((s) => s.trim().toLowerCase());
      const valid = [];
      for (const f of list) {
        const dot = f.name.lastIndexOf(".");
        const ext = dot >= 0 ? f.name.slice(dot).toLowerCase() : "";
        if (!allowed.includes(ext)) {
          const msg = `Unsupported file "${f.name}". Use CSV, TSV, TXT, XLSX, XLS, XLSM, or ODS.`;
          statusLine.textContent = msg;
          statusLine.className = "it-status xl-status err";
          window.DocPressToast?.error(msg, "Invalid File Type");
          continue;
        }
        if (f.size === 0) {
          const msg = `"${f.name}" is empty (0 bytes).`;
          statusLine.textContent = msg;
          statusLine.className = "it-status xl-status err";
          window.DocPressToast?.error(msg, "Empty File");
          continue;
        }
        valid.push(f);
      }
      if (!valid.length) return;
      statusLine.textContent = "Reading spreadsheet…";
      statusLine.className = "it-status xl-status";
      work.hidden = false;
      drop.zone.hidden = true;
      try {
        const slice = spec.multi ? valid : valid.slice(0, spec.need || 1);
        const read = await Promise.all(slice.map(readSpreadsheetFile));
        files = spec.multi
          ? files.concat(read)
          : spec.need
            ? files.concat(read).slice(0, spec.need)
            : read;
        syncLoaded();
      } catch {
        statusLine.textContent = "Could not read that file. It may be damaged or password protected.";
        statusLine.className = "it-status xl-status err";
        window.DocPressToast?.error("Could not read that file. It may be damaged or password protected.", "Read Failed");
        if (!files.length) {
          drop.zone.hidden = false;
          work.hidden = true;
        }
      }
    }

    const drop = makeDropzone(
      !!(spec.multi || spec.need),
      spec.need === 2 ? "Drop 2 CSV or Excel files" : spec.multi ? "Drop CSV or Excel files to merge" : "Drop a CSV or Excel file",
      "Reads .xlsx, .xls, .xlsm, .ods, .csv & .tsv right in your browser — zero uploads.",
      handleFiles
    );

    addMoreBtn.addEventListener("click", drop.trigger);
    clearBtn.addEventListener("click", () => { files = []; syncLoaded(); });

    root.appendChild(drop.zone);
    root.appendChild(work);
  }

  window.DocPressExcelTools = { mount };
})();
