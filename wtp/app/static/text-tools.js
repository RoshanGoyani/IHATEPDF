/* DocPress Text & Dev Studio — 14 Client-Side Text, Data, Encoding & Barcode Tools
 * Runs 100% in the browser — zero uploads, zero external CDNs.
 * CSP-compliant: zero inline scripts, zero inline style attributes, zero innerHTML.
 */
(function () {
  "use strict";

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = String(text);
    return n;
  }

  function makeBtn(label, cls, onClick) {
    const b = el("button", cls, label);
    b.type = "button";
    if (onClick) b.addEventListener("click", onClick);
    return b;
  }

  function makeTextarea(placeholder, rows = 8) {
    const ta = el("textarea", "it-input tt-textarea");
    ta.rows = rows;
    ta.placeholder = placeholder;
    ta.spellcheck = false;
    ta.addEventListener("input", () => clearInvalid(ta));
    return ta;
  }

  function clearInvalid(field) {
    if (!field || !field.classList) return;
    field.classList.remove("is-invalid");
    const next = field.nextElementSibling;
    if (next && next.classList && next.classList.contains("df-field-err")) next.remove();
  }

  function requireText(field, msg, statusEl) {
    clearInvalid(field);
    if (field.value.trim()) return true;
    field.classList.add("is-invalid");
    const p = el("p", "df-field-err", msg);
    if (field.insertAdjacentElement) field.insertAdjacentElement("afterend", p);
    if (typeof field.focus === "function") field.focus();
    if (statusEl) { statusEl.textContent = msg; statusEl.className = "it-status err"; }
    window.DocPressToast?.error(msg, "Missing Data");
    return false;
  }

  function makeSelect(options, value, onChange) {
    const sel = el("select", "it-select");
    options.forEach(([v, l]) => {
      const o = document.createElement("option");
      o.value = v;
      o.textContent = l;
      sel.appendChild(o);
    });
    if (value !== undefined) sel.value = value;
    if (onChange) sel.addEventListener("change", () => onChange(sel.value));
    return sel;
  }

  function makeCheck(label, checked, onChange) {
    const lbl = el("label", "opt-check it-check");
    const chk = document.createElement("input");
    chk.type = "checkbox";
    chk.checked = !!checked;
    if (onChange) chk.addEventListener("change", () => onChange(chk.checked));
    lbl.appendChild(chk);
    lbl.appendChild(el("span", "", label));
    return { wrap: lbl, input: chk };
  }

  function copyText(text, btn, status) {
    if (!navigator.clipboard) {
      if (status) status.textContent = "Select the output text and press Ctrl+C to copy.";
      return;
    }
    navigator.clipboard.writeText(text).then(() => {
      const orig = btn.textContent;
      btn.textContent = "Copied!";
      if (status) { status.textContent = "Copied to clipboard."; status.className = "it-status ok"; }
      window.DocPressToast?.success("Copied to clipboard.", "Copied");
      setTimeout(() => { btn.textContent = orig; }, 1200);
    }).catch(() => {
      if (status) { status.textContent = "Could not access clipboard."; status.className = "it-status err"; }
      window.DocPressToast?.error("Could not access clipboard.", "Copy Failed");
    });
  }

  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function downloadText(text, name, mime = "text/plain;charset=utf-8") {
    downloadBlob(new Blob([text], { type: mime }), name);
  }

  /* ---------- CSV helpers (RFC 4180) ---------- */
  function parseCsv(src) {
    const rows = [];
    let row = [];
    let field = "";
    let inQ = false;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (inQ) {
        if (ch === '"' && src[i + 1] === '"') { field += '"'; i++; }
        else if (ch === '"') inQ = false;
        else field += ch;
      } else if (ch === '"') {
        inQ = true;
      } else if (ch === ",") {
        row.push(field); field = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && src[i + 1] === "\n") i++;
        row.push(field); field = "";
        if (row.some((c) => c !== "")) rows.push(row);
        row = [];
      } else {
        field += ch;
      }
    }
    if (field !== "" || row.length) { row.push(field); if (row.some((c) => c !== "")) rows.push(row); }
    return rows;
  }

  function toCsvCell(v) {
    const s = v === null || v === undefined ? "" : (typeof v === "object" ? JSON.stringify(v) : String(v));
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  /* ---------- XML pretty printer ---------- */
  function formatXml(src, indent = "  ") {
    const parser = new DOMParser();
    const doc = parser.parseFromString(src, "application/xml");
    const err = doc.querySelector("parsererror");
    if (err) throw new Error(err.textContent.split("\n")[0] || "Invalid XML syntax.");
    const ser = new XMLSerializer().serializeToString(doc);
    if (!indent) return ser.replace(/>\s+</g, "><").trim();
    const reg = /(>)(<)(\/*)/g;
    const raw = ser.replace(reg, "$1\n$2$3");
    let pad = 0;
    return raw.split("\n").map((line) => {
      let step = 0;
      if (line.match(/.+<\/\w[^>]*>$/)) step = 0;
      else if (line.match(/^<\/\w/)) { if (pad > 0) pad--; }
      else if (line.match(/^<\w([^>]*[^/])?>.*$/)) step = 1;
      const out = indent.repeat(pad) + line;
      pad += step;
      return out;
    }).join("\n");
  }

  /* ---------- Simple safe Markdown <-> HTML ---------- */
  const escHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  function mdToHtml(md) {
    const lines = md.replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let inList = false;
    let inCode = false;
    const inline = (s) =>
      escHtml(s)
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\*([^*]+)\*/g, "<em>$1</em>")
        .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>');
    for (const line of lines) {
      if (line.trim().startsWith("```")) {
        if (inList) { out.push("</ul>"); inList = false; }
        out.push(inCode ? "</code></pre>" : "<pre><code>");
        inCode = !inCode;
        continue;
      }
      if (inCode) { out.push(escHtml(line)); continue; }
      const hm = line.match(/^(#{1,6})\s+(.*)$/);
      if (hm) {
        if (inList) { out.push("</ul>"); inList = false; }
        out.push(`<h${hm[1].length}>${inline(hm[2])}</h${hm[1].length}>`);
      } else if (/^[-*+]\s+/.test(line)) {
        if (!inList) { out.push("<ul>"); inList = true; }
        out.push(`  <li>${inline(line.replace(/^[-*+]\s+/, ""))}</li>`);
      } else if (!line.trim()) {
        if (inList) { out.push("</ul>"); inList = false; }
      } else {
        if (inList) { out.push("</ul>"); inList = false; }
        out.push(`<p>${inline(line)}</p>`);
      }
    }
    if (inList) out.push("</ul>");
    if (inCode) out.push("</code></pre>");
    return out.join("\n");
  }

  function htmlToMd(raw) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(raw, "text/html");
    const walk = (node) => {
      if (node.nodeType === 3) return node.textContent;
      if (node.nodeType !== 1) return "";
      const tag = node.tagName.toLowerCase();
      const inner = [...node.childNodes].map(walk).join("");
      if (/^h[1-6]$/.test(tag)) return `\n${"#".repeat(+tag[1])} ${inner.trim()}\n\n`;
      if (tag === "p" || tag === "div") return `${inner.trim()}\n\n`;
      if (tag === "br") return "\n";
      if (tag === "strong" || tag === "b") return `**${inner}**`;
      if (tag === "em" || tag === "i") return `*${inner}*`;
      if (tag === "code") return node.parentElement?.tagName.toLowerCase() === "pre" ? inner : `\`${inner}\``;
      if (tag === "pre") return `\n\`\`\`\n${inner.trim()}\n\`\`\`\n\n`;
      if (tag === "li") return `- ${inner.trim()}\n`;
      if (tag === "ul" || tag === "ol") return `${inner}\n`;
      if (tag === "a") return `[${inner}](${node.getAttribute("href") || ""})`;
      if (tag === "script" || tag === "style") return "";
      return inner;
    };
    return walk(doc.body).replace(/\n{3,}/g, "\n\n").trim();
  }

  /* ---------- Real Code 128B Barcode Encoder ---------- */
  const CODE128_PATTERNS = [
    "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
    "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
    "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
    "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
    "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
    "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
    "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
    "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
    "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
    "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
    "114131","311141","411131","211412","211214","211232","2331112",
  ];

  function encodeCode128B(text) {
    if (!text) return null;
    const codes = [104]; // Start B
    let checksum = 104;
    for (let i = 0; i < text.length; i++) {
      const cc = text.charCodeAt(i);
      if (cc < 32 || cc > 126) throw new Error("Code 128B supports printable ASCII characters (space to ~).");
      const val = cc - 32;
      codes.push(val);
      checksum += val * (i + 1);
    }
    codes.push(checksum % 103);
    codes.push(106); // Stop
    let bars = "";
    for (const c of codes) bars += CODE128_PATTERNS[c];
    return bars;
  }

  /* ---------- Compact ISO/IEC 18004 QR Code (Byte mode, ECC-L, v1–v6) ---------- */
  const QR_GF_EXP = new Uint8Array(512);
  const QR_GF_LOG = new Uint8Array(256);
  (() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      QR_GF_EXP[i] = x;
      QR_GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) QR_GF_EXP[i] = QR_GF_EXP[i - 255];
  })();

  function qrRsEc(data, ecCount) {
    let gen = [1];
    for (let i = 0; i < ecCount; i++) {
      const nxt = new Array(gen.length + 1).fill(0);
      for (let j = 0; j < gen.length; j++) {
        nxt[j] ^= gen[j];
        nxt[j + 1] ^= gen[j] ? QR_GF_EXP[QR_GF_LOG[gen[j]] + i] : 0;
      }
      gen = nxt;
    }
    const res = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ res[0];
      res.copyWithin(0, 1);
      res[ecCount - 1] = 0;
      if (factor) {
        const lf = QR_GF_LOG[factor];
        for (let j = 0; j < ecCount; j++) {
          if (gen[j + 1]) res[j] ^= QR_GF_EXP[QR_GF_LOG[gen[j + 1]] + lf];
        }
      }
    }
    return res;
  }

  // Version tables for ECC-L (single block for v1-v5, 2 blocks for v6)
  const QR_VERS = [
    null,
    { size: 21, total: 19, ec: 7, blocks: 1, align: [] },
    { size: 25, total: 34, ec: 10, blocks: 1, align: [6, 18] },
    { size: 29, total: 55, ec: 15, blocks: 1, align: [6, 22] },
    { size: 33, total: 80, ec: 20, blocks: 1, align: [6, 26] },
    { size: 37, total: 108, ec: 26, blocks: 1, align: [6, 30] },
    { size: 41, total: 136, ec: 18, blocks: 2, align: [6, 34] },
  ];

  function encodeQR(text) {
    const bytes = new TextEncoder().encode(text);
    let ver = 0;
    for (let v = 1; v < QR_VERS.length; v++) {
      const maxBytes = QR_VERS[v].total - 2; // 4-bit mode + 8-bit len + 4-bit term <= 2 bytes
      if (bytes.length <= maxBytes) { ver = v; break; }
    }
    if (!ver) throw new Error("Text too long for compact QR (max 134 UTF-8 bytes).");
    const spec = QR_VERS[ver];
    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, 8);
    bytes.forEach((b) => pushBits(b, 8));
    pushBits(0, Math.min(4, spec.total * 8 - bits.length));
    while (bits.length % 8) bits.push(0);

    const data = new Uint8Array(spec.total);
    for (let i = 0; i < bits.length / 8; i++) {
      let byte = 0;
      for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i * 8 + b];
      data[i] = byte;
    }
    for (let i = bits.length / 8, p = 0; i < spec.total; i++, p ^= 1) {
      data[i] = p ? 0x11 : 0xec;
    }

    // Build RS blocks & interleave
    const blkSize = spec.total / spec.blocks;
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < spec.blocks; b++) {
      const slice = data.slice(b * blkSize, (b + 1) * blkSize);
      dataBlocks.push(slice);
      ecBlocks.push(qrRsEc(slice, spec.ec));
    }
    const stream = [];
    for (let i = 0; i < blkSize; i++) dataBlocks.forEach((blk) => stream.push(blk[i]));
    for (let i = 0; i < spec.ec; i++) ecBlocks.forEach((blk) => stream.push(blk[i]));

    const sz = spec.size;
    const mat = Array.from({ length: sz }, () => new Int8Array(sz).fill(-1));
    const fixed = Array.from({ length: sz }, () => new Uint8Array(sz));
    const setF = (r, c, v) => { if (r >= 0 && r < sz && c >= 0 && c < sz) { mat[r][c] = v ? 1 : 0; fixed[r][c] = 1; } };

    const placeFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inB = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const dark = inB && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          setF(r0 + r, c0 + c, dark);
        }
      }
    };
    placeFinder(0, 0);
    placeFinder(0, sz - 7);
    placeFinder(sz - 7, 0);

    // Alignment patterns
    if (spec.align.length) {
      for (const r0 of spec.align) {
        for (const c0 of spec.align) {
          if (fixed[r0][c0]) continue;
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) {
              setF(r0 + dr, c0 + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
            }
          }
        }
      }
    }
    // Timing patterns
    for (let i = 8; i < sz - 8; i++) {
      setF(6, i, i % 2 === 0);
      setF(i, 6, i % 2 === 0);
    }
    setF(sz - 8, 8, 1); // Dark module
    // Reserve format info cells
    for (let i = 0; i < 9; i++) {
      if (!fixed[8][i]) fixed[8][i] = 1;
      if (!fixed[i][8]) fixed[i][8] = 1;
    }
    for (let i = 0; i < 8; i++) {
      fixed[8][sz - 1 - i] = 1;
      fixed[sz - 1 - i][8] = 1;
    }

    // Place data bits (zigzag)
    let bitIdx = 0;
    const totalBits = stream.length * 8;
    let upward = true;
    for (let c = sz - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (let i = 0; i < sz; i++) {
        const r = upward ? sz - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const cc = c - dc;
          if (fixed[r][cc]) continue;
          const bit = bitIdx < totalBits ? (stream[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1 : 0;
          mat[r][cc] = bit;
          bitIdx++;
        }
      }
      upward = !upward;
    }

    // Apply mask 0 ((r + c) % 2 === 0) — simple, crisp, universal
    for (let r = 0; r < sz; r++) {
      for (let c = 0; c < sz; c++) {
        if (!fixed[r][c] && (r + c) % 2 === 0) mat[r][c] ^= 1;
      }
    }

    // Format info for ECC-L (01) + Mask 0 (000) -> precomputed BCH + XOR 0x5412 = 0x77c4
    const fmt = 0x77c4;
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >>> i) & 1;
      if (i < 6) mat[i][8] = bit;
      else if (i < 8) mat[i + 1][8] = bit;
      else mat[sz - 15 + i][8] = bit;

      if (i < 8) mat[8][sz - 1 - i] = bit;
      else if (i < 9) mat[8][15 - i] = bit;
      else mat[8][14 - i] = bit;
    }
    return mat;
  }

  /* ---------- Mount individual tool ---------- */
  function mount(toolId, root) {
    root.textContent = "";
    const wrap = el("div", "tt-workbench");
    const status = el("p", "it-status tt-status", "");

    // ---- 1. Word & Character Counter ----
    if (toolId === "txt-counter") {
      const ta = makeTextarea("Paste or type text here to see live word, character, sentence & reading stats…", 10);
      const grid = el("div", "tt-stat-grid");
      const stats = [
        ["words", "Words"],
        ["chars", "Characters"],
        ["nospace", "No Spaces"],
        ["sentences", "Sentences"],
        ["paragraphs", "Paragraphs"],
        ["lines", "Lines"],
        ["read", "Reading Time"],
      ].map(([k, lbl]) => {
        const card = el("div", "tt-stat-card");
        const val = el("div", "tt-stat-val", "0");
        card.appendChild(val);
        card.appendChild(el("div", "tt-stat-lbl", lbl));
        grid.appendChild(card);
        return [k, val];
      });
      const map = Object.fromEntries(stats);
      const update = () => {
        const t = ta.value;
        const words = t.trim() ? t.trim().split(/\s+/).length : 0;
        map.words.textContent = String(words);
        map.chars.textContent = String(t.length);
        map.nospace.textContent = String(t.replace(/\s/g, "").length);
        map.sentences.textContent = String(t.trim() ? (t.match(/[.!?]+(?:\s|$)/g) || []).length || 1 : 0);
        map.paragraphs.textContent = String(t.trim() ? t.split(/\n\s*\n/).filter((p) => p.trim()).length : 0);
        map.lines.textContent = String(t ? t.split("\n").length : 0);
        const sec = Math.ceil((words / 225) * 60);
        map.read.textContent = sec < 60 ? `${sec}s` : `${Math.ceil(sec / 60)}m`;
      };
      ta.addEventListener("input", update);
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Clear", "it-chip", () => { ta.value = ""; update(); }));
      bar.appendChild(makeBtn("Copy text", "it-chip", function () { copyText(ta.value, this, status); }));
      wrap.appendChild(grid);
      wrap.appendChild(ta);
      wrap.appendChild(bar);
      wrap.appendChild(status);
      update();
      root.appendChild(wrap);
      return;
    }

    // ---- 2. Case Converter ----
    if (toolId === "txt-case") {
      const ta = makeTextarea("Enter text to convert case…", 9);
      const row = el("div", "it-chip-row");
      const apply = (fn, name) => {
        if (!requireText(ta, "Please enter text before converting case.", status)) return;
        ta.value = fn(ta.value);
        status.textContent = `Converted to ${name}.`;
        status.className = "it-status ok";
      };
      const words = (s) => s.replace(/([a-z])([A-Z])/g, "$1 $2").split(/[\s_-]+/).filter(Boolean);
      [
        ["UPPERCASE", (s) => s.toUpperCase()],
        ["lowercase", (s) => s.toLowerCase()],
        ["Title Case", (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())],
        ["Sentence case", (s) => s.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase())],
        ["camelCase", (s) => words(s).map((w, i) => i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()).join("")],
        ["PascalCase", (s) => words(s).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join("")],
        ["snake_case", (s) => words(s).map((w) => w.toLowerCase()).join("_")],
        ["kebab-case", (s) => words(s).map((w) => w.toLowerCase()).join("-")],
      ].forEach(([lbl, fn]) => row.appendChild(makeBtn(lbl, "it-chip", () => apply(fn, lbl))));
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Copy", "btn-action-red tt-primary", function () { copyText(ta.value, this, status); }));
      bar.appendChild(makeBtn("Download .txt", "it-chip", () => downloadText(ta.value, "converted.txt")));
      bar.appendChild(makeBtn("Clear", "it-chip", () => { ta.value = ""; status.textContent = ""; }));
      wrap.appendChild(row);
      wrap.appendChild(ta);
      wrap.appendChild(bar);
      wrap.appendChild(status);
      root.appendChild(wrap);
      return;
    }

    // ---- 3. Duplicate Line Remover ----
    if (toolId === "txt-dedupe") {
      const ta = makeTextarea("Paste one item per line…", 10);
      const nc = makeCheck("Ignore case", true);
      const tr = makeCheck("Trim spaces", true);
      const so = makeCheck("Sort alphabetically", false);
      const opts = el("div", "tt-opts");
      opts.appendChild(nc.wrap); opts.appendChild(tr.wrap); opts.appendChild(so.wrap);
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Remove duplicates", "btn-action-red tt-primary", () => {
        if (!requireText(ta, "Please enter at least one line first.", status)) return;
        const lines = ta.value.replace(/\r\n/g, "\n").split("\n");
        const seen = new Set();
        const out = [];
        for (let line of lines) {
          if (tr.input.checked) line = line.trim();
          const k = nc.input.checked ? line.toLowerCase() : line;
          if (!seen.has(k)) { seen.add(k); out.push(line); }
        }
        if (so.input.checked) out.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
        ta.value = out.join("\n");
        status.textContent = `Removed ${lines.length - out.length} duplicate lines (${out.length} kept).`;
        status.className = "it-status ok";
      }));
      bar.appendChild(makeBtn("Copy", "it-chip", function () { copyText(ta.value, this, status); }));
      bar.appendChild(makeBtn("Download .txt", "it-chip", () => downloadText(ta.value, "unique-lines.txt")));
      wrap.appendChild(opts); wrap.appendChild(ta); wrap.appendChild(bar); wrap.appendChild(status);
      root.appendChild(wrap);
      return;
    }

    // ---- 4. Whitespace Remover ----
    if (toolId === "txt-whitespace") {
      const ta = makeTextarea("Paste messy text with extra spaces, tabs, or blank lines…", 10);
      const trimLines = makeCheck("Trim each line", true);
      const collapse = makeCheck("Collapse multiple spaces", true);
      const dropBlank = makeCheck("Remove blank lines", true);
      const tabs = makeCheck("Convert tabs to spaces", true);
      const opts = el("div", "tt-opts");
      [trimLines, collapse, dropBlank, tabs].forEach((c) => opts.appendChild(c.wrap));
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Clean whitespace", "btn-action-red tt-primary", () => {
        if (!requireText(ta, "Please enter text to clean first.", status)) return;
        const before = ta.value.length;
        let lines = ta.value.replace(/\r\n/g, "\n").split("\n");
        lines = lines.map((l) => {
          if (tabs.input.checked) l = l.replace(/\t+/g, " ");
          if (collapse.input.checked) l = l.replace(/ {2,}/g, " ");
          if (trimLines.input.checked) l = l.trim();
          return l;
        });
        if (dropBlank.input.checked) lines = lines.filter((l) => l !== "");
        ta.value = lines.join("\n");
        status.textContent = `Cleaned! Removed ${Math.max(0, before - ta.value.length)} whitespace characters.`;
        status.className = "it-status ok";
      }));
      bar.appendChild(makeBtn("Copy", "it-chip", function () { copyText(ta.value, this, status); }));
      wrap.appendChild(opts); wrap.appendChild(ta); wrap.appendChild(bar); wrap.appendChild(status);
      root.appendChild(wrap);
      return;
    }

    // ---- 5. Text Comparison ----
    if (toolId === "txt-diff") {
      const a = makeTextarea("Original text…", 7);
      const b = makeTextarea("Updated text…", 7);
      const cols = el("div", "it-grid-2");
      cols.appendChild(a); cols.appendChild(b);
      const out = el("div", "tt-diff-out");
      const compare = () => {
        if (!requireText(a, "Please enter original text.", status)) return;
        if (!requireText(b, "Please enter updated text.", status)) return;
        const la = a.value.replace(/\r\n/g, "\n").split("\n");
        const lb = b.value.replace(/\r\n/g, "\n").split("\n");
        out.textContent = "";
        const max = Math.max(la.length, lb.length);
        let added = 0, removed = 0;
        const setB = new Set(lb);
        const setA = new Set(la);
        // Clean line-by-line LCS diff (fast for docs up to 600 lines)
        if (la.length * lb.length <= 360000) {
          const m = la.length, n = lb.length;
          const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
          for (let i = m - 1; i >= 0; i--) {
            for (let j = n - 1; j >= 0; j--) {
              dp[i][j] = la[i] === lb[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
            }
          }
          let i = 0, j = 0;
          while (i < m && j < n) {
            if (la[i] === lb[j]) { out.appendChild(el("div", "tt-diff-line", `  ${la[i]}`)); i++; j++; }
            else if (dp[i + 1][j] >= dp[i][j + 1]) { out.appendChild(el("div", "tt-diff-line tt-diff-del", `- ${la[i]}`)); removed++; i++; }
            else { out.appendChild(el("div", "tt-diff-line tt-diff-add", `+ ${lb[j]}`)); added++; j++; }
          }
          while (i < m) { out.appendChild(el("div", "tt-diff-line tt-diff-del", `- ${la[i++]}`)); removed++; }
          while (j < n) { out.appendChild(el("div", "tt-diff-line tt-diff-add", `+ ${lb[j++]}`)); added++; }
        } else {
          for (let k = 0; k < max; k++) {
            if (la[k] === lb[k]) out.appendChild(el("div", "tt-diff-line", `  ${la[k] ?? ""}`));
            else {
              if (k < la.length && !setB.has(la[k])) { out.appendChild(el("div", "tt-diff-line tt-diff-del", `- ${la[k]}`)); removed++; }
              if (k < lb.length && !setA.has(lb[k])) { out.appendChild(el("div", "tt-diff-line tt-diff-add", `+ ${lb[k]}`)); added++; }
            }
          }
        }
        status.textContent = `+${added} added · -${removed} removed`;
        status.className = "it-status ok";
      };
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Compare texts", "btn-action-red tt-primary", compare));
      bar.appendChild(makeBtn("Swap", "it-chip", () => { const tmp = a.value; a.value = b.value; b.value = tmp; compare(); }));
      wrap.appendChild(cols); wrap.appendChild(bar); wrap.appendChild(status); wrap.appendChild(out);
      root.appendChild(wrap);
      return;
    }

    // ---- 6. JSON Formatter & Validator ----
    if (toolId === "txt-json-fmt") {
      const ta = makeTextarea('{"hello":"docpress","items":[3,1,2]}', 11);
      const sortKeys = (v) => Array.isArray(v) ? v.map(sortKeys) : (v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])])) : v);
      const runFmt = (indent, doSort) => {
        if (!ta.value.trim()) {
          status.textContent = "Please paste JSON first.";
          status.className = "it-status err";
          window.DocPressToast?.error("Please paste JSON first.", "Empty Input");
          return;
        }
        try {
          let obj = JSON.parse(ta.value);
          if (doSort) obj = sortKeys(obj);
          ta.value = JSON.stringify(obj, null, indent);
          status.textContent = `Valid JSON (${ta.value.length} chars).`;
          status.className = "it-status ok";
          window.DocPressToast?.success("Valid JSON formatted.", "Success");
        } catch (e) {
          status.textContent = `Invalid JSON: ${e.message}`;
          status.className = "it-status err";
          window.DocPressToast?.error(`Invalid JSON: ${e.message}`, "Validation Failed");
        }
      };
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Format (2 spaces)", "btn-action-red tt-primary", () => runFmt(2, false)));
      bar.appendChild(makeBtn("Format (4 spaces)", "it-chip", () => runFmt(4, false)));
      bar.appendChild(makeBtn("Sort keys", "it-chip", () => runFmt(2, true)));
      bar.appendChild(makeBtn("Minify", "it-chip", () => runFmt(0, false)));
      bar.appendChild(makeBtn("Copy", "it-chip", function () { copyText(ta.value, this, status); }));
      bar.appendChild(makeBtn("Download .json", "it-chip", () => downloadText(ta.value, "formatted.json", "application/json")));
      wrap.appendChild(ta); wrap.appendChild(bar); wrap.appendChild(status);
      root.appendChild(wrap);
      return;
    }

    // ---- 7. XML Formatter & Validator ----
    if (toolId === "txt-xml-fmt") {
      const ta = makeTextarea("<root><item id='1'>Hello</item><item id='2'>DocPress</item></root>", 11);
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Format XML", "btn-action-red tt-primary", () => {
        if (!ta.value.trim()) { status.textContent = "Please paste XML first."; status.className = "it-status err"; window.DocPressToast?.error("Please paste XML first.", "Empty Input"); return; }
        try { ta.value = formatXml(ta.value, "  "); status.textContent = "Valid XML formatted."; status.className = "it-status ok"; window.DocPressToast?.success("XML formatted.", "Success"); }
        catch (e) { status.textContent = e.message; status.className = "it-status err"; window.DocPressToast?.error(e.message, "Invalid XML"); }
      }));
      bar.appendChild(makeBtn("Minify XML", "it-chip", () => {
        if (!ta.value.trim()) { status.textContent = "Please paste XML first."; status.className = "it-status err"; window.DocPressToast?.error("Please paste XML first.", "Empty Input"); return; }
        try { ta.value = formatXml(ta.value, ""); status.textContent = "Valid XML minified."; status.className = "it-status ok"; window.DocPressToast?.success("XML minified.", "Success"); }
        catch (e) { status.textContent = e.message; status.className = "it-status err"; window.DocPressToast?.error(e.message, "Invalid XML"); }
      }));
      bar.appendChild(makeBtn("Copy", "it-chip", function () { copyText(ta.value, this, status); }));
      bar.appendChild(makeBtn("Download .xml", "it-chip", () => downloadText(ta.value, "formatted.xml", "application/xml")));
      wrap.appendChild(ta); wrap.appendChild(bar); wrap.appendChild(status);
      root.appendChild(wrap);
      return;
    }

    // ---- 8. JSON <-> CSV Converter ----
    if (toolId === "txt-json-csv") {
      const inp = makeTextarea('[{"name":"Alice","score":95},{"name":"Bob","score":88}]', 8);
      const out = makeTextarea("Converted output appears here…", 8);
      out.readOnly = true;
      const cols = el("div", "it-grid-2"); cols.appendChild(inp); cols.appendChild(out);
      let lastExt = "csv";
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("JSON → CSV", "btn-action-red tt-primary", () => {
        if (!inp.value.trim()) { status.textContent = "Please paste JSON first."; status.className = "it-status err"; window.DocPressToast?.error("Please paste JSON first.", "Empty Input"); return; }
        try {
          const parsed = JSON.parse(inp.value);
          const arr = Array.isArray(parsed) ? parsed : [parsed];
          const keys = [...new Set(arr.flatMap((o) => Object.keys(o || {})))];
          const lines = [keys.map(toCsvCell).join(",")];
          arr.forEach((o) => lines.push(keys.map((k) => toCsvCell(o?.[k])).join(",")));
          out.value = lines.join("\n");
          lastExt = "csv";
          status.textContent = `Converted ${arr.length} objects to CSV.`; status.className = "it-status ok";
          window.DocPressToast?.success(`Converted ${arr.length} objects to CSV.`, "Success");
        } catch (e) { status.textContent = `JSON error: ${e.message}`; status.className = "it-status err"; window.DocPressToast?.error(`JSON error: ${e.message}`, "Invalid JSON"); }
      }));
      bar.appendChild(makeBtn("CSV → JSON", "btn-action-red tt-primary", () => {
        if (!inp.value.trim()) { status.textContent = "Please paste CSV first."; status.className = "it-status err"; window.DocPressToast?.error("Please paste CSV first.", "Empty Input"); return; }
        const rows = parseCsv(inp.value);
        if (rows.length < 2) { status.textContent = "Need header row + at least 1 data row."; status.className = "it-status err"; window.DocPressToast?.error("Need header row + at least 1 data row.", "Invalid CSV"); return; }
        const [head, ...body] = rows;
        const arr = body.map((r) => Object.fromEntries(head.map((k, i) => [k || `col${i + 1}`, r[i] ?? ""])));
        out.value = JSON.stringify(arr, null, 2);
        lastExt = "json";
        status.textContent = `Converted ${arr.length} CSV rows to JSON.`; status.className = "it-status ok";
        window.DocPressToast?.success(`Converted ${arr.length} CSV rows to JSON.`, "Success");
      }));
      bar.appendChild(makeBtn("Copy", "it-chip", function () { copyText(out.value, this, status); }));
      bar.appendChild(makeBtn("Download", "it-chip", () => downloadText(out.value, `converted.${lastExt}`)));
      wrap.appendChild(cols); wrap.appendChild(bar); wrap.appendChild(status);
      root.appendChild(wrap);
      return;
    }

    // ---- 9. Markdown <-> HTML ----
    if (toolId === "txt-md-html") {
      const inp = makeTextarea("# Hello DocPress\n\nWrite **bold**, *italic*, `code`, or:\n\n- Item one\n- Item two", 8);
      const out = makeTextarea("Output appears here…", 8);
      out.readOnly = true;
      const cols = el("div", "it-grid-2"); cols.appendChild(inp); cols.appendChild(out);
      let lastExt = "html";
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Markdown → HTML", "btn-action-red tt-primary", () => {
        out.value = mdToHtml(inp.value); lastExt = "html";
        status.textContent = "Converted Markdown to safe HTML."; status.className = "it-status ok";
      }));
      bar.appendChild(makeBtn("HTML → Markdown", "btn-action-red tt-primary", () => {
        out.value = htmlToMd(inp.value); lastExt = "md";
        status.textContent = "Converted HTML to Markdown."; status.className = "it-status ok";
      }));
      bar.appendChild(makeBtn("Copy", "it-chip", function () { copyText(out.value, this, status); }));
      bar.appendChild(makeBtn("Download", "it-chip", () => downloadText(out.value, `converted.${lastExt}`)));
      wrap.appendChild(cols); wrap.appendChild(bar); wrap.appendChild(status);
      root.appendChild(wrap);
      return;
    }

    // ---- 10. Base64 Encoder / Decoder ----
    if (toolId === "txt-base64") {
      const inp = makeTextarea("Enter text to encode or Base64 string to decode…", 7);
      const out = makeTextarea("Result appears here…", 7); out.readOnly = true;
      const cols = el("div", "it-grid-2"); cols.appendChild(inp); cols.appendChild(out);
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Encode Base64", "btn-action-red tt-primary", () => {
        if (!requireText(inp, "Please enter text to encode.", status)) return;
        const bytes = new TextEncoder().encode(inp.value);
        let bin = ""; bytes.forEach((b) => { bin += String.fromCharCode(b); });
        out.value = btoa(bin);
        status.textContent = `Encoded ${bytes.length} bytes.`; status.className = "it-status ok";
      }));
      bar.appendChild(makeBtn("Decode Base64", "btn-action-red tt-primary", () => {
        if (!requireText(inp, "Please paste a Base64 string to decode.", status)) return;
        try {
          const bin = atob(inp.value.trim());
          const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
          out.value = new TextDecoder().decode(bytes);
          status.textContent = `Decoded ${bytes.length} bytes.`; status.className = "it-status ok";
        } catch { status.textContent = "Invalid Base64 string."; status.className = "it-status err"; window.DocPressToast?.error("Invalid Base64 string.", "Decode Failed"); }
      }));
      bar.appendChild(makeBtn("Copy", "it-chip", function () { copyText(out.value, this, status); }));
      wrap.appendChild(cols); wrap.appendChild(bar); wrap.appendChild(status);
      root.appendChild(wrap);
      return;
    }

    // ---- 11. URL Encoder / Decoder ----
    if (toolId === "txt-url") {
      const inp = makeTextarea("https://example.com/search?q=hello world&a=1", 7);
      const out = makeTextarea("Result appears here…", 7); out.readOnly = true;
      const cols = el("div", "it-grid-2"); cols.appendChild(inp); cols.appendChild(out);
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Encode component", "btn-action-red tt-primary", () => {
        if (!requireText(inp, "Please enter text or a URL first.", status)) return;
        out.value = encodeURIComponent(inp.value); status.textContent = "URL component encoded."; status.className = "it-status ok";
      }));
      bar.appendChild(makeBtn("Encode full URL", "it-chip", () => {
        if (!requireText(inp, "Please enter a URL first.", status)) return;
        out.value = encodeURI(inp.value); status.textContent = "Full URL encoded."; status.className = "it-status ok";
      }));
      bar.appendChild(makeBtn("Decode", "btn-action-red tt-primary", () => {
        if (!requireText(inp, "Please paste an encoded URL first.", status)) return;
        try { out.value = decodeURIComponent(inp.value); status.textContent = "Decoded."; status.className = "it-status ok"; }
        catch { status.textContent = "Malformed percent-encoding."; status.className = "it-status err"; window.DocPressToast?.error("Malformed percent-encoding.", "Decode Failed"); }
      }));
      bar.appendChild(makeBtn("Copy", "it-chip", function () { copyText(out.value, this, status); }));
      wrap.appendChild(cols); wrap.appendChild(bar); wrap.appendChild(status);
      root.appendChild(wrap);
      return;
    }

    // ---- 12. Text to HTML / Entity Escaper ----
    if (toolId === "txt-to-html") {
      const inp = makeTextarea("Paste plain text to wrap safely as clean HTML paragraphs…", 8);
      const out = makeTextarea("HTML output…", 8); out.readOnly = true;
      const cols = el("div", "it-grid-2"); cols.appendChild(inp); cols.appendChild(out);
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Convert to HTML", "btn-action-red tt-primary", () => {
        if (!requireText(inp, "Please enter text to convert first.", status)) return;
        const paras = inp.value.replace(/\r\n/g, "\n").split(/\n\s*\n/).filter((p) => p.trim());
        out.value = paras.map((p) => `<p>${escHtml(p.trim()).replace(/\n/g, "<br>\n")}</p>`).join("\n\n");
        status.textContent = `Wrapped ${paras.length} paragraphs.`; status.className = "it-status ok";
      }));
      bar.appendChild(makeBtn("Escape entities only", "it-chip", () => {
        if (!requireText(inp, "Please enter text to escape first.", status)) return;
        out.value = escHtml(inp.value); status.textContent = "HTML entities escaped."; status.className = "it-status ok";
      }));
      bar.appendChild(makeBtn("Copy", "it-chip", function () { copyText(out.value, this, status); }));
      bar.appendChild(makeBtn("Download .html", "it-chip", () => downloadText(`<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Document</title></head><body>\n${out.value}\n</body></html>`, "document.html", "text/html")));
      wrap.appendChild(cols); wrap.appendChild(bar); wrap.appendChild(status);
      root.appendChild(wrap);
      return;
    }

    // ---- 13. Barcode Generator (Code 128B) ----
    if (toolId === "txt-barcode") {
      const inp = el("input", "it-input");
      inp.value = "DOCPRESS-2026";
      inp.placeholder = "Enter ASCII text (e.g. SKU-12345)";
      const cv = document.createElement("canvas");
      cv.className = "it-canvas tt-code-canvas";
      const showText = makeCheck("Show label below bars", true, () => draw());
      const draw = () => {
        try {
          const val = inp.value.trim();
          const pattern = encodeCode128B(val);
          if (!pattern) { status.textContent = "Enter text to generate barcode."; return; }
          const modW = 3;
          const quiet = 12 * modW;
          const barH = 120;
          const totalUnits = [...pattern].reduce((s, d) => s + +d, 0);
          cv.width = totalUnits * modW + quiet * 2;
          cv.height = barH + (showText.input.checked ? 42 : 20);
          const ctx = cv.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.fillStyle = "#000000";
          let x = quiet;
          for (let i = 0; i < pattern.length; i++) {
            const w = +pattern[i] * modW;
            if (i % 2 === 0) ctx.fillRect(x, 12, w, barH);
            x += w;
          }
          if (showText.input.checked) {
            ctx.font = 'bold 20px ui-monospace, "Courier New", monospace';
            ctx.textAlign = "center";
            ctx.fillText(val, cv.width / 2, barH + 34);
          }
          status.textContent = `Barcode ready (${cv.width}×${cv.height} px).`;
          status.className = "it-status ok";
        } catch (e) { status.textContent = e.message; status.className = "it-status err"; window.DocPressToast?.error(e.message, "Failed"); }
      };
      inp.addEventListener("input", draw);
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Download PNG", "btn-action-red tt-primary", () => {
        cv.toBlob((b) => { if (b) { downloadBlob(b, `barcode-${inp.value.trim() || "code"}.png`); window.DocPressToast?.success("Barcode PNG downloaded.", "Success"); } }, "image/png");
      }));
      wrap.appendChild(inp);
      wrap.appendChild(showText.wrap);
      wrap.appendChild(cv);
      wrap.appendChild(bar);
      wrap.appendChild(status);
      draw();
      root.appendChild(wrap);
      return;
    }

    // ---- 14. QR Code Generator (ISO/IEC 18004 Byte Mode, ECC-L) ----
    if (toolId === "txt-qr") {
      const inp = el("input", "it-input");
      inp.value = "https://example.com";
      inp.placeholder = "Enter URL or text (up to 134 bytes)";
      const sizeSel = makeSelect([["256", "256 px"], ["512", "512 px"], ["1024", "1024 px"]], "512", () => draw());
      const cv = document.createElement("canvas");
      cv.className = "it-canvas tt-code-canvas";
      const draw = () => {
        try {
          const val = inp.value;
          if (!val) { status.textContent = "Enter text or URL to generate a QR code."; return; }
          const mat = encodeQR(val);
          const n = mat.length;
          const quiet = 4;
          const total = n + quiet * 2;
          const px = +sizeSel.value || 512;
          const cell = Math.max(2, Math.floor(px / total));
          cv.width = total * cell;
          cv.height = total * cell;
          const ctx = cv.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.fillStyle = "#000000";
          for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
              if (mat[r][c]) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
            }
          }
          status.textContent = `QR code ready (${n}×${n} modules, ${cv.width} px).`;
          status.className = "it-status ok";
        } catch (e) { status.textContent = e.message; status.className = "it-status err"; window.DocPressToast?.error(e.message, "Failed"); }
      };
      inp.addEventListener("input", draw);
      const top = el("div", "it-grid-2");
      top.appendChild(inp);
      top.appendChild(sizeSel);
      const bar = el("div", "tt-actions");
      bar.appendChild(makeBtn("Download PNG", "btn-action-red tt-primary", () => {
        cv.toBlob((b) => { if (b) { downloadBlob(b, "qrcode.png"); window.DocPressToast?.success("QR code PNG downloaded.", "Success"); } }, "image/png");
      }));
      wrap.appendChild(top);
      wrap.appendChild(cv);
      wrap.appendChild(bar);
      wrap.appendChild(status);
      draw();
      root.appendChild(wrap);
    }
  }

  window.DocPressTextTools = { mount };
})();
