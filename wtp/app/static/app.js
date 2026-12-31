(() => {
  const SVG_NS = "http://www.w3.org/2000/svg";

  function iconSvg(paths, size = 34) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 32 32");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "var(--ink)");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "square");
    svg.setAttribute("stroke-linejoin", "miter");
    paths.forEach(([tag, attrs, textContent]) => {
      const el = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      if (textContent !== undefined) el.textContent = String(textContent);
      svg.appendChild(el);
    });
    return svg;
  }

  // Two-tone letterpress emblem icons (ink structure + vermilion accent + paper fill)
  const ICONS = {
    merge: [
      ["rect", { x: "3", y: "5", width: "11", height: "15", fill: "var(--paper)" }],
      ["line", { x1: "6", y1: "10", x2: "11", y2: "10", "stroke-width": "1.6", opacity: "0.55" }],
      ["line", { x1: "6", y1: "14", x2: "11", y2: "14", "stroke-width": "1.6", opacity: "0.55" }],
      ["rect", { x: "18", y: "5", width: "11", height: "15", fill: "var(--paper)" }],
      ["line", { x1: "21", y1: "10", x2: "26", y2: "10", "stroke-width": "1.6", opacity: "0.55" }],
      ["line", { x1: "21", y1: "14", x2: "26", y2: "14", "stroke-width": "1.6", opacity: "0.55" }],
      ["rect", { x: "10", y: "12", width: "12", height: "16", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["polyline", { points: "13 19 16 22 19 19", stroke: "#ffffff", "stroke-width": "2" }],
      ["line", { x1: "16", y1: "15", x2: "16", y2: "21", stroke: "#ffffff", "stroke-width": "2" }],
    ],
    split: [
      ["rect", { x: "3", y: "6", width: "10", height: "20", fill: "var(--paper)" }],
      ["line", { x1: "6", y1: "12", x2: "10", y2: "12", "stroke-width": "1.6", opacity: "0.55" }],
      ["line", { x1: "6", y1: "17", x2: "10", y2: "17", "stroke-width": "1.6", opacity: "0.55" }],
      ["rect", { x: "19", y: "6", width: "10", height: "20", fill: "var(--paper)" }],
      ["line", { x1: "22", y1: "12", x2: "26", y2: "12", "stroke-width": "1.6", opacity: "0.55" }],
      ["line", { x1: "22", y1: "17", x2: "26", y2: "17", "stroke-width": "1.6", opacity: "0.55" }],
      ["line", { x1: "16", y1: "3", x2: "16", y2: "29", stroke: "var(--accent)", "stroke-width": "2.2", "stroke-dasharray": "3 2.5" }],
      ["polygon", { points: "13,3 19,3 16,9", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.4" }],
    ],
    remove: [
      ["polygon", { points: "6,4 19,4 25,10 25,28 6,28", fill: "var(--paper)" }],
      ["polyline", { points: "19,4 19,10 25,10", fill: "var(--paper-alt)" }],
      ["line", { x1: "10", y1: "13", x2: "18", y2: "13", "stroke-width": "1.6", opacity: "0.45" }],
      ["rect", { x: "16", y: "16", width: "12", height: "12", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["line", { x1: "19.5", y1: "19.5", x2: "24.5", y2: "24.5", stroke: "#ffffff", "stroke-width": "2" }],
      ["line", { x1: "24.5", y1: "19.5", x2: "19.5", y2: "24.5", stroke: "#ffffff", "stroke-width": "2" }],
    ],
    extract: [
      ["rect", { x: "4", y: "10", width: "17", height: "18", fill: "var(--paper)" }],
      ["line", { x1: "8", y1: "16", x2: "14", y2: "16", "stroke-width": "1.6", opacity: "0.45" }],
      ["line", { x1: "8", y1: "21", x2: "16", y2: "21", "stroke-width": "1.6", opacity: "0.45" }],
      ["rect", { x: "14", y: "4", width: "14", height: "14", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["polyline", { points: "19,8 24,8 24,13", stroke: "#ffffff", "stroke-width": "2" }],
      ["line", { x1: "17.5", y1: "14.5", x2: "23.5", y2: "8.5", stroke: "#ffffff", "stroke-width": "2" }],
    ],
    organize: [
      ["rect", { x: "4", y: "4", width: "11", height: "11", fill: "var(--paper)" }],
      ["rect", { x: "17", y: "4", width: "11", height: "11", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["rect", { x: "4", y: "17", width: "11", height: "11", fill: "var(--paper-alt)" }],
      ["rect", { x: "17", y: "17", width: "11", height: "11", fill: "var(--paper)" }],
      ["line", { x1: "7", y1: "9.5", x2: "12", y2: "9.5", "stroke-width": "1.6", opacity: "0.55" }],
      ["line", { x1: "20", y1: "22.5", x2: "25", y2: "22.5", "stroke-width": "1.6", opacity: "0.55" }],
      ["line", { x1: "20", y1: "9.5", x2: "25", y2: "9.5", stroke: "#ffffff", "stroke-width": "2" }],
    ],
    scan: [
      ["polyline", { points: "4,10 4,4 10,4", "stroke-width": "2.2" }],
      ["polyline", { points: "22,4 28,4 28,10", "stroke-width": "2.2" }],
      ["polyline", { points: "28,22 28,28 22,28", "stroke-width": "2.2" }],
      ["polyline", { points: "10,28 4,28 4,22", "stroke-width": "2.2" }],
      ["rect", { x: "9", y: "8", width: "14", height: "16", fill: "var(--paper)" }],
      ["line", { x1: "12", y1: "12", x2: "20", y2: "12", "stroke-width": "1.4", opacity: "0.45" }],
      ["line", { x1: "12", y1: "20", x2: "18", y2: "20", "stroke-width": "1.4", opacity: "0.45" }],
      ["rect", { x: "5", y: "14.5", width: "22", height: "3.5", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.4" }],
    ],
    compress: [
      ["rect", { x: "5", y: "12", width: "22", height: "8", fill: "var(--paper)" }],
      ["line", { x1: "9", y1: "16", x2: "23", y2: "16", "stroke-width": "1.6", opacity: "0.55" }],
      ["rect", { x: "6", y: "4", width: "20", height: "5", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["rect", { x: "6", y: "23", width: "20", height: "5", fill: "var(--ink)" }],
      ["line", { x1: "16", y1: "1", x2: "16", y2: "4", "stroke-width": "2.4" }],
    ],
    repair: [
      ["rect", { x: "6", y: "4", width: "20", height: "24", fill: "var(--paper)" }],
      ["line", { x1: "6", y1: "16", x2: "26", y2: "14", stroke: "var(--accent)", "stroke-width": "2", "stroke-dasharray": "3 2" }],
      ["rect", { x: "11", y: "10", width: "10", height: "12", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["line", { x1: "16", y1: "13", x2: "16", y2: "19", stroke: "#ffffff", "stroke-width": "2" }],
      ["line", { x1: "13", y1: "16", x2: "19", y2: "16", stroke: "#ffffff", "stroke-width": "2" }],
    ],
    word: [
      ["polygon", { points: "6,4 19,4 26,11 26,28 6,28", fill: "var(--paper)" }],
      ["polyline", { points: "19,4 19,11 26,11", fill: "var(--paper-alt)" }],
      ["rect", { x: "4", y: "13", width: "16", height: "12", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["text", { x: "12", y: "22.2", fill: "#ffffff", stroke: "none", "font-family": "ui-monospace, monospace", "font-size": "9.5", "font-weight": "700", "text-anchor": "middle" }, "W"],
    ],
    excel: [
      ["rect", { x: "5", y: "5", width: "22", height: "22", fill: "var(--paper)" }],
      ["rect", { x: "5", y: "5", width: "22", height: "6", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["line", { x1: "5", y1: "19", x2: "27", y2: "19", "stroke-width": "1.6" }],
      ["line", { x1: "14", y1: "11", x2: "14", y2: "27", "stroke-width": "1.6" }],
      ["line", { x1: "18", y1: "15", x2: "23", y2: "15", "stroke-width": "1.6", opacity: "0.6" }],
      ["line", { x1: "18", y1: "23", x2: "23", y2: "23", "stroke-width": "1.6", opacity: "0.6" }],
    ],
    ppt: [
      ["rect", { x: "4", y: "5", width: "24", height: "17", fill: "var(--paper)" }],
      ["line", { x1: "16", y1: "22", x2: "16", y2: "28", "stroke-width": "2.2" }],
      ["line", { x1: "10", y1: "28", x2: "22", y2: "28", "stroke-width": "2.2" }],
      ["rect", { x: "9", y: "13", width: "4", height: "6", fill: "var(--ink)", stroke: "none" }],
      ["rect", { x: "14.5", y: "9", width: "4", height: "10", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.2" }],
      ["rect", { x: "20", y: "11", width: "4", height: "8", fill: "var(--ink)", stroke: "none" }],
    ],
    image: [
      ["rect", { x: "4", y: "6", width: "24", height: "20", fill: "var(--paper)" }],
      ["rect", { x: "8", y: "10", width: "5", height: "5", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.4" }],
      ["polygon", { points: "5,25 13,16 19,22 23,18 27,25", fill: "var(--paper-alt)", stroke: "var(--ink)", "stroke-width": "1.6" }],
    ],
    html: [
      ["rect", { x: "4", y: "5", width: "24", height: "22", fill: "var(--paper)" }],
      ["rect", { x: "4", y: "5", width: "24", height: "6", fill: "var(--ink)" }],
      ["rect", { x: "7", y: "7.2", width: "2.5", height: "1.8", fill: "var(--accent)", stroke: "none" }],
      ["polyline", { points: "12,16 8.5,19.5 12,23", stroke: "var(--accent)", "stroke-width": "2.1" }],
      ["polyline", { points: "20,16 23.5,19.5 20,23", stroke: "var(--accent)", "stroke-width": "2.1" }],
      ["line", { x1: "17.5", y1: "14.5", x2: "14.5", y2: "24.5", "stroke-width": "1.8" }],
    ],
    pdfa: [
      ["polygon", { points: "6,4 19,4 26,11 26,28 6,28", fill: "var(--paper)" }],
      ["polyline", { points: "19,4 19,11 26,11", fill: "var(--paper-alt)" }],
      ["rect", { x: "6", y: "21", width: "20", height: "7", fill: "var(--ink)" }],
      ["text", { x: "16", y: "18", fill: "var(--accent)", stroke: "none", "font-family": "Georgia, serif", "font-size": "12", "font-weight": "700", "text-anchor": "middle" }, "A"],
      ["line", { x1: "10", y1: "24.5", x2: "22", y2: "24.5", stroke: "var(--paper)", "stroke-width": "1.6" }],
    ],
    rotate: [
      ["rect", { x: "9", y: "9", width: "13", height: "16", fill: "var(--paper)", transform: "rotate(-12 15.5 17)" }],
      ["path", { d: "M26 14A11 11 0 1 1 20 6", stroke: "var(--accent)", "stroke-width": "2.3", fill: "none" }],
      ["polygon", { points: "18,3 25,6.5 19,10", fill: "var(--accent)", stroke: "none" }],
    ],
    numbers: [
      ["rect", { x: "5", y: "4", width: "22", height: "24", fill: "var(--paper)" }],
      ["line", { x1: "9", y1: "10", x2: "23", y2: "10", "stroke-width": "1.6", opacity: "0.45" }],
      ["line", { x1: "9", y1: "15", x2: "19", y2: "15", "stroke-width": "1.6", opacity: "0.45" }],
      ["rect", { x: "14", y: "18", width: "15", height: "11", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["text", { x: "21.5", y: "26.5", fill: "#ffffff", stroke: "none", "font-family": "ui-monospace, monospace", "font-size": "8.5", "font-weight": "700", "text-anchor": "middle" }, "01"],
    ],
    watermark: [
      ["rect", { x: "5", y: "4", width: "22", height: "24", fill: "var(--paper)" }],
      ["line", { x1: "9", y1: "10", x2: "23", y2: "10", "stroke-width": "1.5", opacity: "0.4" }],
      ["line", { x1: "9", y1: "22", x2: "23", y2: "22", "stroke-width": "1.5", opacity: "0.4" }],
      ["rect", { x: "3", y: "13", width: "26", height: "7", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.5", transform: "rotate(-18 16 16.5)" }],
      ["line", { x1: "8", y1: "16.5", x2: "24", y2: "16.5", stroke: "#ffffff", "stroke-width": "1.8", transform: "rotate(-18 16 16.5)" }],
    ],
    crop: [
      ["rect", { x: "10", y: "10", width: "12", height: "12", fill: "var(--accent-tint)", stroke: "var(--accent)", "stroke-dasharray": "2.5 2", "stroke-width": "1.6" }],
      ["polyline", { points: "3,9 23,9 23,29", "stroke-width": "2.2" }],
      ["polyline", { points: "9,3 9,23 29,23", stroke: "var(--accent)", "stroke-width": "2.2" }],
    ],
    edit: [
      ["rect", { x: "4", y: "6", width: "24", height: "21", fill: "var(--paper)" }],
      ["line", { x1: "8", y1: "19", x2: "18", y2: "19", "stroke-width": "1.8", opacity: "0.5" }],
      ["line", { x1: "8", y1: "23", x2: "22", y2: "23", "stroke-width": "1.8", opacity: "0.5" }],
      ["polygon", { points: "12,18 23,7 27,11 16,22 11,23", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.6" }],
    ],
    forms: [
      ["rect", { x: "5", y: "6", width: "22", height: "22", fill: "var(--paper)" }],
      ["rect", { x: "11", y: "3", width: "10", height: "5", fill: "var(--ink)" }],
      ["rect", { x: "9", y: "12", width: "5", height: "5", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.3" }],
      ["line", { x1: "17", y1: "14.5", x2: "23", y2: "14.5", "stroke-width": "1.8" }],
      ["rect", { x: "9", y: "20", width: "5", height: "5", fill: "var(--paper-alt)", "stroke-width": "1.3" }],
      ["line", { x1: "17", y1: "22.5", x2: "23", y2: "22.5", "stroke-width": "1.8" }],
    ],
    unlock: [
      ["path", { d: "M10 15V9a6 6 0 0 1 11.4-2.5", stroke: "var(--accent)", "stroke-width": "2.8", fill: "none" }],
      ["rect", { x: "6", y: "15", width: "20", height: "13", fill: "var(--paper)" }],
      ["rect", { x: "14", y: "19", width: "4", height: "5", fill: "var(--ink)", stroke: "none" }],
    ],
    protect: [
      ["path", { d: "M10 15V9.5a6 6 0 0 1 12 0V15", stroke: "var(--accent)", "stroke-width": "2.8", fill: "none" }],
      ["rect", { x: "6", y: "15", width: "20", height: "13", fill: "var(--ink)" }],
      ["rect", { x: "14", y: "19", width: "4", height: "5", fill: "var(--paper)", stroke: "none" }],
    ],
    sign: [
      ["rect", { x: "4", y: "6", width: "24", height: "20", fill: "var(--paper)" }],
      ["line", { x1: "7", y1: "22", x2: "25", y2: "22", "stroke-width": "1.4", opacity: "0.45" }],
      ["polyline", { points: "7,20 11,14 14,19 18,16 21,19", stroke: "var(--ink)", "stroke-width": "1.9", fill: "none" }],
      ["polygon", { points: "19,17 25,9 28,12 22,19", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.3" }],
    ],
    redact: [
      ["rect", { x: "4", y: "5", width: "24", height: "22", fill: "var(--paper)" }],
      ["line", { x1: "8", y1: "10", x2: "24", y2: "10", "stroke-width": "1.5", opacity: "0.4" }],
      ["rect", { x: "8", y: "13", width: "16", height: "4", fill: "var(--ink)", stroke: "none" }],
      ["rect", { x: "8", y: "19", width: "11", height: "4", fill: "var(--ink)", stroke: "none" }],
      ["rect", { x: "20", y: "18.5", width: "5", height: "5", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.3" }],
    ],
    compare: [
      ["rect", { x: "3", y: "5", width: "11", height: "22", fill: "var(--paper)" }],
      ["line", { x1: "6", y1: "11", x2: "11", y2: "11", "stroke-width": "1.5", opacity: "0.55" }],
      ["line", { x1: "6", y1: "16", x2: "11", y2: "16", "stroke-width": "1.5", opacity: "0.55" }],
      ["rect", { x: "18", y: "5", width: "11", height: "22", fill: "var(--paper)" }],
      ["line", { x1: "21", y1: "11", x2: "26", y2: "11", "stroke-width": "1.5", opacity: "0.55" }],
      ["rect", { x: "20", y: "14.5", width: "7", height: "3.5", fill: "var(--accent)", stroke: "none" }],
      ["line", { x1: "16", y1: "3", x2: "16", y2: "29", stroke: "var(--accent)", "stroke-width": "1.6", "stroke-dasharray": "2 2" }],
    ],
    markdown: [
      ["rect", { x: "3", y: "7", width: "26", height: "18", fill: "var(--paper)" }],
      ["rect", { x: "3", y: "7", width: "5", height: "18", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["polyline", { points: "11,20 11,12 14.5,16 18,12 18,20", "stroke-width": "1.9", fill: "none" }],
      ["line", { x1: "23", y1: "12", x2: "23", y2: "19", stroke: "var(--accent)", "stroke-width": "2" }],
      ["polyline", { points: "20.5,16.5 23,19.5 25.5,16.5", stroke: "var(--accent)", "stroke-width": "1.8", fill: "none" }],
    ],
    textfile: [
      ["rect", { x: "5", y: "4", width: "22", height: "24", fill: "var(--paper)" }],
      ["rect", { x: "5", y: "4", width: "22", height: "6", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["line", { x1: "9", y1: "15", x2: "23", y2: "15", "stroke-width": "1.8" }],
      ["line", { x1: "9", y1: "19.5", x2: "23", y2: "19.5", "stroke-width": "1.8", opacity: "0.7" }],
      ["line", { x1: "9", y1: "24", x2: "17", y2: "24", "stroke-width": "1.8", opacity: "0.55" }],
    ],
    extractimg: [
      ["rect", { x: "4", y: "7", width: "24", height: "19", fill: "var(--paper)" }],
      ["rect", { x: "8", y: "11", width: "5", height: "5", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.3" }],
      ["polygon", { points: "5,25 12,17 17,22 21,18 27,25", fill: "var(--paper-alt)", stroke: "var(--ink)", "stroke-width": "1.5" }],
      ["rect", { x: "18", y: "3", width: "11", height: "11", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.4" }],
      ["polyline", { points: "21,7 25.5,7 25.5,11", stroke: "#ffffff", "stroke-width": "1.8" }],
    ],
    metadata: [
      ["rect", { x: "5", y: "5", width: "22", height: "22", fill: "var(--paper)" }],
      ["rect", { x: "9", y: "9", width: "14", height: "5", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.3" }],
      ["line", { x1: "9", y1: "18", x2: "22", y2: "18", "stroke-width": "1.8" }],
      ["line", { x1: "9", y1: "22.5", x2: "18", y2: "22.5", "stroke-width": "1.8", opacity: "0.65" }],
    ],
    flatten: [
      ["rect", { x: "6", y: "5", width: "20", height: "6", fill: "var(--paper-alt)" }],
      ["rect", { x: "6", y: "13", width: "20", height: "6", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["rect", { x: "6", y: "21", width: "20", height: "6", fill: "var(--ink)" }],
    ],
    sanitize: [
      ["polygon", { points: "16,3 27,7.5 25,21 16,29 7,21 5,7.5", fill: "var(--paper)", stroke: "var(--ink)", "stroke-width": "2" }],
      ["polygon", { points: "16,7 23,10 21.5,19.5 16,24.5 10.5,19.5 9,10", fill: "var(--accent)", stroke: "none" }],
      ["polyline", { points: "12.5,16 15,18.8 19.5,13", stroke: "#ffffff", "stroke-width": "2.2", fill: "none" }],
    ],
    alternate: [
      ["rect", { x: "4", y: "6", width: "11", height: "20", fill: "var(--paper)" }],
      ["rect", { x: "17", y: "6", width: "11", height: "20", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["line", { x1: "12", y1: "12", x2: "20", y2: "12", stroke: "var(--ink)", "stroke-width": "2" }],
      ["line", { x1: "12", y1: "16", x2: "20", y2: "16", stroke: "#ffffff", "stroke-width": "2" }],
      ["line", { x1: "12", y1: "20", x2: "20", y2: "20", stroke: "var(--ink)", "stroke-width": "2" }],
    ],
    nup: [
      ["rect", { x: "4", y: "4", width: "24", height: "24", fill: "var(--paper)" }],
      ["rect", { x: "7", y: "7", width: "7", height: "7", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.2" }],
      ["rect", { x: "18", y: "7", width: "7", height: "7", fill: "var(--paper-alt)", stroke: "var(--ink)", "stroke-width": "1.2" }],
      ["rect", { x: "7", y: "18", width: "7", height: "7", fill: "var(--paper-alt)", stroke: "var(--ink)", "stroke-width": "1.2" }],
      ["rect", { x: "18", y: "18", width: "7", height: "7", fill: "var(--ink)", stroke: "none" }],
    ],
    resize: [
      ["rect", { x: "4", y: "4", width: "24", height: "24", fill: "var(--paper)", "stroke-dasharray": "3 2" }],
      ["rect", { x: "8", y: "12", width: "12", height: "12", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["polyline", { points: "19,8 25,8 25,14", stroke: "var(--accent)", "stroke-width": "2" }],
      ["line", { x1: "18", y1: "15", x2: "24.5", y2: "8.5", stroke: "var(--accent)", "stroke-width": "2" }],
    ],
    headerfooter: [
      ["rect", { x: "5", y: "4", width: "22", height: "24", fill: "var(--paper)" }],
      ["rect", { x: "8", y: "7", width: "16", height: "4", fill: "var(--accent)", stroke: "none" }],
      ["line", { x1: "9", y1: "16", x2: "23", y2: "16", "stroke-width": "1.5", opacity: "0.4" }],
      ["rect", { x: "8", y: "21", width: "16", height: "4", fill: "var(--ink)", stroke: "none" }],
    ],
    blank: [
      ["rect", { x: "6", y: "4", width: "20", height: "24", fill: "var(--paper)", "stroke-dasharray": "3 2" }],
      ["rect", { x: "11", y: "11", width: "10", height: "10", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.4" }],
      ["line", { x1: "13.5", y1: "13.5", x2: "18.5", y2: "18.5", stroke: "#ffffff", "stroke-width": "2" }],
      ["line", { x1: "18.5", y1: "13.5", x2: "13.5", y2: "18.5", stroke: "#ffffff", "stroke-width": "2" }],
    ],
    sparkle: [
      ["rect", { x: "4", y: "5", width: "24", height: "22", fill: "var(--paper)" }],
      ["path", { d: "M4 23L11 16L16 20L21 15L28 22V27H4Z", fill: "var(--rule)" }],
      ["path", { d: "M21.5 6.5C22 9.4 23.6 11 26.5 11.5C23.6 12 22 13.6 21.5 16.5C21 13.6 19.4 12 16.5 11.5C19.4 11 21 9.4 21.5 6.5Z", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.2" }],
      ["circle", { cx: "10.5", cy: "11", r: "2", fill: "var(--ink)" }],
    ],
    imgfilter: [
      ["rect", { x: "4", y: "5", width: "24", height: "22", fill: "var(--paper)" }],
      ["line", { x1: "9", y1: "11", x2: "23", y2: "11" }],
      ["line", { x1: "9", y1: "16", x2: "23", y2: "16" }],
      ["line", { x1: "9", y1: "21", x2: "23", y2: "21" }],
      ["rect", { x: "18", y: "9", width: "4", height: "4", fill: "var(--accent)" }],
      ["rect", { x: "10", y: "14", width: "4", height: "4", fill: "var(--ink)" }],
      ["rect", { x: "15", y: "19", width: "4", height: "4", fill: "var(--accent)" }],
    ],
    palette: [
      ["rect", { x: "4", y: "6", width: "8", height: "20", fill: "var(--accent)" }],
      ["rect", { x: "12", y: "6", width: "8", height: "20", fill: "var(--paper)" }],
      ["rect", { x: "20", y: "6", width: "8", height: "20", fill: "var(--rule)" }],
    ],
    circlecrop: [
      ["rect", { x: "5", y: "5", width: "22", height: "22", fill: "var(--paper)", "stroke-dasharray": "3 2" }],
      ["circle", { cx: "16", cy: "16", r: "9", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.6" }],
    ],
    bgerase: [
      ["rect", { x: "5", y: "5", width: "22", height: "22", fill: "var(--paper)", "stroke-dasharray": "3 2" }],
      ["circle", { cx: "16", cy: "16", r: "6.5", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.5" }],
    ],
    meme: [
      ["rect", { x: "4", y: "5", width: "24", height: "22", fill: "var(--paper)" }],
      ["line", { x1: "8", y1: "9.5", x2: "24", y2: "9.5", "stroke-width": "2.6" }],
      ["line", { x1: "8", y1: "22.5", x2: "24", y2: "22.5", "stroke-width": "2.6" }],
      ["circle", { cx: "16", cy: "16", r: "3.2", fill: "var(--accent)" }],
    ],
    xlgrid: [
      ["rect", { x: "4", y: "5", width: "24", height: "22", fill: "var(--paper)" }],
      ["line", { x1: "4", y1: "12", x2: "28", y2: "12" }],
      ["line", { x1: "4", y1: "19", x2: "28", y2: "19" }],
      ["line", { x1: "12", y1: "5", x2: "12", y2: "27" }],
      ["line", { x1: "20", y1: "5", x2: "20", y2: "27" }],
      ["rect", { x: "4", y: "5", width: "24", height: "7", fill: "var(--accent)", stroke: "var(--ink)" }],
    ],
    xlsearch: [
      ["rect", { x: "4", y: "5", width: "24", height: "22", fill: "var(--paper)" }],
      ["line", { x1: "4", y1: "12", x2: "28", y2: "12", opacity: "0.45" }],
      ["line", { x1: "13", y1: "5", x2: "13", y2: "27", opacity: "0.45" }],
      ["circle", { cx: "18", cy: "17", r: "5.5", fill: "var(--sheet)", stroke: "var(--accent)", "stroke-width": "2.2" }],
      ["line", { x1: "22", y1: "21", x2: "26.5", y2: "25.5", stroke: "var(--accent)", "stroke-width": "2.4" }],
    ],
    xlpivot: [
      ["rect", { x: "4", y: "5", width: "24", height: "22", fill: "var(--paper)" }],
      ["rect", { x: "8", y: "17", width: "4", height: "7", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.2" }],
      ["rect", { x: "14", y: "11", width: "4", height: "13", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.2" }],
      ["rect", { x: "20", y: "14", width: "4", height: "10", fill: "var(--accent)", stroke: "var(--ink)", "stroke-width": "1.2" }],
    ],
    xlfilter: [
      ["polygon", { points: "5,6 27,6 18,16 18,26 14,23 14,16", fill: "var(--accent)", stroke: "var(--ink)" }],
    ],
    xlsql: [
      ["ellipse", { cx: "16", cy: "8", rx: "9", ry: "3.5", fill: "var(--accent)", stroke: "var(--ink)" }],
      ["path", { d: "M7 8v15c0 2.5 18 2.5 18 0V8", fill: "var(--paper)" }],
      ["path", { d: "M7 15.5c0 2.5 18 2.5 18 0", fill: "none", stroke: "var(--accent)" }],
    ],
    xlstats: [
      ["rect", { x: "4", y: "5", width: "24", height: "22", fill: "var(--paper)" }],
      ["polyline", { points: "7,22 12,15 17,18 24,10", fill: "none", stroke: "var(--accent)", "stroke-width": "2.4" }],
      ["circle", { cx: "24", cy: "10", r: "2", fill: "var(--accent)", stroke: "none" }],
    ],
    qr: [
      ["rect", { x: "4", y: "4", width: "9", height: "9", fill: "var(--paper)" }],
      ["rect", { x: "6.5", y: "6.5", width: "4", height: "4", fill: "var(--accent)", stroke: "none" }],
      ["rect", { x: "19", y: "4", width: "9", height: "9", fill: "var(--paper)" }],
      ["rect", { x: "21.5", y: "6.5", width: "4", height: "4", fill: "var(--accent)", stroke: "none" }],
      ["rect", { x: "4", y: "19", width: "9", height: "9", fill: "var(--paper)" }],
      ["rect", { x: "6.5", y: "21.5", width: "4", height: "4", fill: "var(--accent)", stroke: "none" }],
      ["rect", { x: "18", y: "18", width: "4", height: "4", fill: "var(--ink)", stroke: "none" }],
      ["rect", { x: "24", y: "24", width: "4", height: "4", fill: "var(--accent)", stroke: "none" }],
    ],
    barcode: [
      ["rect", { x: "3", y: "6", width: "26", height: "20", fill: "var(--paper)" }],
      ["line", { x1: "7", y1: "10", x2: "7", y2: "22", "stroke-width": "2.2" }],
      ["line", { x1: "11", y1: "10", x2: "11", y2: "22", "stroke-width": "1.4", stroke: "var(--accent)" }],
      ["line", { x1: "15", y1: "10", x2: "15", y2: "22", "stroke-width": "2.6" }],
      ["line", { x1: "20", y1: "10", x2: "20", y2: "22", "stroke-width": "1.4" }],
      ["line", { x1: "24", y1: "10", x2: "24", y2: "22", "stroke-width": "2.2", stroke: "var(--accent)" }],
    ],
    codebrace: [
      ["polyline", { points: "11,7 7,7 7,14 4,16 7,18 7,25 11,25", fill: "none", stroke: "var(--accent)", "stroke-width": "2.2" }],
      ["polyline", { points: "21,7 25,7 25,14 28,16 25,18 25,25 21,25", fill: "none", stroke: "var(--accent)", "stroke-width": "2.2" }],
      ["circle", { cx: "16", cy: "16", r: "2", fill: "var(--ink)", stroke: "none" }],
    ],
  };

  const CATEGORIES = [
    "All",
    "Organize PDF",
    "Optimize PDF",
    "Convert to PDF",
    "Convert from PDF",
    "Edit PDF",
    "PDF Security",
    "PDF Intelligence",
    "Advanced PDF",
    "Image Tools",
    "Convert & Style",
    "Combine & Export",
    "Edit & Inspect",
    "CSV & Excel",
    "Compare, Summarise & Export",
    "Word Tools",
    "PowerPoint Tools",
    "Text & Counters",
    "Data & Markup",
    "Encoders & Codes",
  ];

  // All 33 tools matching the user's screenshot
  const TOOLS = [
    // Organize PDF
    { id: "merge-pdf", title: "Merge PDF", desc: "Combine PDFs in the exact order you want.", category: "Organize PDF", color: "c-red", icon: "merge", accept: [".pdf"], multiple: true, minFiles: 2, maxFiles: 20, selectLabel: "Select PDF files", actionLabel: "Merge PDF", endpoint: "/api/tools/merge" },
    { id: "split-pdf", title: "Split PDF", desc: "Extract page ranges or split every page into a ZIP.", category: "Organize PDF", color: "c-red", icon: "split", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Split PDF", endpoint: "/api/tools/split" },
    { id: "remove-pages", title: "Remove pages", desc: "Delete unwanted pages or ranges from any PDF.", category: "Organize PDF", color: "c-red", icon: "remove", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Remove pages", endpoint: "/api/tools/remove-pages" },
    { id: "extract-pages", title: "Extract pages", desc: "Pull specific pages into a new PDF or separate ZIP.", category: "Organize PDF", color: "c-red", icon: "extract", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Extract pages", endpoint: "/api/tools/extract-pages" },
    { id: "organize-pdf", title: "Organize PDF", desc: "Reorder, rotate, and delete pages using live thumbnails.", category: "Organize PDF", color: "c-red", icon: "organize", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Save organized PDF", endpoint: "/api/tools/organize", inspectPages: true },
    { id: "scan-to-pdf", title: "Scan to PDF", desc: "Enhance photographed docs with contrast & B&W filters.", category: "Organize PDF", color: "c-red", icon: "scan", accept: [".jpg", ".jpeg", ".png", ".webp"], multiple: true, minFiles: 1, maxFiles: 30, selectLabel: "Select scanned photos", actionLabel: "Create PDF scan", endpoint: "/api/tools/scan-to-pdf" },
    { id: "alternate-merge", title: "Alternate & Mix", desc: "Interleave pages from 2 PDFs (great for front/back scans).", category: "Organize PDF", color: "c-red", icon: "alternate", accept: [".pdf"], multiple: true, minFiles: 2, maxFiles: 2, selectLabel: "Select 2 PDF files", actionLabel: "Mix PDFs", endpoint: "/api/tools/alternate-merge" },
    { id: "pages-per-sheet", title: "Pages per Sheet", desc: "Place 2, 4, 6, or 9 PDF pages onto each output sheet (N-up).", category: "Organize PDF", color: "c-red", icon: "nup", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Create N-up PDF", endpoint: "/api/tools/n-up" },
    { id: "remove-blank-pages", title: "Remove Blank Pages", desc: "Detect near-blank pages, preview them, and delete confirmed ones.", category: "Organize PDF", color: "c-red", icon: "blank", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Remove selected blanks", endpoint: "/api/tools/remove-blank-pages", detectBlanks: true },

    // Optimize PDF
    { id: "compress-pdf", title: "Compress PDF", desc: "Reduce PDF size with lossless stream optimization.", category: "Optimize PDF", color: "c-green", icon: "compress", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Compress PDF", endpoint: "/api/tools/compress" },
    { id: "repair-pdf", title: "Repair PDF", desc: "Rebuild damaged cross-reference tables & clean streams.", category: "Optimize PDF", color: "c-green", icon: "repair", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Repair PDF", endpoint: "/api/tools/repair" },
    { id: "flatten-pdf", title: "Flatten PDF", desc: "Bake form fields and annotations permanently into page content.", category: "Optimize PDF", color: "c-green", icon: "flatten", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Flatten PDF", endpoint: "/api/tools/flatten" },

    // Convert to PDF
    { id: "jpg-to-pdf", title: "JPG to PDF", desc: "Convert JPG, PNG & WebP images to PDF with margins.", category: "Convert to PDF", color: "c-amber", icon: "image", accept: [".jpg", ".jpeg", ".png", ".webp"], multiple: true, minFiles: 1, maxFiles: 30, selectLabel: "Select images", actionLabel: "Convert to PDF", endpoint: "/api/tools/images-to-pdf" },
    { id: "word-to-pdf", title: "WORD to PDF", desc: "Convert Word files to PDF.", category: "Convert to PDF", color: "c-blue", icon: "word", accept: [".docx", ".doc", ".rtf", ".odt"], multiple: true, minFiles: 1, maxFiles: 15, officeKind: "word", selectLabel: "Select WORD files", actionLabel: "Convert to PDF", endpoint: "/api/tools/office-to-pdf" },
    { id: "powerpoint-to-pdf", title: "POWERPOINT to PDF", desc: "Convert .pptx, .ppt & .odp presentations to PDF.", category: "Convert to PDF", color: "c-orange", icon: "ppt", accept: [".pptx", ".ppt", ".odp"], multiple: true, minFiles: 1, maxFiles: 15, officeKind: "powerpoint", selectLabel: "Select POWERPOINT files", actionLabel: "Convert to PDF", endpoint: "/api/tools/office-to-pdf" },
    { id: "excel-to-pdf", title: "EXCEL to PDF", desc: "Convert .xlsx, .xls, .ods & .csv sheets to PDF.", category: "Convert to PDF", color: "c-excel", icon: "excel", accept: [".xlsx", ".xls", ".ods", ".csv"], multiple: true, minFiles: 1, maxFiles: 15, officeKind: "excel", selectLabel: "Select EXCEL files", actionLabel: "Convert to PDF", endpoint: "/api/tools/office-to-pdf" },
    { id: "html-to-pdf", title: "HTML to PDF", desc: "Upload an HTML file or paste sanitized HTML markup.", category: "Convert to PDF", color: "c-amber", icon: "html", accept: [".html", ".htm"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select HTML file", actionLabel: "Convert to PDF", endpoint: "/api/tools/html-to-pdf", allowHtmlPaste: true },
    { id: "markdown-to-pdf", title: "Markdown to PDF", desc: "Upload a .md file or paste Markdown text with tables & code.", category: "Convert to PDF", color: "c-indigo", icon: "markdown", accept: [".md", ".markdown"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select Markdown file", actionLabel: "Convert to PDF", endpoint: "/api/tools/markdown-to-pdf", allowHtmlPaste: true, pasteKind: "markdown" },

    // Convert from PDF
    { id: "pdf-to-jpg", title: "PDF to JPG", desc: "Render every PDF page as crisp JPG or PNG images.", category: "Convert from PDF", color: "c-amber", icon: "image", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Convert to images", endpoint: "/api/tools/pdf-to-jpg" },
    { id: "pdf-to-word", title: "PDF to WORD", desc: "Convert PDF paragraphs, headings & tables to .docx.", category: "Convert from PDF", color: "c-blue", icon: "word", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Convert to WORD", endpoint: "/api/tools/pdf-to-word" },
    { id: "pdf-to-powerpoint", title: "PDF to POWERPOINT", desc: "Turn each PDF page into a crisp .pptx slide deck.", category: "Convert from PDF", color: "c-orange", icon: "ppt", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Convert to PPTX", endpoint: "/api/tools/pdf-to-powerpoint" },
    { id: "pdf-to-excel", title: "PDF to EXCEL", desc: "Extract PDF tables straight into an .xlsx workbook.", category: "Convert from PDF", color: "c-excel", icon: "excel", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Convert to EXCEL", endpoint: "/api/tools/pdf-to-excel" },
    { id: "pdf-to-pdfa", title: "PDF to PDF/A", desc: "Export archival PDF/A documents.", category: "Convert from PDF", color: "c-navy", icon: "pdfa", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Convert to PDF/A", endpoint: "/api/tools/pdf-to-pdfa" },
    { id: "pdf-to-text", title: "PDF to Text", desc: "Extract UTF-8 plain text with inline preview & page range.", category: "Convert from PDF", color: "c-navy", icon: "textfile", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Extract Text", endpoint: "/api/tools/pdf-to-text" },
    { id: "extract-images", title: "Extract Images", desc: "Pull unique embedded images (with alpha masks) into a ZIP.", category: "Convert from PDF", color: "c-amber", icon: "extractimg", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Extract Images", endpoint: "/api/tools/extract-images" },

    // Edit PDF
    { id: "rotate-pdf", title: "Rotate PDF", desc: "Rotate all or selected pages by 90°, 180° or 270°.", category: "Edit PDF", color: "c-violet", icon: "rotate", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Rotate PDF", endpoint: "/api/tools/rotate" },
    { id: "page-numbers", title: "Add page numbers", desc: "Stamp clean page numbers with position & size.", category: "Edit PDF", color: "c-pink", icon: "numbers", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Add page numbers", endpoint: "/api/tools/page-numbers" },
    { id: "watermark", title: "Add watermark", desc: "Stamp text across pages with opacity & angle.", category: "Edit PDF", color: "c-rose", icon: "watermark", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Add watermark", endpoint: "/api/tools/watermark" },
    { id: "image-watermark", title: "Image Watermark", desc: "Stamp a logo PNG/JPG/WebP over or under PDF pages.", category: "Edit PDF", color: "c-rose", icon: "watermark", accept: [".pdf", ".png", ".jpg", ".jpeg", ".webp"], multiple: true, minFiles: 2, maxFiles: 2, selectLabel: "Select 1 PDF + 1 image", actionLabel: "Apply logo watermark", endpoint: "/api/tools/image-watermark" },
    { id: "crop-pdf", title: "Crop PDF", desc: "Trim top, right, bottom & left page margins.", category: "Edit PDF", color: "c-violet", icon: "crop", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Crop PDF", endpoint: "/api/tools/crop" },
    { id: "resize-pages", title: "Resize Pages", desc: "Scale pages to A3, A4, A5, Letter, Legal or custom size.", category: "Edit PDF", color: "c-violet", icon: "resize", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Resize PDF", endpoint: "/api/tools/resize" },
    { id: "header-footer", title: "Header, Footer & Bates", desc: "Stamp headers, footers, date & Bates numbers across pages.", category: "Edit PDF", color: "c-pink", icon: "headerfooter", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Stamp PDF", endpoint: "/api/tools/header-footer" },
    { id: "edit-pdf", title: "Edit PDF", desc: "Add text notes, boxes & highlights onto any page.", category: "Edit PDF", color: "c-pink", icon: "edit", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Apply edit", endpoint: "/api/tools/edit" },
    { id: "edit-metadata", title: "Edit Metadata", desc: "Edit or clear Title, Author, Subject & Keywords.", category: "Edit PDF", color: "c-pink", icon: "metadata", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Save Metadata", endpoint: "/api/tools/metadata", inspectMeta: true },
    { id: "pdf-forms", title: "PDF Forms", desc: "Inspect, fill & optionally flatten PDF form fields.", category: "Edit PDF", color: "c-rose", icon: "forms", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF form", actionLabel: "Save filled PDF", endpoint: "/api/tools/forms", inspectForms: true },

    // PDF Security
    { id: "unlock-pdf", title: "Unlock PDF", desc: "Remove password encryption with your known password.", category: "PDF Security", color: "c-security", icon: "unlock", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Unlock PDF", endpoint: "/api/tools/unlock" },
    { id: "protect-pdf", title: "Protect PDF", desc: "Lock your PDF with a password.", category: "PDF Security", color: "c-security", icon: "protect", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Protect PDF", endpoint: "/api/tools/protect" },
    { id: "sign-pdf", title: "Sign PDF", desc: "Draw or type a signature and stamp it onto your PDF.", category: "PDF Security", color: "c-security", icon: "sign", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Sign PDF", endpoint: "/api/tools/sign" },
    { id: "redact-pdf", title: "Redact PDF", desc: "Permanently erase sensitive text from the PDF file.", category: "PDF Security", color: "c-security", icon: "redact", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Redact permanently", endpoint: "/api/tools/redact" },
    { id: "sanitize-pdf", title: "Sanitize PDF", desc: "Remove JavaScript, attachments, metadata & hidden text.", category: "PDF Security", color: "c-security", icon: "sanitize", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Sanitize PDF", endpoint: "/api/tools/sanitize" },
    { id: "compare-pdf", title: "Compare PDF", desc: "Compare two PDFs side-by-side and highlight diffs.", category: "PDF Security", color: "c-security", icon: "compare", accept: [".pdf"], multiple: true, minFiles: 2, maxFiles: 2, selectLabel: "Select 2 PDF files", actionLabel: "Compare PDFs", endpoint: "/api/tools/compare", jsonMode: true },

    // PDF Intelligence
    { id: "pdf-to-markdown", title: "PDF to Markdown", desc: "Convert headings, text & tables into clean .md markup.", category: "PDF Intelligence", color: "c-indigo", icon: "markdown", accept: [".pdf"], multiple: false, minFiles: 1, maxFiles: 1, selectLabel: "Select PDF file", actionLabel: "Convert to Markdown", endpoint: "/api/tools/pdf-to-markdown", intelBadge: true },

    // Image Tools
    { id: "gemini-star-remover", title: "Gemini Star Remover", desc: "Remove corner sparkle watermarks from Gemini images — no upload needed.", category: "Image Tools", color: "c-amber", icon: "sparkle", accept: [".png", ".jpg", ".jpeg", ".webp"], multiple: true, clientOnly: true },
    { id: "image-compress", title: "Compress Image", desc: "Shrink PNG, JPG & WebP file sizes with live quality preview & batch ZIP.", category: "Image Tools", color: "c-green", icon: "compress", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: true, clientOnly: true, imageTool: true },
    { id: "image-resize", title: "Resize Image", desc: "Resize by exact pixels, percentage, or social presets with aspect lock.", category: "Image Tools", color: "c-violet", icon: "resize", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: false, clientOnly: true, imageTool: true },
    { id: "image-crop", title: "Crop & Rotate Image", desc: "Drag to crop with ratio presets, rotate 90°, and flip horizontally or vertically.", category: "Image Tools", color: "c-red", icon: "crop", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: false, clientOnly: true, imageTool: true },

    // Convert & Style (Image Suite)
    { id: "image-convert", title: "Image Converter", desc: "Convert batch images between PNG, JPG, WebP, BMP & ICO favicon.", category: "Convert & Style", color: "c-amber", icon: "image", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp", ".gif"], multiple: true, clientOnly: true, imageTool: true },
    { id: "image-watermark-tool", title: "Image Watermark", desc: "Stamp custom text or a tiled watermark grid with live opacity & angle.", category: "Convert & Style", color: "c-rose", icon: "watermark", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: false, clientOnly: true, imageTool: true },
    { id: "image-filters", title: "Blur & Filters", desc: "Adjust brightness, contrast, saturation, blur, B&W, sepia & presets.", category: "Convert & Style", color: "c-pink", icon: "imgfilter", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: false, clientOnly: true, imageTool: true },

    // Combine & Export (Image Suite)
    { id: "img-to-pdf", title: "Image to PDF (Instant)", desc: "Turn one or many images into a single PDF right in your browser.", category: "Combine & Export", color: "c-red", icon: "pdfa", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: true, clientOnly: true, imageTool: true },
    { id: "img-merge", title: "Merge Images", desc: "Join photos side by side, stacked, or in a grid with custom gap.", category: "Combine & Export", color: "c-red", icon: "merge", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: true, clientOnly: true, imageTool: true },
    { id: "img-split", title: "Split Image", desc: "Cut a picture into a rows × columns grid and download pieces as ZIP.", category: "Combine & Export", color: "c-amber", icon: "split", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: false, clientOnly: true, imageTool: true },
    { id: "img-round", title: "Round & Circle Crop", desc: "Round corners or create a circular avatar with transparent edges.", category: "Combine & Export", color: "c-violet", icon: "circlecrop", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: false, clientOnly: true, imageTool: true },

    // Edit & Inspect (Image Suite)
    { id: "img-bg-eraser", title: "Background Eraser", desc: "Click any solid background color to make it transparent with tolerance.", category: "Edit & Inspect", color: "c-green", icon: "bgerase", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: false, clientOnly: true, imageTool: true },
    { id: "img-palette", title: "Color Palette & Picker", desc: "Extract top 8 dominant colors or click any pixel for its HEX code.", category: "Edit & Inspect", color: "c-pink", icon: "palette", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: false, clientOnly: true, imageTool: true },
    { id: "img-meme", title: "Meme Maker", desc: "Multi-layer draggable captions, fonts, colors, templates & instant presets.", category: "Edit & Inspect", color: "c-rose", icon: "meme", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: false, clientOnly: true, imageTool: true },
    { id: "img-meta-remover", title: "Metadata Remover", desc: "Scan JPG for EXIF/GPS/XMP data and download a clean metadata-free copy.", category: "Edit & Inspect", color: "c-security", icon: "sanitize", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: false, clientOnly: true, imageTool: true },

    // CSV & Excel (Excel Studio — 16 Client-Side Tools)
    { id: "xlsx-view", title: "View, Search & Sort", desc: "Open a file, search any column and click a heading to sort.", category: "CSV & Excel", color: "c-excel", icon: "xlsearch", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },
    { id: "xlsx-convert", title: "Excel ↔ CSV ↔ JSON", desc: "Convert the chosen sheet, or export every sheet of a workbook at once.", category: "CSV & Excel", color: "c-excel", icon: "xlgrid", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },
    { id: "xlsx-merge", title: "Merge Files", desc: "Combine several CSV or Excel files. Columns are matched by heading.", category: "CSV & Excel", color: "c-excel", icon: "merge", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: true, clientOnly: true, excelTool: true },
    { id: "xlsx-split", title: "Split File", desc: "Break a large file into smaller ones, each with the header row.", category: "CSV & Excel", color: "c-excel", icon: "split", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },
    { id: "xlsx-dedupe", title: "Remove Duplicates", desc: "Delete repeated rows, comparing the whole row or one column.", category: "CSV & Excel", color: "c-excel", icon: "remove", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },
    { id: "xlsx-clean", title: "Clean Data", desc: "Trim spaces, drop empty rows and columns, and change letter case.", category: "CSV & Excel", color: "c-excel", icon: "sanitize", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },
    { id: "xlsx-columns", title: "Choose & Reorder Columns", desc: "Keep only the columns you need, in the order you want.", category: "CSV & Excel", color: "c-excel", icon: "organize", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },
    { id: "xlsx-replace", title: "Find & Replace", desc: "Change text across the whole file or in one column.", category: "CSV & Excel", color: "c-excel", icon: "edit", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },

    // Compare, Summarise & Export (Excel Studio)
    { id: "xlsx-compare", title: "Compare Two Files", desc: "Find added, removed and changed rows. Upload the old file first, then the new one.", category: "Compare, Summarise & Export", color: "c-excel", icon: "compare", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: true, clientOnly: true, excelTool: true },
    { id: "xlsx-lookup", title: "VLOOKUP / Join Files", desc: "Pull matching columns from a second file into the first. Upload the main file first.", category: "Compare, Summarise & Export", color: "c-excel", icon: "extract", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: true, clientOnly: true, excelTool: true },
    { id: "xlsx-pivot", title: "Pivot Summary", desc: "Group rows and get totals, counts or averages.", category: "Compare, Summarise & Export", color: "c-excel", icon: "xlpivot", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },
    { id: "xlsx-filter", title: "Filter Rows", desc: "Keep only the rows that meet a condition, then download them.", category: "Compare, Summarise & Export", color: "c-excel", icon: "xlfilter", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },
    { id: "xlsx-splitcol", title: "Split Column", desc: "Break one column into several, such as full name into first and last.", category: "Compare, Summarise & Export", color: "c-excel", icon: "split", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },
    { id: "xlsx-combine", title: "Combine Columns", desc: "Join two columns into one new column.", category: "Compare, Summarise & Export", color: "c-excel", icon: "merge", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },
    { id: "xlsx-stats", title: "Column Statistics", desc: "See filled, empty and unique values, plus sum and average for each column.", category: "Compare, Summarise & Export", color: "c-excel", icon: "xlstats", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },
    { id: "xlsx-sql", title: "CSV / Excel to SQL", desc: "Turn rows into INSERT statements for MySQL, PostgreSQL or SQLite.", category: "Compare, Summarise & Export", color: "c-excel", icon: "xlsql", accept: [".csv", ".tsv", ".txt", ".xlsx", ".xls", ".xlsm", ".ods"], multiple: false, clientOnly: true, excelTool: true },

    // Advanced PDF (17 new real backend tools)
    { id: "pdf-duplicate-pages", title: "Duplicate Pages", desc: "Duplicate selected pages (or all pages) multiple times.", category: "Advanced PDF", color: "c-red", icon: "organize", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-remove-metadata", title: "Remove PDF Metadata", desc: "Strip hidden author, title & date metadata.", category: "Advanced PDF", color: "c-green", icon: "sanitize", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-remove-annotations", title: "Remove Annotations", desc: "Delete comments, highlights & sticky notes.", category: "Advanced PDF", color: "c-green", icon: "remove", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-remove-attachments", title: "Remove Embedded Files", desc: "Delete embedded attachments from a PDF.", category: "Advanced PDF", color: "c-green", icon: "remove", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-extract-attachments", title: "Extract Attachments", desc: "Download embedded files as a ZIP.", category: "Advanced PDF", color: "c-amber", icon: "extract", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-page-info", title: "PDF Page Info", desc: "View page sizes, rotation, images & links.", category: "Advanced PDF", color: "c-indigo", icon: "xlstats", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-font-inspector", title: "PDF Font Inspector", desc: "List all fonts used in a PDF.", category: "Advanced PDF", color: "c-indigo", icon: "xlsearch", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-extract-bookmarks", title: "Extract Bookmarks", desc: "Export PDF outline as MD, TXT, or JSON.", category: "Advanced PDF", color: "c-indigo", icon: "markdown", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-extract-links", title: "Extract PDF Links", desc: "Export all URLs and internal links.", category: "Advanced PDF", color: "c-indigo", icon: "extract", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-extract-form-fields", title: "Extract Form Fields", desc: "Export form field names and values.", category: "Advanced PDF", color: "c-indigo", icon: "xlgrid", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-to-csv", title: "PDF to CSV", desc: "Extract PDF tables to CSV.", category: "Advanced PDF", color: "c-excel", icon: "excel", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-to-json", title: "PDF to JSON", desc: "Export text, metadata & links as JSON.", category: "Advanced PDF", color: "c-indigo", icon: "codebrace", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-to-svg", title: "PDF to SVG", desc: "Export PDF pages as vector SVGs.", category: "Advanced PDF", color: "c-amber", icon: "image", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-to-html", title: "PDF to HTML", desc: "Convert PDF pages into clean HTML.", category: "Advanced PDF", color: "c-amber", icon: "html", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "txt-to-pdf", title: "Text to PDF", desc: "Convert plain text into a clean PDF.", category: "Advanced PDF", color: "c-red", icon: "pdfa", accept: [".txt", ".md"], multiple: false, docuflowTool: true },
    { id: "csv-to-pdf", title: "CSV to PDF", desc: "Turn CSV data into formatted PDF tables.", category: "Advanced PDF", color: "c-excel", icon: "excel", accept: [".csv", ".tsv", ".txt"], multiple: false, docuflowTool: true },
    { id: "json-to-pdf", title: "JSON to PDF", desc: "Format JSON neatly into a PDF.", category: "Advanced PDF", color: "c-indigo", icon: "codebrace", accept: [".json", ".txt"], multiple: false, docuflowTool: true },
    { id: "pdf-add-pages", title: "Add Blank Pages", desc: "Insert blank pages anywhere in a PDF.", category: "Advanced PDF", color: "c-red", icon: "organize", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-overlay", title: "PDF Page Overlay", desc: "Stamp a letterhead PDF onto another PDF.", category: "Advanced PDF", color: "c-red", icon: "watermark", accept: [".pdf"], multiple: true, docuflowTool: true },
    { id: "pdf-color-inspector", title: "PDF Color Inspector", desc: "List image colorspaces and hex colors.", category: "Advanced PDF", color: "c-indigo", icon: "palette", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-bookmark-editor", title: "PDF Bookmark Editor", desc: "Add or replace PDF outline bookmarks.", category: "Advanced PDF", color: "c-indigo", icon: "edit", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-diagnostics", title: "PDF Diagnostics", desc: "Check PDF structure, health & empty pages.", category: "Advanced PDF", color: "c-green", icon: "repair", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-accessibility", title: "Accessibility Checker", desc: "Check title, language, tags & text.", category: "Advanced PDF", color: "c-indigo", icon: "xlstats", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "pdf-to-xml", title: "PDF to XML", desc: "Export PDF content as clean XML.", category: "Advanced PDF", color: "c-indigo", icon: "codebrace", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "xml-to-pdf", title: "XML to PDF", desc: "Format XML neatly into a PDF.", category: "Advanced PDF", color: "c-indigo", icon: "codebrace", accept: [".xml", ".txt"], multiple: false, docuflowTool: true },
    { id: "pdf-permissions", title: "Set PDF Permissions", desc: "Control print, copy, edit & comment rights.", category: "Advanced PDF", color: "c-security", icon: "protect", accept: [".pdf"], multiple: false, docuflowTool: true },
    { id: "rtf-to-pdf", title: "RTF to PDF", desc: "Convert RTF files to PDF.", category: "Advanced PDF", color: "c-amber", icon: "word", accept: [".rtf"], multiple: false, docuflowTool: true },
    { id: "pdf-to-rtf", title: "PDF to RTF", desc: "Convert PDF files to editable RTF.", category: "Advanced PDF", color: "c-amber", icon: "word", accept: [".pdf"], multiple: false, docuflowTool: true },

    // Image DPI & Enhance (new Image Studio tools)
    { id: "img-dpi", title: "Change Image DPI", desc: "Set print DPI for PNG & JPG (72–1200).", category: "Edit & Inspect", color: "c-amber", icon: "resize", accept: [".png", ".jpg", ".jpeg"], multiple: false, clientOnly: true, imageTool: true },
    { id: "img-enhance", title: "Enhance Image", desc: "Boost contrast, sharpness & vibrance.", category: "Convert & Style", color: "c-pink", icon: "imgfilter", accept: [".png", ".jpg", ".jpeg", ".webp", ".bmp"], multiple: false, clientOnly: true, imageTool: true },

    // Word Tools (Office Studio — 17 real backend tools)
    { id: "word-merge", title: "Merge Word", desc: "Combine multiple Word files into one.", category: "Word Tools", color: "c-blue", icon: "merge", accept: [".docx"], multiple: true, docuflowTool: true },
    { id: "word-to-txt", title: "Word to TXT", desc: "Extract plain text from Word files.", category: "Word Tools", color: "c-blue", icon: "word", accept: [".docx"], multiple: false, docuflowTool: true },
    { id: "word-to-md", title: "Word to Markdown", desc: "Convert Word documents to Markdown.", category: "Word Tools", color: "c-blue", icon: "markdown", accept: [".docx"], multiple: false, docuflowTool: true },
    { id: "word-to-html", title: "Word to HTML", desc: "Convert Word documents to HTML.", category: "Word Tools", color: "c-blue", icon: "html", accept: [".docx"], multiple: false, docuflowTool: true },
    { id: "word-extract-images", title: "Extract Word Images", desc: "Download images from a Word file.", category: "Word Tools", color: "c-blue", icon: "extractimg", accept: [".docx"], multiple: false, docuflowTool: true },
    { id: "word-compare", title: "Compare Word Docs", desc: "Find text differences between two files.", category: "Word Tools", color: "c-blue", icon: "compare", accept: [".docx"], multiple: true, docuflowTool: true },
    { id: "word-strip-format", title: "Remove Formatting", desc: "Export plain, unstyled text as Word.", category: "Word Tools", color: "c-blue", icon: "sanitize", accept: [".docx"], multiple: false, docuflowTool: true },
    { id: "word-watermark", title: "Add Word Watermark", desc: "Add a text watermark to every page.", category: "Word Tools", color: "c-blue", icon: "watermark", accept: [".docx"], multiple: false, docuflowTool: true },
    { id: "word-page-numbers", title: "Word Page Numbers", desc: "Add page numbers to the footer.", category: "Word Tools", color: "c-blue", icon: "numbers", accept: [".docx"], multiple: false, docuflowTool: true },
    { id: "word-remove-blanks", title: "Remove Blank Paragraphs", desc: "Delete empty lines while keeping images.", category: "Word Tools", color: "c-blue", icon: "remove", accept: [".docx"], multiple: false, docuflowTool: true },
    { id: "word-compress", title: "Compress Word", desc: "Shrink embedded images inside Word files.", category: "Word Tools", color: "c-blue", icon: "compress", accept: [".docx"], multiple: false, docuflowTool: true },
    { id: "txt-to-word", title: "Text to Word", desc: "Convert plain text into a Word file.", category: "Word Tools", color: "c-blue", icon: "word", accept: [".txt", ".md"], multiple: false, docuflowTool: true },
    { id: "md-to-word", title: "Markdown to Word", desc: "Convert Markdown into a Word file.", category: "Word Tools", color: "c-blue", icon: "markdown", accept: [".md", ".markdown", ".txt"], multiple: false, docuflowTool: true },
    { id: "word-split", title: "Split Word", desc: "Split a Word file into smaller parts.", category: "Word Tools", color: "c-blue", icon: "split", accept: [".docx"], multiple: false, docuflowTool: true },
    { id: "word-template", title: "Word Template Filler", desc: "Fill {{placeholders}} inside a Word template.", category: "Word Tools", color: "c-blue", icon: "edit", accept: [".docx"], multiple: false, docuflowTool: true },
    { id: "doc-to-docx", title: "DOC to DOCX", desc: "Convert .doc files to .docx.", category: "Word Tools", color: "c-blue", icon: "word", accept: [".doc"], multiple: false, docuflowTool: true },
    { id: "docx-to-doc", title: "DOCX to DOC", desc: "Convert .docx files to .doc.", category: "Word Tools", color: "c-blue", icon: "word", accept: [".docx"], multiple: false, docuflowTool: true },

    // Extra Excel Server Tools (5 new Excel Studio tools)
    { id: "xl-formula-viewer", title: "Excel Formula Viewer", desc: "List all formulas in a workbook.", category: "Compare, Summarise & Export", color: "c-excel", icon: "xlsearch", accept: [".xlsx", ".xlsm"], multiple: false, docuflowTool: true },
    { id: "xl-to-html", title: "Excel to HTML", desc: "Export sheets as clean HTML tables.", category: "Compare, Summarise & Export", color: "c-excel", icon: "html", accept: [".xlsx", ".xlsm"], multiple: false, docuflowTool: true },
    { id: "xl-merge-sheets", title: "Merge Worksheets", desc: "Combine all sheets into one table.", category: "CSV & Excel", color: "c-excel", icon: "merge", accept: [".xlsx", ".xlsm"], multiple: false, docuflowTool: true },
    { id: "xl-split-sheets", title: "Split Worksheets", desc: "Save each sheet as a separate file.", category: "CSV & Excel", color: "c-excel", icon: "split", accept: [".xlsx", ".xlsm"], multiple: false, docuflowTool: true },
    { id: "xl-chart", title: "Excel Chart Generator", desc: "Add a Bar, Line, or Pie chart to Excel.", category: "Compare, Summarise & Export", color: "c-excel", icon: "xlpivot", accept: [".xlsx", ".xlsm"], multiple: false, docuflowTool: true },

    // PowerPoint Tools (Office Studio — 12 real backend tools)
    { id: "ppt-to-images", title: "PPTX to Images", desc: "Save every slide as PNG or JPG.", category: "PowerPoint Tools", color: "c-orange", icon: "image", accept: [".pptx", ".ppt", ".odp"], multiple: false, docuflowTool: true },
    { id: "images-to-pptx", title: "Images to PPTX", desc: "Turn images into a slide deck.", category: "PowerPoint Tools", color: "c-orange", icon: "ppt", accept: [".png", ".jpg", ".jpeg", ".webp"], multiple: true, docuflowTool: true },
    { id: "ppt-extract-text", title: "Extract Slide Text", desc: "Extract slide text and speaker notes.", category: "PowerPoint Tools", color: "c-orange", icon: "extract", accept: [".pptx"], multiple: false, docuflowTool: true },
    { id: "ppt-extract-images", title: "Extract Slide Images", desc: "Download images from a presentation.", category: "PowerPoint Tools", color: "c-orange", icon: "extractimg", accept: [".pptx"], multiple: false, docuflowTool: true },
    { id: "ppt-remove-slides", title: "Remove Slides", desc: "Delete selected slides from a deck.", category: "PowerPoint Tools", color: "c-orange", icon: "remove", accept: [".pptx"], multiple: false, docuflowTool: true },
    { id: "ppt-slide-numbers", title: "Add Slide Numbers", desc: "Number every slide automatically.", category: "PowerPoint Tools", color: "c-orange", icon: "numbers", accept: [".pptx"], multiple: false, docuflowTool: true },
    { id: "ppt-compress", title: "Compress PPTX", desc: "Shrink images inside a presentation.", category: "PowerPoint Tools", color: "c-orange", icon: "compress", accept: [".pptx"], multiple: false, docuflowTool: true },
    { id: "ppt-info", title: "PPTX Inspector", desc: "View slide count, titles & notes.", category: "PowerPoint Tools", color: "c-orange", icon: "xlstats", accept: [".pptx"], multiple: false, docuflowTool: true },
    { id: "txt-to-pptx", title: "Text to Presentation", desc: "Turn outlined text into slides.", category: "PowerPoint Tools", color: "c-orange", icon: "ppt", accept: [".txt", ".md"], multiple: false, docuflowTool: true },
    { id: "ppt-to-pptx", title: "PPT to PPTX", desc: "Convert .ppt files to .pptx.", category: "PowerPoint Tools", color: "c-orange", icon: "ppt", accept: [".ppt"], multiple: false, docuflowTool: true },
    { id: "ppt-split", title: "Split Presentation", desc: "Save each slide as its own file.", category: "PowerPoint Tools", color: "c-orange", icon: "split", accept: [".pptx"], multiple: false, docuflowTool: true },
    { id: "ppt-reorder", title: "Reorder Slides", desc: "Arrange slides in any custom order.", category: "PowerPoint Tools", color: "c-orange", icon: "organize", accept: [".pptx"], multiple: false, docuflowTool: true },

    // Text & Dev Studio (14 client-side tools)
    { id: "txt-counter", title: "Word & Char Counter", desc: "Count words, chars, lines & read time.", category: "Text & Counters", color: "c-amber", icon: "xlstats", accept: [".txt"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-case", title: "Text Case Converter", desc: "Switch between upper, lower, title & code cases.", category: "Text & Counters", color: "c-amber", icon: "edit", accept: [".txt"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-dedupe", title: "Duplicate Line Remover", desc: "Remove repeated lines instantly.", category: "Text & Counters", color: "c-amber", icon: "remove", accept: [".txt"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-whitespace", title: "Whitespace Remover", desc: "Trim extra spaces and blank lines.", category: "Text & Counters", color: "c-amber", icon: "sanitize", accept: [".txt"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-diff", title: "Text Comparison", desc: "Compare two texts line by line.", category: "Text & Counters", color: "c-amber", icon: "compare", accept: [".txt"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-json-fmt", title: "JSON Formatter", desc: "Format, validate, sort & minify JSON.", category: "Data & Markup", color: "c-amber", icon: "codebrace", accept: [".json"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-xml-fmt", title: "XML Formatter", desc: "Format, validate & minify XML.", category: "Data & Markup", color: "c-amber", icon: "codebrace", accept: [".xml"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-json-csv", title: "JSON ↔ CSV", desc: "Convert between JSON and CSV.", category: "Data & Markup", color: "c-amber", icon: "xlgrid", accept: [".json", ".csv"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-md-html", title: "Markdown ↔ HTML", desc: "Bidirectional Markdown and safe HTML converter.", category: "Data & Markup", color: "c-amber", icon: "markdown", accept: [".md", ".html"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-to-html", title: "Text to HTML", desc: "Escape HTML entities or wrap plain text into paragraphs.", category: "Data & Markup", color: "c-amber", icon: "html", accept: [".txt"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-base64", title: "Base64 Encoder / Decoder", desc: "UTF-8 safe Base64 encoding and decoding in browser.", category: "Encoders & Codes", color: "c-amber", icon: "codebrace", accept: [".txt"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-url", title: "URL Encoder / Decoder", desc: "Encode or decode URL components and full URLs safely.", category: "Encoders & Codes", color: "c-amber", icon: "codebrace", accept: [".txt"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-barcode", title: "Barcode Generator", desc: "Generate scannable barcodes as PNG.", category: "Encoders & Codes", color: "c-amber", icon: "barcode", accept: [".txt"], multiple: false, clientOnly: true, textTool: true },
    { id: "txt-qr", title: "QR Code Generator", desc: "Generate scannable QR codes as PNG.", category: "Encoders & Codes", color: "c-amber", icon: "qr", accept: [".txt"], multiple: false, clientOnly: true, textTool: true },
  ];

  const TOOL_RIGS = {
    // Organize PDF
    "merge-pdf":         { type: "stack" },
    "split-pdf":         { type: "blade" },
    "remove-pages":      { type: "eject" },
    "extract-pages":     { type: "pluck" },
    "organize-pdf":      { type: "shuffle" },
    "scan-to-pdf":       { type: "scan" },
    "alternate-merge":   { type: "stack" },
    "pages-per-sheet":   { type: "shuffle" },
    "remove-blank-pages":{ type: "eject" },
    // Optimize PDF
    "compress-pdf":      { type: "press" },
    "repair-pdf":        { type: "repair" },
    "flatten-pdf":       { type: "press" },
    // Convert to PDF
    "jpg-to-pdf":        { type: "convert", from: "JPG", to: "PDF" },
    "word-to-pdf":       { type: "convert", from: "DOC", to: "PDF" },
    "powerpoint-to-pdf": { type: "convert", from: "PPT", to: "PDF" },
    "excel-to-pdf":      { type: "convert", from: "XLS", to: "PDF" },
    "html-to-pdf":       { type: "convert", from: "HTM", to: "PDF" },
    "markdown-to-pdf":   { type: "convert", from: "MD", to: "PDF" },
    // Convert from PDF
    "pdf-to-jpg":        { type: "convert", from: "PDF", to: "JPG" },
    "pdf-to-word":       { type: "convert", from: "PDF", to: "DOC" },
    "pdf-to-powerpoint": { type: "convert", from: "PDF", to: "PPT" },
    "pdf-to-excel":      { type: "convert", from: "PDF", to: "XLS" },
    "pdf-to-pdfa":       { type: "convert", from: "PDF", to: "A2B" },
    "pdf-to-text":       { type: "convert", from: "PDF", to: "DOC" },
    "extract-images":    { type: "convert", from: "PDF", to: "JPG" },
    // Edit PDF
    "rotate-pdf":        { type: "rotary" },
    "page-numbers":      { type: "stamp", label: "01" },
    "watermark":         { type: "stamp", label: "WM" },
    "image-watermark":   { type: "stamp", label: "IMG" },
    "crop-pdf":          { type: "crop" },
    "resize-pages":      { type: "crop" },
    "header-footer":     { type: "stamp", label: "H/F" },
    "edit-pdf":          { type: "stamp", label: "TXT" },
    "edit-metadata":     { type: "stamp", label: "TAG" },
    "pdf-forms":         { type: "stamp", label: "[✓]" },
    // PDF Security
    "unlock-pdf":        { type: "unlock" },
    "protect-pdf":       { type: "lock" },
    "sign-pdf":          { type: "quill" },
    "redact-pdf":        { type: "redact" },
    "sanitize-pdf":      { type: "redact" },
    "compare-pdf":       { type: "compare" },
    // PDF Intelligence
    "pdf-to-markdown":   { type: "convert", from: "PDF", to: "MD" },
    // Image Tools
    "gemini-star-remover":  { type: "sparkle" },
    "image-compress":       { type: "press" },
    "image-resize":         { type: "crop" },
    "image-crop":           { type: "rotary" },
    // Convert & Style (Image Suite)
    "image-convert":        { type: "convert", from: "JPG", to: "PNG" },
    "image-watermark-tool": { type: "stamp", label: "IMG" },
    "image-filters":        { type: "scan" },
    // Combine & Export (Image Suite)
    "img-to-pdf":           { type: "convert", from: "JPG", to: "PDF" },
    "img-merge":            { type: "stack" },
    "img-split":            { type: "blade" },
    "img-round":            { type: "crop" },
    // Edit & Inspect (Image Suite)
    "img-bg-eraser":        { type: "redact" },
    "img-palette":          { type: "scan" },
    "img-meme":             { type: "stamp", label: "TXT" },
    "img-meta-remover":     { type: "eject" },
    // CSV & Excel (Excel Studio)
    "xlsx-view":            { type: "scan" },
    "xlsx-convert":         { type: "convert", from: "XLS", to: "MD" },
    "xlsx-merge":           { type: "stack" },
    "xlsx-split":           { type: "blade" },
    "xlsx-dedupe":          { type: "eject" },
    "xlsx-clean":           { type: "redact" },
    "xlsx-columns":         { type: "shuffle" },
    "xlsx-replace":         { type: "stamp", label: "FIX" },
    // Compare, Summarise & Export (Excel Studio)
    "xlsx-compare":         { type: "compare" },
    "xlsx-lookup":          { type: "pluck" },
    "xlsx-pivot":           { type: "stamp", label: "SUM" },
    "xlsx-filter":          { type: "eject" },
    "xlsx-splitcol":        { type: "blade" },
    "xlsx-combine":         { type: "stack" },
    "xlsx-stats":           { type: "scan" },
    "xlsx-sql":             { type: "convert", from: "XLS", to: "A2B" },
    // Advanced PDF
    "pdf-duplicate-pages":     { type: "stack" },
    "pdf-remove-metadata":     { type: "redact" },
    "pdf-remove-annotations":  { type: "eject" },
    "pdf-remove-attachments":  { type: "eject" },
    "pdf-extract-attachments": { type: "pluck" },
    "pdf-page-info":           { type: "scan" },
    "pdf-font-inspector":      { type: "scan" },
    "pdf-extract-bookmarks":   { type: "convert", from: "PDF", to: "MD" },
    "pdf-extract-links":       { type: "pluck" },
    "pdf-extract-form-fields": { type: "stamp", label: "[✓]" },
    "pdf-to-csv":              { type: "convert", from: "PDF", to: "XLS" },
    "pdf-to-json":             { type: "convert", from: "PDF", to: "MD" },
    "pdf-to-svg":              { type: "convert", from: "PDF", to: "JPG" },
    "pdf-to-html":             { type: "convert", from: "PDF", to: "HTM" },
    "txt-to-pdf":              { type: "convert", from: "MD", to: "PDF" },
    "csv-to-pdf":              { type: "convert", from: "XLS", to: "PDF" },
    "json-to-pdf":             { type: "convert", from: "MD", to: "PDF" },
    // Image DPI
    "img-dpi":                 { type: "stamp", label: "DPI" },
    // Word Tools
    "word-merge":              { type: "stack" },
    "word-to-txt":             { type: "convert", from: "DOC", to: "MD" },
    "word-to-md":              { type: "convert", from: "DOC", to: "MD" },
    "word-to-html":            { type: "convert", from: "DOC", to: "HTM" },
    "word-extract-images":     { type: "pluck" },
    "word-compare":            { type: "compare" },
    "word-strip-format":       { type: "redact" },
    "word-watermark":          { type: "stamp", label: "WM" },
    "word-page-numbers":       { type: "stamp", label: "01" },
    "word-remove-blanks":      { type: "eject" },
    "word-compress":           { type: "press" },
    "txt-to-word":             { type: "convert", from: "MD", to: "DOC" },
    "md-to-word":              { type: "convert", from: "MD", to: "DOC" },
    // PowerPoint Tools
    "ppt-to-images":           { type: "convert", from: "PPT", to: "JPG" },
    "images-to-pptx":          { type: "convert", from: "JPG", to: "PPT" },
    "ppt-extract-text":        { type: "convert", from: "PPT", to: "MD" },
    "ppt-extract-images":      { type: "pluck" },
    "ppt-remove-slides":       { type: "eject" },
    "ppt-slide-numbers":       { type: "stamp", label: "01" },
    "ppt-compress":            { type: "press" },
    "ppt-info":                { type: "scan" },
    "txt-to-pptx":             { type: "convert", from: "MD", to: "PPT" },
    // Text & Dev Studio
    "txt-counter":             { type: "scan" },
    "txt-case":                { type: "stamp", label: "Aa" },
    "txt-dedupe":              { type: "eject" },
    "txt-whitespace":          { type: "redact" },
    "txt-diff":                { type: "compare" },
    "txt-json-fmt":            { type: "stamp", label: "{}" },
    "txt-xml-fmt":             { type: "stamp", label: "<>" },
    "txt-json-csv":            { type: "convert", from: "MD", to: "XLS" },
    "txt-md-html":             { type: "convert", from: "MD", to: "HTM" },
    "txt-to-html":             { type: "convert", from: "MD", to: "HTM" },
    "txt-base64":              { type: "stamp", label: "B64" },
    "txt-url":                 { type: "stamp", label: "URL" },
    "txt-barcode":             { type: "scan" },
    "txt-qr":                  { type: "stamp", label: "QR" },
    // Extra 24 zero-install real tools
    "pdf-add-pages":           { type: "stack" },
    "pdf-overlay":             { type: "stamp", label: "OVL" },
    "pdf-color-inspector":     { type: "scan" },
    "pdf-bookmark-editor":     { type: "stamp", label: "TOC" },
    "pdf-diagnostics":         { type: "repair" },
    "pdf-accessibility":       { type: "scan" },
    "pdf-to-xml":              { type: "convert", from: "PDF", to: "MD" },
    "xml-to-pdf":              { type: "convert", from: "MD", to: "PDF" },
    "pdf-permissions":         { type: "lock" },
    "rtf-to-pdf":              { type: "convert", from: "DOC", to: "PDF" },
    "pdf-to-rtf":              { type: "convert", from: "PDF", to: "DOC" },
    "img-enhance":             { type: "scan" },
    "word-split":              { type: "blade" },
    "word-template":           { type: "stamp", label: "{{}}" },
    "doc-to-docx":             { type: "convert", from: "DOC", to: "DOC" },
    "docx-to-doc":             { type: "convert", from: "DOC", to: "DOC" },
    "xl-formula-viewer":       { type: "scan" },
    "xl-to-html":              { type: "convert", from: "XLS", to: "HTM" },
    "xl-merge-sheets":         { type: "stack" },
    "xl-split-sheets":         { type: "blade" },
    "xl-chart":                { type: "stamp", label: "CHT" },
    "ppt-to-pptx":             { type: "convert", from: "PPT", to: "PPT" },
    "ppt-split":               { type: "blade" },
    "ppt-reorder":             { type: "shuffle" },
  };

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function addLines(parent, count) {
    for (let i = 0; i < count; i++) parent.appendChild(document.createElement("span"));
    return parent;
  }

  function buildMiniFormatGlyph(kind) {
    const g = el("div", `cf-glyph cf-${kind}`);
    if (kind === "doc") {
      addLines(g, 3);
    } else if (kind === "xls") {
      for (let i = 0; i < 4; i++) g.appendChild(el("i", ""));
    } else if (kind === "ppt") {
      g.appendChild(el("i", "b1"));
      g.appendChild(el("i", "b2"));
      g.appendChild(el("i", "b3"));
    } else if (kind === "jpg") {
      g.appendChild(el("i", "sun"));
      g.appendChild(el("i", "mtn"));
    } else if (kind === "htm") {
      g.appendChild(el("i", "br-l"));
      g.appendChild(el("i", "br-s"));
      g.appendChild(el("i", "br-r"));
    } else if (kind === "a2b") {
      g.appendChild(el("i", "seal"));
      g.appendChild(el("span", ""));
    } else if (kind === "md") {
      g.appendChild(el("i", "md-m"));
      g.appendChild(el("i", "md-d"));
    } else {
      // pdf: red header bar + 2 crisp rules
      g.appendChild(el("i", "pdf-bar"));
      addLines(g, 2);
    }
    return g;
  }

  function formatKey(label) {
    const map = { DOC: "doc", XLS: "xls", PPT: "ppt", JPG: "jpg", PNG: "jpg", HTM: "htm", A2B: "a2b", MD: "md", PDF: "pdf" };
    return map[label] || "pdf";
  }

  function buildRig(specOrType, sizeClass = "rig-md", stateClass = "") {
    const spec = typeof specOrType === "string" ? { type: specOrType } : (specOrType || { type: "press" });
    const wrap = el("div", `rig ${sizeClass}${stateClass ? ` ${stateClass}` : ""}`);
    wrap.setAttribute("aria-hidden", "true");
    const stage = el("div", "rig-stage");
    const t = spec.type;

    if (t === "press") {
      const rig = el("div", "press-rig");
      rig.appendChild(el("div", "press-beam"));
      rig.appendChild(el("div", "press-plate"));
      rig.appendChild(addLines(el("div", "press-sheet"), 3));
      rig.appendChild(el("div", "press-bed"));
      stage.appendChild(rig);
    } else if (t === "stack") {
      stage.appendChild(el("div", "stack-clamp-beam"));
      stage.appendChild(el("div", "stack-clamp rg-accent"));
      stage.appendChild(addLines(el("div", "rg-sheet stack-sheet-l"), 3));
      stage.appendChild(addLines(el("div", "rg-sheet stack-sheet-r"), 3));
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "blade") {
      stage.appendChild(el("div", "blade-rail"));
      stage.appendChild(el("div", "blade-knife"));
      stage.appendChild(addLines(el("div", "rg-sheet blade-half-l"), 2));
      stage.appendChild(addLines(el("div", "rg-sheet blade-half-r"), 2));
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "eject") {
      stage.appendChild(el("div", "eject-arm rg-accent"));
      stage.appendChild(el("div", "rg-sheet eject-top"));
      stage.appendChild(el("div", "rg-sheet eject-mid"));
      stage.appendChild(el("div", "rg-sheet eject-bot"));
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "pluck") {
      stage.appendChild(el("div", "pluck-arm"));
      stage.appendChild(el("div", "pluck-grip rg-accent"));
      stage.appendChild(addLines(el("div", "rg-sheet pluck-stack-a"), 2));
      stage.appendChild(addLines(el("div", "rg-sheet pluck-target"), 2));
      stage.appendChild(addLines(el("div", "rg-sheet pluck-stack-b"), 2));
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "shuffle") {
      stage.appendChild(addLines(el("div", "rg-sheet shuffle-card-a"), 3));
      stage.appendChild(addLines(el("div", "rg-sheet shuffle-card-b"), 3));
      stage.appendChild(addLines(el("div", "rg-sheet shuffle-card-c"), 3));
      stage.appendChild(el("div", "shuffle-bar"));
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "scan") {
      const sheet = addLines(el("div", "rg-sheet scan-sheet"), 4);
      stage.appendChild(sheet);
      stage.appendChild(el("div", "scan-beam"));
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "repair") {
      const sheet = addLines(el("div", "rg-sheet repair-sheet"), 3);
      sheet.appendChild(el("div", "repair-crack"));
      stage.appendChild(sheet);
      stage.appendChild(el("div", "repair-cal-l rg-accent"));
      stage.appendChild(el("div", "repair-cal-r rg-accent"));
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "convert") {
      const inKey = formatKey(spec.from || "DOC");
      const outKey = formatKey(spec.to || "PDF");
      const inSheet = el("div", "conv-sheet conv-sheet-in");
      inSheet.appendChild(buildMiniFormatGlyph(inKey));
      const outSheet = el("div", "conv-sheet conv-sheet-out");
      outSheet.appendChild(buildMiniFormatGlyph(outKey));
      stage.appendChild(el("div", "conv-post"));
      stage.appendChild(el("div", "conv-arrow"));
      stage.appendChild(inSheet);
      stage.appendChild(outSheet);
      const head = el("div", "conv-roller rg-accent");
      head.appendChild(el("div", "conv-roller-hub"));
      stage.appendChild(head);
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "rotary") {
      const sheet = addLines(el("div", "rg-sheet rotary-sheet"), 3);
      sheet.appendChild(el("div", "rotary-pin"));
      stage.appendChild(el("div", "rotary-post"));
      stage.appendChild(sheet);
      stage.appendChild(el("div", "rotary-arrow"));
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "stamp") {
      stage.appendChild(el("div", "stamp-shaft"));
      stage.appendChild(el("div", "stamp-head"));
      stage.appendChild(addLines(el("div", "rg-sheet stamp-sheet"), 2));
      if (spec.label) stage.appendChild(el("span", "stamp-label", spec.label));
      else stage.appendChild(el("div", "stamp-mark"));
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "crop") {
      stage.appendChild(el("div", "rg-sheet crop-outer"));
      stage.appendChild(addLines(el("div", "rg-sheet crop-inner"), 3));
      stage.appendChild(el("div", "crop-corner crop-tl"));
      stage.appendChild(el("div", "crop-corner crop-tr"));
      stage.appendChild(el("div", "crop-corner crop-bl"));
      stage.appendChild(el("div", "crop-corner crop-br"));
    } else if (t === "lock" || t === "unlock") {
      stage.appendChild(el("div", `vault-shackle vault-shackle--${t}`));
      const body = el("div", "vault-body");
      body.appendChild(el("div", "vault-key"));
      stage.appendChild(body);
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "quill") {
      stage.appendChild(addLines(el("div", "rg-sheet quill-sheet"), 2));
      stage.appendChild(el("div", "quill-sig-line"));
      const sig = document.createElementNS(SVG_NS, "svg");
      sig.setAttribute("viewBox", "0 0 68 18");
      sig.setAttribute("class", "quill-sig-svg");
      const p = document.createElementNS(SVG_NS, "path");
      p.setAttribute("d", "M2 13 C8 2, 13 15, 20 8 C26 3, 29 14, 37 10 C43 7, 46 13, 53 9 C58 7, 62 11, 66 10");
      p.setAttribute("fill", "none");
      p.setAttribute("stroke", "var(--ink)");
      p.setAttribute("stroke-width", "2.2");
      p.setAttribute("stroke-linecap", "square");
      sig.appendChild(p);
      stage.appendChild(sig);
      const arm = el("div", "quill-arm");
      arm.appendChild(el("div", "quill-nib"));
      stage.appendChild(arm);
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "redact") {
      stage.appendChild(addLines(el("div", "rg-sheet redact-sheet"), 3));
      stage.appendChild(el("div", "redact-bar redact-bar-1"));
      stage.appendChild(el("div", "redact-bar redact-bar-2"));
      const roller = el("div", "redact-roller rg-accent");
      roller.appendChild(el("div", "redact-stem"));
      stage.appendChild(roller);
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "compare") {
      const l = addLines(el("div", "rg-sheet compare-l"), 3);
      const r = addLines(el("div", "rg-sheet compare-r"), 3);
      r.appendChild(el("div", "compare-diff"));
      stage.appendChild(l);
      stage.appendChild(r);
      const loupe = el("div", "compare-loupe");
      loupe.appendChild(el("div", "compare-tab"));
      stage.appendChild(loupe);
      stage.appendChild(el("div", "rg-bed"));
    } else if (t === "sparkle") {
      const frame = el("div", "rg-sheet sparkle-frame");
      frame.appendChild(el("div", "sparkle-sun"));
      const scene = document.createElementNS(SVG_NS, "svg");
      scene.setAttribute("viewBox", "0 0 76 48");
      scene.setAttribute("class", "sparkle-scene");
      const m1 = document.createElementNS(SVG_NS, "path");
      m1.setAttribute("d", "M0 48 L0 35 L18 20 L34 34 L46 25 L76 48 Z");
      m1.setAttribute("fill", "var(--ink)");
      m1.setAttribute("opacity", "0.22");
      const m2 = document.createElementNS(SVG_NS, "path");
      m2.setAttribute("d", "M0 48 L22 29 L38 41 L54 27 L76 48 Z");
      m2.setAttribute("fill", "var(--ink)");
      m2.setAttribute("opacity", "0.38");
      scene.appendChild(m1);
      scene.appendChild(m2);
      frame.appendChild(scene);

      const star = document.createElementNS(SVG_NS, "svg");
      star.setAttribute("viewBox", "0 0 24 24");
      star.setAttribute("class", "sparkle-star");
      const sp = document.createElementNS(SVG_NS, "path");
      sp.setAttribute("d", "M12 1C13 7.2 16.8 11 23 12C16.8 13 13 16.8 12 23C11 16.8 7.2 13 1 12C7.2 11 11 7.2 12 1Z");
      sp.setAttribute("fill", "var(--accent)");
      star.appendChild(sp);
      frame.appendChild(star);

      frame.appendChild(el("div", "sparkle-ring"));

      const ret = document.createElementNS(SVG_NS, "svg");
      ret.setAttribute("viewBox", "0 0 24 24");
      ret.setAttribute("class", "sparkle-reticle");
      const corners = document.createElementNS(SVG_NS, "path");
      corners.setAttribute("d", "M2 7V2H7 M17 2H22V7 M22 17V22H17 M7 22H2V17");
      corners.setAttribute("fill", "none");
      corners.setAttribute("stroke", "currentColor");
      corners.setAttribute("stroke-width", "2.4");
      corners.setAttribute("stroke-linecap", "square");
      ret.appendChild(corners);
      frame.appendChild(ret);

      stage.appendChild(frame);
      stage.appendChild(el("div", "rg-bed"));
    }

    wrap.appendChild(stage);
    return wrap;
  }

  function mountSlot(slotEl, spec, sizeClass, stateClass = "") {
    if (!slotEl) return;
    slotEl.textContent = "";
    slotEl.appendChild(buildRig(spec, sizeClass, stateClass));
  }

  function mountLedgerRigs() {
    document.querySelectorAll(".ledger-rig[data-rig]").forEach((slot) => {
      const rigType = slot.getAttribute("data-rig");
      const spec = rigType === "stamp" ? { type: "stamp", label: "✓" } : { type: rigType };
      mountSlot(slot, spec, "rig-sm", "rig-idle");
    });
  }

  const TOOL_MAP = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
  const THEME_KEY = "docpress_theme";
  const MIN_PROCESS_MS = 10000; // Every tool run takes at least 10 seconds (UI animation floor)

  function waitMinDuration(startedAt, minMs = MIN_PROCESS_MS) {
    const remaining = minMs - (performance.now() - startedAt);
    if (remaining <= 0) return Promise.resolve();
    return new Promise((resolve) => window.setTimeout(resolve, remaining));
  }

  // DOM refs
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const statusPill = document.getElementById("status-pill");
  const statusText = document.getElementById("status-text");
  const homeView = document.getElementById("home-view");
  const toolView = document.getElementById("tool-view");
  const IMAGE_CATEGORIES = ["Image Tools", "Convert & Style", "Combine & Export", "Edit & Inspect"];
  const EXCEL_CATEGORIES = ["CSV & Excel", "Compare, Summarise & Export"];
  const OFFICE_CATEGORIES = ["Word Tools", "PowerPoint Tools"];
  const TEXT_CATEGORIES = ["Text & Counters", "Data & Markup", "Encoders & Codes"];
  const SUITE_DEFS = [
    { id: "All", label: "All Tools", categories: CATEGORIES.slice(1) },
    { id: "PDF", label: "PDF", categories: CATEGORIES.slice(1).filter((c) => !IMAGE_CATEGORIES.includes(c) && !EXCEL_CATEGORIES.includes(c) && !OFFICE_CATEGORIES.includes(c) && !TEXT_CATEGORIES.includes(c)) },
    { id: "Image", label: "Image", categories: IMAGE_CATEGORIES },
    { id: "Excel", label: "Excel", categories: EXCEL_CATEGORIES },
    { id: "Office", label: "Office", categories: OFFICE_CATEGORIES },
    { id: "Text", label: "Text", categories: TEXT_CATEGORIES },
  ];
  const SUITE_MAP = Object.fromEntries(SUITE_DEFS.map((s) => [s.id, s]));

  function getSuiteForCategory(cat) {
    if (IMAGE_CATEGORIES.includes(cat)) return "Image";
    if (EXCEL_CATEGORIES.includes(cat)) return "Excel";
    if (OFFICE_CATEGORIES.includes(cat)) return "Office";
    if (TEXT_CATEGORIES.includes(cat)) return "Text";
    return "PDF";
  }

  function getSuiteCategories(suiteId) {
    return (SUITE_MAP[suiteId] || SUITE_MAP.All).categories;
  }

  const categoryTabs = document.getElementById("category-tabs");
  const pressHero = document.getElementById("press-hero");
  const pdfSuiteHero = document.getElementById("pdf-suite-hero");
  const imageSuiteHero = document.getElementById("image-suite-hero");
  const excelSuiteHero = document.getElementById("excel-suite-hero");
  const officeSuiteHero = document.getElementById("office-suite-hero");
  const textSuiteHero = document.getElementById("text-suite-hero");
  const pdfHeroRigSlot = document.getElementById("pdf-hero-rig-slot");
  const imageHeroRigSlot = document.getElementById("image-hero-rig-slot");
  const excelHeroRigSlot = document.getElementById("excel-hero-rig-slot");
  const officeHeroRigSlot = document.getElementById("office-hero-rig-slot");
  const textHeroRigSlot = document.getElementById("text-hero-rig-slot");
  const howItWorksSection = document.getElementById("how-it-works");
  const faqSection = document.getElementById("faq");
  const toolsEyebrow = document.getElementById("tools-eyebrow");
  const toolsHeading = document.getElementById("tools-heading");
  const toolSections = document.getElementById("tool-sections");
  const toolSearch = document.getElementById("tool-search");
  const searchClear = document.getElementById("search-clear");
  const searchEmpty = document.getElementById("search-empty");
  const searchEmptyTerm = document.getElementById("search-empty-term");
  const searchResetBtn = document.getElementById("search-reset-btn");
  const fileInput = document.getElementById("tool-file-input");

  const stageSelect = document.getElementById("stage-select");
  const selectIcon = document.getElementById("select-icon");
  const selectTitle = document.getElementById("select-title");
  const selectDesc = document.getElementById("select-desc");
  const selectDropzone = document.getElementById("select-dropzone");
  const selectRigSlot = document.getElementById("select-rig-slot");
  const selectFilesBtn = document.getElementById("select-files-btn");
  const selectFormats = document.getElementById("select-formats");
  const htmlModeTabs = document.getElementById("html-mode-tabs");
  const htmlTabUpload = document.getElementById("html-tab-upload");
  const htmlTabPaste = document.getElementById("html-tab-paste");
  const htmlPasteBox = document.getElementById("html-paste-box");
  const htmlPasteInput = document.getElementById("html-paste-input");
  const htmlConvertBtn = document.getElementById("html-convert-btn");
  const selectError = document.getElementById("select-error");

  const stageWorkspace = document.getElementById("stage-workspace");
  const workspaceMain = document.getElementById("workspace-main");
  const fileCountBadge = document.getElementById("file-count-badge");
  const addMoreBtn = document.getElementById("add-more-btn");
  const workspaceError = document.getElementById("workspace-error");
  const fileGrid = document.getElementById("file-grid");
  const sidebarTitle = document.getElementById("sidebar-title");
  const sidebarSubtitle = document.getElementById("sidebar-subtitle");
  const sidebarToolBadge = document.getElementById("sidebar-tool-badge");
  const sidebarBenchTag = document.getElementById("sidebar-bench-tag");
  const sidebarRigSlot = document.getElementById("sidebar-rig-slot");
  const sidebarStatusLine = document.getElementById("sidebar-status-line");
  const workspaceBenchLabel = document.getElementById("workspace-bench-label");
  const workspaceDropHint = document.getElementById("workspace-drop-hint");
  const optionsContainer = document.getElementById("options-container");
  const processBtn = document.getElementById("process-btn");
  const processBtnLabel = document.getElementById("process-btn-label");

  const stageProcessing = document.getElementById("stage-processing");
  const processingRigSlot = document.getElementById("processing-rig-slot");
  const processingTitle = document.getElementById("processing-title");
  const processingTimer = document.getElementById("processing-timer");

  const stageDone = document.getElementById("stage-done");
  const doneRigSlot = document.getElementById("done-rig-slot");
  const doneTitle = document.getElementById("done-title");
  const doneFilename = document.getElementById("done-filename");
  const doneChips = document.getElementById("done-chips");
  const doneActions = document.getElementById("done-actions");
  const doneDownloadBtn = document.getElementById("done-download-btn");
  const doneDownloadLabel = document.getElementById("done-download-label");
  const donePreviewBtn = document.getElementById("done-preview-btn");
  const doneReport = document.getElementById("done-report");
  const donePreviewWrap = document.getElementById("done-preview-wrap");
  const donePreviewFrame = document.getElementById("done-preview-frame");
  const doneTextWrap = document.getElementById("done-text-wrap");
  const doneTextPre = document.getElementById("done-text-pre");
  const doneAgainBtn = document.getElementById("done-again-btn");

  const stageStarRemover = document.getElementById("stage-star-remover");
  const srToolIcon = document.getElementById("sr-tool-icon");
  const srToolTitle = document.getElementById("sr-tool-title");
  const srToolDesc = document.getElementById("sr-tool-desc");
  const srRigSlot = document.getElementById("sr-rig-slot");
  const starRemoverRoot = document.getElementById("star-remover-root");
  const stageImageTool = document.getElementById("stage-image-tool");
  const itToolIcon = document.getElementById("it-tool-icon");
  const itToolEyebrow = document.getElementById("it-tool-eyebrow");
  const itToolTitle = document.getElementById("it-tool-title");
  const itToolDesc = document.getElementById("it-tool-desc");
  const itRigSlot = document.getElementById("it-rig-slot");
  const imageToolRoot = document.getElementById("image-tool-root");
  const stageExcelTool = document.getElementById("stage-excel-tool");
  const xlToolIcon = document.getElementById("xl-tool-icon");
  const xlToolEyebrow = document.getElementById("xl-tool-eyebrow");
  const xlToolTitle = document.getElementById("xl-tool-title");
  const xlToolDesc = document.getElementById("xl-tool-desc");
  const xlRigSlot = document.getElementById("xl-rig-slot");
  const excelToolRoot = document.getElementById("excel-tool-root");
  const stageDocuFlowTool = document.getElementById("stage-docuflow-tool");
  const dfToolIcon = document.getElementById("df-tool-icon");
  const dfToolEyebrow = document.getElementById("df-tool-eyebrow");
  const dfToolTitle = document.getElementById("df-tool-title");
  const dfToolDesc = document.getElementById("df-tool-desc");
  const dfRigSlot = document.getElementById("df-rig-slot");
  const docuflowToolRoot = document.getElementById("docuflow-tool-root");
  const stageTextTool = document.getElementById("stage-text-tool");
  const ttToolIcon = document.getElementById("tt-tool-icon");
  const ttToolEyebrow = document.getElementById("tt-tool-eyebrow");
  const ttToolTitle = document.getElementById("tt-tool-title");
  const ttToolDesc = document.getElementById("tt-tool-desc");
  const ttRigSlot = document.getElementById("tt-rig-slot");
  const textToolRoot = document.getElementById("text-tool-root");

  let docuflowScriptPromise = null;
  function loadDocuFlowToolsScript() {
    if (window.DocPressDocuFlowTools) return Promise.resolve();
    if (docuflowScriptPromise) return docuflowScriptPromise;
    docuflowScriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "/static/docuflow-tools.js?v=5";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { docuflowScriptPromise = null; reject(new Error("Could not load tool engine.")); };
      document.head.appendChild(s);
    });
    return docuflowScriptPromise;
  }

  let textToolsScriptPromise = null;
  function loadTextToolsScript() {
    if (window.DocPressTextTools) return Promise.resolve();
    if (textToolsScriptPromise) return textToolsScriptPromise;
    textToolsScriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "/static/text-tools.js?v=5";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { textToolsScriptPromise = null; reject(new Error("Could not load text tools engine.")); };
      document.head.appendChild(s);
    });
    return textToolsScriptPromise;
  }

  let excelToolsScriptPromise = null;

  function loadExcelToolsScript() {
    if (window.DocPressExcelTools) return Promise.resolve();
    if (excelToolsScriptPromise) return excelToolsScriptPromise;
    excelToolsScriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "/static/excel-tools.js?v=4";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        excelToolsScriptPromise = null;
        reject(new Error("Could not load Excel tools engine."));
      };
      document.head.appendChild(s);
    });
    return excelToolsScriptPromise;
  }

  let imageToolsScriptPromise = null;

  function loadImageToolsScript() {
    if (window.DocPressImageTools) return Promise.resolve();
    if (imageToolsScriptPromise) return imageToolsScriptPromise;
    imageToolsScriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "/static/image-tools.js?v=15";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        imageToolsScriptPromise = null;
        reject(new Error("Could not load image tools engine."));
      };
      document.head.appendChild(s);
    });
    return imageToolsScriptPromise;
  }

  let starRemoverScriptPromise = null;

  function loadStarRemoverScript() {
    if (window.DocPressStarRemover) return Promise.resolve();
    if (starRemoverScriptPromise) return starRemoverScriptPromise;
    starRemoverScriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "/static/gemini-star-remover.js?v=7";
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        starRemoverScriptPromise = null;
        reject(new Error("Could not load star remover engine."));
      };
      document.head.appendChild(s);
    });
    return starRemoverScriptPromise;
  }

  let activeMode = "press"; // "press" | "pdf" | "image"
  let activeSuite = "All";
  let activeCategory = "All";
  let searchQuery = "";
  let collapsedCategories = new Set();
  let activeTool = null;
  let maxUploadMb = 25;
  let selectedFiles = [];
  let organizePages = []; // [{ page, rotate, thumb }]
  let formFields = [];    // [{ page, name, type, value }]
  let blankPagesInfo = []; // [{ page, non_white_ratio, is_blank, thumb, selected }]
  let toolOptions = {};
  let currentResultUrl = null;
  let timerId = null;

  function initTheme() {
    let saved = null;
    try { saved = window.localStorage.getItem(THEME_KEY); } catch { saved = null; }
    if (saved === "dark" || saved === "light") {
      htmlEl.setAttribute("data-theme", saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      htmlEl.setAttribute("data-theme", "dark");
    }
  }

  let activeWaveTimer = 0;
  let activeWaveOverlay = null;
  let activeWaveBeam = null;

  function clearActiveWave() {
    if (activeWaveTimer) {
      window.clearTimeout(activeWaveTimer);
      activeWaveTimer = 0;
    }
    if (activeWaveOverlay) {
      activeWaveOverlay.remove();
      activeWaveOverlay = null;
    }
    if (activeWaveBeam) {
      activeWaveBeam.remove();
      activeWaveBeam = null;
    }
  }

  function runSquareWave({ originEl, tileColor, edgeColor = "", isSuite = false, onSwap, spread = 240, dur = 180 }) {
    clearActiveWave();
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      if (onSwap) onSwap();
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = originEl ? originEl.getBoundingClientRect() : { left: vw - 36, top: 24, width: 36, height: 36 };
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;

    // Keep tile count crisp & lightweight (60–120 tiles max) for instant 60fps on every device
    const cols = Math.max(8, Math.min(14, Math.round(vw / 110)));
    const rows = Math.max(5, Math.min(9, Math.round(vh / 100)));
    const maxDist = Math.hypot(Math.max(ox, vw - ox), Math.max(oy, vh - oy)) || 1;

    const overlay = document.createElement("div");
    overlay.className = `theme-sq-overlay${isSuite ? " is-suite-wave" : ""}`;
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    overlay.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    if (edgeColor) overlay.style.setProperty("--sq-edge", edgeColor);

    const frag = document.createDocumentFragment();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * (vw / cols);
        const cy = (r + 0.5) * (vh / rows);
        const dist = Math.hypot(cx - ox, cy - oy);
        const jitter = ((r * 73 + c * 137) % 28) - 14;
        const delay = Math.max(0, Math.round((dist / maxDist) * spread + jitter));

        const sq = document.createElement("span");
        sq.className = "theme-sq-tile";
        sq.style.backgroundColor = tileColor;
        sq.style.setProperty("--sq-delay", `${delay}ms`);
        frag.appendChild(sq);
      }
    }
    overlay.appendChild(frag);
    document.body.appendChild(overlay);
    activeWaveOverlay = overlay;

    if (isSuite) {
      const nav = document.querySelector(".navbar");
      if (nav) {
        const beam = document.createElement("span");
        beam.className = "suite-wave-bar";
        beam.setAttribute("aria-hidden", "true");
        beam.style.backgroundColor = edgeColor || tileColor;
        nav.appendChild(beam);
        activeWaveBeam = beam;
      }
    }

    // Swap theme/suite immediately underneath the dissolving squares
    if (onSwap) onSwap();

    // Commit initial frame then shrink squares away in one single pass
    void overlay.offsetWidth;
    window.requestAnimationFrame(() => {
      if (activeWaveOverlay !== overlay) return;
      overlay.classList.add("is-clearing");
      if (activeWaveBeam) activeWaveBeam.classList.add("is-firing");
    });

    activeWaveTimer = window.setTimeout(clearActiveWave, spread + dur + 100);
  }

  function applyThemeNow(next) {
    htmlEl.setAttribute("data-theme", next);
    if (themeToggle) themeToggle.setAttribute("aria-pressed", String(next === "dark"));
    try { window.localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
  }

  function toggleTheme(e) {
    if (e && e.detail > 0 && themeToggle) themeToggle.blur();
    const prev = htmlEl.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = prev === "dark" ? "light" : "dark";
    const curSuite = htmlEl.getAttribute("data-suite") || "pdf";
    const oldBg = prev === "dark" ? "#171513" : "#f4efe6";
    const edgeColor = curSuite === "image"
      ? (next === "dark" ? "rgba(76, 141, 255, 0.45)" : "rgba(30, 96, 213, 0.35)")
      : curSuite === "excel"
        ? (next === "dark" ? "rgba(47, 179, 108, 0.45)" : "rgba(22, 124, 70, 0.35)")
        : curSuite === "office"
          ? (next === "dark" ? "rgba(139, 117, 255, 0.45)" : "rgba(91, 63, 217, 0.35)")
          : curSuite === "text"
            ? (next === "dark" ? "rgba(245, 158, 11, 0.45)" : "rgba(180, 83, 9, 0.35)")
            : (next === "dark" ? "rgba(229, 73, 58, 0.45)" : "rgba(217, 56, 41, 0.35)");
    runSquareWave({
      originEl: themeToggle,
      tileColor: oldBg,
      edgeColor,
      isSuite: false,
      onSwap: () => applyThemeNow(next),
      spread: 240,
      dur: 180,
    });
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function getExt(name) {
    const idx = name.lastIndexOf(".");
    return idx >= 0 ? name.slice(idx).toLowerCase() : "";
  }

  function clearSelectedFiles() {
    selectedFiles.forEach((entry) => { if (entry.thumbUrl) URL.revokeObjectURL(entry.thumbUrl); });
    selectedFiles = [];
    organizePages = [];
    formFields = [];
    blankPagesInfo = [];
    fileInput.value = "";
  }

  function revokeResultUrl() {
    if (currentResultUrl) { URL.revokeObjectURL(currentResultUrl); currentResultUrl = null; }
    donePreviewWrap.hidden = true;
    donePreviewFrame.removeAttribute("src");
    doneTextWrap.hidden = true;
    doneTextPre.textContent = "";
    doneReport.hidden = true;
    doneReport.textContent = "";
  }

  function showStage(name) {
    stageSelect.hidden = name !== "select";
    stageWorkspace.hidden = name !== "workspace";
    stageProcessing.hidden = name !== "processing";
    stageDone.hidden = name !== "done";
    if (stageStarRemover) stageStarRemover.hidden = name !== "star-remover";
    if (stageImageTool) stageImageTool.hidden = name !== "image-tool";
    if (stageExcelTool) stageExcelTool.hidden = name !== "excel-tool";
    if (stageDocuFlowTool) stageDocuFlowTool.hidden = name !== "docuflow-tool";
    if (stageTextTool) stageTextTool.hidden = name !== "text-tool";
    if (name === "processing" && activeTool) {
      mountSlot(processingRigSlot, TOOL_RIGS[activeTool.id] || { type: "press" }, "rig-lg", "rig-active");
    } else if (name === "done") {
      mountSlot(doneRigSlot, { type: "stamp", label: "✓" }, "rig-done", "rig-once");
    }
  }

  function showToast(type, message, title) {
    if (!message) return;
    const stack = document.getElementById("toast-stack");
    if (!stack) return;
    const kind = type === "error" ? "error" : type === "success" ? "success" : "info";
    const card = document.createElement("div");
    card.className = `dp-toast is-${kind}`;
    card.setAttribute("role", kind === "error" ? "alert" : "status");

    const icon = document.createElement("span");
    icon.className = "dp-toast-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = kind === "success" ? "✓" : kind === "error" ? "!" : "i";

    const body = document.createElement("div");
    body.className = "dp-toast-body";
    const heading = document.createElement("p");
    heading.className = "dp-toast-title";
    heading.textContent = title || (kind === "success" ? "Success" : kind === "error" ? "Failed" : "Notice");
    const msg = document.createElement("p");
    msg.className = "dp-toast-msg";
    msg.textContent = String(message);
    body.appendChild(heading);
    body.appendChild(msg);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "dp-toast-close";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    closeBtn.textContent = "×";

    let timer = 0;
    const dismiss = () => {
      if (timer) { window.clearTimeout(timer); timer = 0; }
      card.classList.add("is-leaving");
      window.setTimeout(() => card.remove(), 190);
    };
    closeBtn.addEventListener("click", dismiss);

    card.appendChild(icon);
    card.appendChild(body);
    card.appendChild(closeBtn);
    stack.appendChild(card);

    // Keep stack tidy (max 4 visible)
    while (stack.children.length > 4) stack.removeChild(stack.firstElementChild);
    timer = window.setTimeout(dismiss, kind === "error" ? 6500 : 4200);
  }

  window.DocPressToast = {
    success: (msg, title) => showToast("success", msg, title),
    error: (msg, title) => showToast("error", msg, title),
    info: (msg, title) => showToast("info", msg, title),
  };

  function showError(el, msg) {
    el.textContent = msg;
    el.hidden = !msg;
    if (msg) showToast("error", msg, "Failed");
  }

  function updateNavSuiteCounts() {
    const pdfCount = String(TOOLS.filter((t) => getSuiteForCategory(t.category) === "PDF").length);
    const imgCount = String(TOOLS.filter((t) => getSuiteForCategory(t.category) === "Image").length);
    const xlCount = String(TOOLS.filter((t) => getSuiteForCategory(t.category) === "Excel").length);
    const offCount = String(TOOLS.filter((t) => getSuiteForCategory(t.category) === "Office").length);
    const txtCount = String(TOOLS.filter((t) => getSuiteForCategory(t.category) === "Text").length);
    const pairs = [
      [["nav-count-pdf", "mnav-count-pdf"], pdfCount],
      [["nav-count-image", "mnav-count-image"], imgCount],
      [["nav-count-excel", "mnav-count-excel"], xlCount],
      [["nav-count-office", "mnav-count-office"], offCount],
      [["nav-count-text", "mnav-count-text"], txtCount],
    ];
    pairs.forEach(([ids, val]) => ids.forEach((id) => {
      const node = document.getElementById(id);
      if (node) node.textContent = val;
    }));
  }

  function renderCategories() {
    updateNavSuiteCounts();
    categoryTabs.textContent = "";

    const suiteCats = getSuiteCategories(activeSuite);
    const showSubTabs = activeSuite !== "All" && suiteCats.length > 1;
    const showToggleAll = activeCategory === "All" && !searchQuery.trim() && suiteCats.length > 1;

    if (!showSubTabs && !showToggleAll) {
      categoryTabs.hidden = true;
      return;
    }
    categoryTabs.hidden = false;

    if (showSubTabs) {
      const tabs = ["All", ...suiteCats];
      tabs.forEach((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.role = "tab";
        btn.setAttribute("aria-selected", String(cat === activeCategory));
        btn.className = `cat-tab${cat === activeCategory ? " active" : ""}`;
        btn.textContent = cat === "All" ? `All ${SUITE_MAP[activeSuite].label}` : cat;
        btn.addEventListener("click", () => {
          activeCategory = cat;
          if (cat !== "All") collapsedCategories.delete(cat);
          renderCategories();
          renderToolSections();
        });
        categoryTabs.appendChild(btn);
      });
    }

    if (showToggleAll) {
      const allCollapsed = suiteCats.every((c) => collapsedCategories.has(c));
      const allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "cat-tab cat-tab-toggle-all";
      allBtn.textContent = allCollapsed ? "Expand all" : "Collapse all";
      allBtn.addEventListener("click", () => {
        if (allCollapsed) suiteCats.forEach((c) => collapsedCategories.delete(c));
        else suiteCats.forEach((c) => collapsedCategories.add(c));
        renderCategories();
        renderToolSections();
      });
      categoryTabs.appendChild(allBtn);
    }
  }

  function buildToolCard(tool) {
    const card = document.createElement("a");
    card.href = `#/${tool.id}`;
    card.className = "tool-card";

    const head = document.createElement("div");
    head.className = "tool-card-head";
    const iconBox = document.createElement("div");
    iconBox.className = `tool-icon tool-rig-box ${tool.color}`;
    iconBox.appendChild(buildRig(TOOL_RIGS[tool.id] || { type: "press" }, "rig-sm", "rig-idle"));
    head.appendChild(iconBox);

    const rightSlot = document.createElement("div");
    if (tool.badge) {
      const b = document.createElement("span");
      b.className = `mini-badge${tool.intelBadge ? " mini-badge-intel" : ""}`;
      b.textContent = tool.badge;
      rightSlot.appendChild(b);
    } else {
      const arr = document.createElement("span");
      arr.className = "card-arrow";
      arr.setAttribute("aria-hidden", "true");
      arr.textContent = "→";
      rightSlot.appendChild(arr);
    }
    head.appendChild(rightSlot);

    const title = document.createElement("h2");
    title.textContent = tool.title;
    const desc = document.createElement("p");
    desc.textContent = tool.desc;

    card.appendChild(head);
    card.appendChild(title);
    card.appendChild(desc);
    return card;
  }

  function renderToolSections() {
    toolSections.textContent = "";
    const q = searchQuery.trim().toLowerCase();
    const suiteCats = getSuiteCategories(activeSuite);
    const cats = activeCategory === "All" ? suiteCats : [activeCategory];
    let totalShown = 0;
    let lastSuite = null;

    cats.forEach((cat) => {
      const groupTools = TOOLS.filter((t) => {
        if (t.category !== cat) return false;
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          getSuiteForCategory(t.category).toLowerCase().includes(q) ||
          t.accept.some((ext) => ext.includes(q))
        );
      });
      if (groupTools.length === 0) return;
      totalShown += groupTools.length;

      // Show crisp suite divider banner ("PDF" / "IMAGE" / "EXCEL") when viewing All Tools
      const catSuite = getSuiteForCategory(cat);
      if (activeSuite === "All" && activeCategory === "All" && !q && catSuite !== lastSuite) {
        const suiteCount = TOOLS.filter((t) => getSuiteForCategory(t.category) === catSuite).length;
        const banner = el("div", "suite-banner");
        const bannerLeft = el("div", "suite-banner-left");
        const kickerMod = catSuite === "Image" ? " suite-banner-kicker--image"
          : catSuite === "Excel" ? " suite-banner-kicker--excel"
            : catSuite === "Office" ? " suite-banner-kicker--office"
              : catSuite === "Text" ? " suite-banner-kicker--text" : "";
        const kickerTxt = catSuite === "Image" ? "IMAGE SUITE"
          : catSuite === "Excel" ? "EXCEL STUDIO"
            : catSuite === "Office" ? "OFFICE STUDIO"
              : catSuite === "Text" ? "TEXT & DEV STUDIO" : "PDF SUITE";
        bannerLeft.appendChild(el("span", `suite-banner-kicker${kickerMod}`, kickerTxt));
        bannerLeft.appendChild(el("span", "suite-banner-count", `${suiteCount} ${suiteCount === 1 ? "tool" : "tools"}`));
        banner.appendChild(bannerLeft);
        banner.appendChild(el("span", "suite-banner-rule"));
        toolSections.appendChild(banner);
        lastSuite = catSuite;
      }

      const section = document.createElement("section");
      const isCollapsed = !q && collapsedCategories.has(cat);
      section.className = `tool-section${isCollapsed ? " is-collapsed" : ""}`;
      section.dataset.suite = catSuite.toLowerCase();

      const headerBtn = document.createElement("button");
      headerBtn.type = "button";
      headerBtn.className = "section-header-row section-toggle-btn";
      headerBtn.setAttribute("aria-expanded", String(!isCollapsed));

      const left = document.createElement("span");
      left.className = "section-header-left";
      const heading = document.createElement("h2");
      heading.className = `section-heading${cat === "PDF Intelligence" ? " section-heading-intel" : ""}`;
      heading.textContent = cat;
      const count = document.createElement("span");
      count.className = "section-count";
      count.textContent = String(groupTools.length);
      left.appendChild(heading);
      left.appendChild(count);

      const right = document.createElement("span");
      right.className = "section-header-right";
      const toggleIcon = el("span", "section-toggle-icon");
      toggleIcon.setAttribute("aria-hidden", "true");
      right.appendChild(toggleIcon);

      headerBtn.appendChild(left);
      headerBtn.appendChild(right);

      const body = el("div", "section-body");
      const inner = el("div", "section-body-inner");
      const grid = document.createElement("div");
      grid.className = "tool-grid";
      groupTools.forEach((t) => grid.appendChild(buildToolCard(t)));
      inner.appendChild(grid);
      body.appendChild(inner);

      headerBtn.addEventListener("click", () => {
        const willCollapse = !section.classList.contains("is-collapsed");
        section.classList.toggle("is-collapsed", willCollapse);
        headerBtn.setAttribute("aria-expanded", String(!willCollapse));
        if (willCollapse) collapsedCategories.add(cat);
        else collapsedCategories.delete(cat);
        renderCategories();
      });

      section.appendChild(headerBtn);
      section.appendChild(body);
      toolSections.appendChild(section);
    });

    if (totalShown === 0) {
      searchEmptyTerm.textContent = searchQuery.trim();
      searchEmpty.hidden = false;
    } else {
      searchEmpty.hidden = true;
    }
  }

  function updateNavHighlight(routeId) {
    const resolved = (!routeId || routeId === "home") ? "home"
      : (routeId === "how-it-works" || routeId === "faq" || routeId === "all-tools" || routeId === "pdf" || routeId === "image" || routeId === "excel" || routeId === "office" || routeId === "text")
        ? routeId
        : (activeTool ? getSuiteForCategory(activeTool.category).toLowerCase() : "pdf");
    document.querySelectorAll(".nav-links a, .mobile-nav a").forEach((a) => {
      const target = a.getAttribute("data-nav");
      const active = target === resolved;
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function defaultOptions(toolId) {
    switch (toolId) {
      case "split-pdf": return { mode: "range", page_ranges: "1-2" };
      case "extract-pages": return { page_ranges: "1", separate: false };
      case "remove-pages": return { page_ranges: "" };
      case "scan-to-pdf": return { filter_mode: "enhanced" };
      case "compress-pdf": return { strip_metadata: false };
      case "jpg-to-pdf": return { page_size: "a4", orientation: "auto", margin: "small" };
      case "pdf-to-jpg": return { img_format: "jpg", dpi: 150 };
      case "pdf-to-powerpoint": return { dpi: 150 };
      case "rotate-pdf": return { angle: 90, page_ranges: "" };
      case "page-numbers": return { position: "bottom-center", label_format: "number", font_size: 11 };
      case "watermark": return { text: "CONFIDENTIAL", opacity: 0.25, angle: 45, font_size: 44 };
      case "crop-pdf": return { top_pt: 24, right_pt: 24, bottom_pt: 24, left_pt: 24, page_ranges: "" };
      case "edit-pdf": return { page_number: 1, action: "text", text: "Approved", x_pct: 10, y_pct: 12, width_pct: 32, height_pct: 7, font_size: 16, color_hex: "#e5322d" };
      case "pdf-forms": return { values: {}, flatten: false };
      case "protect-pdf": return { password: "", confirm_password: "" };
      case "unlock-pdf": return { password: "" };
      case "sign-pdf": return { mode: "draw", page_number: 1, position: "bottom-right", signature_data_url: "", signature_text: "", include_date: true };
      case "redact-pdf": return { search_terms: "" };
      case "pdf-to-text": return { page_ranges: "", include_separators: true };
      case "extract-images": return { min_width: 50, min_height: 50 };
      case "edit-metadata": return { title: "", author: "", subject: "", keywords: "", clear_all: false };
      case "flatten-pdf": return { target: "both" };
      case "sanitize-pdf": return { remove_javascript: true, remove_attachments: true, remove_metadata: true, remove_hidden_text: true };
      case "alternate-merge": return { reverse_second: false, chunk_size: 1 };
      case "pages-per-sheet": return { pages_per_sheet: 4, page_size: "a4", margin_pt: 20, show_border: true };
      case "resize-pages": return { page_size: "a4", custom_width_pt: 595, custom_height_pt: 842, mode: "fit" };
      case "header-footer": return { header_left: "", header_center: "", header_right: "", footer_left: "", footer_center: "", footer_right: "", include_date: false, bates_prefix: "", bates_start: 1, bates_digits: 6, font_size: 9, page_ranges: "" };
      case "image-watermark": return { position: "center", scale_pct: 40, opacity: 0.35, layer: "over", page_ranges: "" };
      case "markdown-to-pdf": return { page_size: "a4", margin_mm: 18 };
      case "remove-blank-pages": return { threshold: 0.001 };
      default: return {};
    }
  }

  function setSuiteTheme(suite) {
    if (suite === "image" || suite === "excel" || suite === "office" || suite === "text") {
      htmlEl.setAttribute("data-suite", suite);
    } else {
      htmlEl.removeAttribute("data-suite");
    }
  }

  function applyViewMode(mode, shouldScrollTop = false) {
    activeMode = mode;
    const isPress = mode === "press";
    const isPdf = mode === "pdf";
    const isImage = mode === "image";
    const isExcel = mode === "excel";
    const isOffice = mode === "office";
    const isText = mode === "text";

    setSuiteTheme(isImage ? "image" : isExcel ? "excel" : isOffice ? "office" : isText ? "text" : "pdf");

    if (pressHero) pressHero.hidden = !isPress;
    if (howItWorksSection) howItWorksSection.hidden = !isPress;
    if (faqSection) faqSection.hidden = !isPress;
    if (pdfSuiteHero) pdfSuiteHero.hidden = !isPdf;
    if (imageSuiteHero) imageSuiteHero.hidden = !isImage;
    if (excelSuiteHero) excelSuiteHero.hidden = !isExcel;
    if (officeSuiteHero) officeSuiteHero.hidden = !isOffice;
    if (textSuiteHero) textSuiteHero.hidden = !isText;
    homeView.dataset.mode = mode;

    if (isPdf && pdfHeroRigSlot && !pdfHeroRigSlot.firstChild) {
      mountSlot(pdfHeroRigSlot, { type: "press" }, "rig-lg", "rig-idle");
    }
    if (isImage && imageHeroRigSlot && !imageHeroRigSlot.firstChild) {
      mountSlot(imageHeroRigSlot, { type: "sparkle" }, "rig-lg", "rig-idle");
    }
    if (isExcel && excelHeroRigSlot && !excelHeroRigSlot.firstChild) {
      mountSlot(excelHeroRigSlot, { type: "convert", from: "XLS", to: "MD" }, "rig-lg", "rig-idle");
    }
    if (isOffice && officeHeroRigSlot && !officeHeroRigSlot.firstChild) {
      mountSlot(officeHeroRigSlot, { type: "convert", from: "DOC", to: "PPT" }, "rig-lg", "rig-idle");
    }
    if (isText && textHeroRigSlot && !textHeroRigSlot.firstChild) {
      mountSlot(textHeroRigSlot, { type: "stamp", label: "QR" }, "rig-lg", "rig-idle");
    }

    if (isPdf) {
      activeSuite = "PDF";
      if (toolsEyebrow) toolsEyebrow.textContent = "PDF Workbench";
      if (toolsHeading) toolsHeading.textContent = "All PDF tools";
      if (toolSearch) toolSearch.placeholder = "Find a PDF tool…";
    } else if (isImage) {
      activeSuite = "Image";
      if (toolsEyebrow) toolsEyebrow.textContent = "Image Studio";
      if (toolsHeading) toolsHeading.textContent = "All image tools";
      if (toolSearch) toolSearch.placeholder = "Find an image tool…";
    } else if (isExcel) {
      activeSuite = "Excel";
      if (toolsEyebrow) toolsEyebrow.textContent = "Excel Studio";
      if (toolsHeading) toolsHeading.textContent = "All CSV & Excel tools";
      if (toolSearch) toolSearch.placeholder = "Find an Excel or CSV tool…";
    } else if (isOffice) {
      activeSuite = "Office";
      if (toolsEyebrow) toolsEyebrow.textContent = "Office Studio";
      if (toolsHeading) toolsHeading.textContent = "All Word & PowerPoint tools";
      if (toolSearch) toolSearch.placeholder = "Find a Word or PPTX tool…";
    } else if (isText) {
      activeSuite = "Text";
      if (toolsEyebrow) toolsEyebrow.textContent = "Text & Dev Studio";
      if (toolsHeading) toolsHeading.textContent = "All text & code tools";
      if (toolSearch) toolSearch.placeholder = "Find a text, JSON, QR or barcode tool…";
    } else {
      activeSuite = "All";
      if (toolsEyebrow) toolsEyebrow.textContent = "Tools";
      if (toolsHeading) toolsHeading.textContent = "All tools";
      if (toolSearch) toolSearch.placeholder = "Search 151 tools…";
    }

    activeCategory = "All";
    renderCategories();
    renderToolSections();
    if (shouldScrollTop) window.scrollTo(0, 0);
  }

  function openHome(mode = "press") {
    activeTool = null;
    clearSelectedFiles();
    revokeResultUrl();
    homeView.hidden = false;
    toolView.hidden = true;
    applyViewMode(mode, true);
    updateNavHighlight(["pdf", "image", "excel", "office", "text"].includes(mode) ? mode : "home");
  }

  function openTool(toolId) {
    const tool = TOOL_MAP[toolId];
    if (!tool) { openHome(); return; }
    activeTool = tool;
    clearSelectedFiles();
    revokeResultUrl();
    toolOptions = defaultOptions(tool.id);

    homeView.hidden = true;
    toolView.hidden = false;
    const toolSuite = getSuiteForCategory(tool.category);
    const suiteKey = toolSuite.toLowerCase();
    setSuiteTheme(suiteKey);
    const backLabels = {
      image: "Back to Image Studio",
      excel: "Back to Excel Studio",
      office: "Back to Office Studio",
      text: "Back to Text Studio",
      pdf: "Back to PDF Suite",
    };
    document.querySelectorAll("#tool-view .back-link").forEach((link) => {
      link.href = `#${suiteKey}`;
      link.textContent = backLabels[suiteKey] || "Back to PDF Suite";
    });
    updateNavHighlight(tool.id);

    if (tool.clientOnly && tool.id === "gemini-star-remover") {
      if (srToolIcon) {
        srToolIcon.className = `tool-badge-lg ${tool.color}`;
        srToolIcon.textContent = "";
        srToolIcon.appendChild(iconSvg(ICONS[tool.icon] || ICONS.sparkle, 36));
      }
      if (srToolTitle) srToolTitle.textContent = tool.title;
      if (srToolDesc) srToolDesc.textContent = "Remove the small sparkle star mark from the corner of Gemini & Nano Banana images. Runs 100% in your browser; images never upload.";
      mountSlot(srRigSlot, TOOL_RIGS[tool.id] || { type: "sparkle" }, "rig-md", "rig-idle");
      showStage("star-remover");
      window.scrollTo(0, 0);
      loadStarRemoverScript()
        .then(() => {
          if (window.DocPressStarRemover && starRemoverRoot) {
            window.DocPressStarRemover.mount(starRemoverRoot);
          }
        })
        .catch(() => {
          if (starRemoverRoot) {
            starRemoverRoot.textContent = "Failed to load Gemini Star Remover engine. Please refresh and try again.";
          }
        });
      return;
    }

    if (tool.clientOnly && tool.textTool) {
      if (ttToolIcon) {
        ttToolIcon.className = `tool-badge-lg ${tool.color}`;
        ttToolIcon.textContent = "";
        ttToolIcon.appendChild(iconSvg(ICONS[tool.icon] || ICONS.codebrace, 36));
      }
      if (ttToolEyebrow) ttToolEyebrow.textContent = tool.category.toUpperCase();
      if (ttToolTitle) ttToolTitle.textContent = tool.title;
      if (ttToolDesc) ttToolDesc.textContent = tool.desc;
      mountSlot(ttRigSlot, TOOL_RIGS[tool.id] || { type: "scan" }, "rig-md", "rig-idle");
      showStage("text-tool");
      window.scrollTo(0, 0);
      loadTextToolsScript()
        .then(() => { if (window.DocPressTextTools && textToolRoot) window.DocPressTextTools.mount(tool.id, textToolRoot); })
        .catch(() => { if (textToolRoot) textToolRoot.textContent = "Failed to load text tools engine."; });
      return;
    }

    if (tool.docuflowTool) {
      if (dfToolIcon) {
        dfToolIcon.className = `tool-badge-lg ${tool.color}`;
        dfToolIcon.textContent = "";
        dfToolIcon.appendChild(iconSvg(ICONS[tool.icon] || ICONS.word, 36));
      }
      if (dfToolEyebrow) dfToolEyebrow.textContent = tool.category.toUpperCase();
      if (dfToolTitle) dfToolTitle.textContent = tool.title;
      if (dfToolDesc) dfToolDesc.textContent = tool.desc;
      mountSlot(dfRigSlot, TOOL_RIGS[tool.id] || { type: "press" }, "rig-md", "rig-idle");
      showStage("docuflow-tool");
      window.scrollTo(0, 0);
      loadDocuFlowToolsScript()
        .then(() => { if (window.DocPressDocuFlowTools && docuflowToolRoot) window.DocPressDocuFlowTools.mount(tool.id, docuflowToolRoot); })
        .catch(() => { if (docuflowToolRoot) docuflowToolRoot.textContent = "Failed to load tool engine."; });
      return;
    }

    if (tool.clientOnly && tool.excelTool) {
      if (xlToolIcon) {
        xlToolIcon.className = `tool-badge-lg ${tool.color}`;
        xlToolIcon.textContent = "";
        xlToolIcon.appendChild(iconSvg(ICONS[tool.icon] || ICONS.xlgrid, 36));
      }
      if (xlToolEyebrow) xlToolEyebrow.textContent = tool.category.toUpperCase();
      if (xlToolTitle) xlToolTitle.textContent = tool.title;
      if (xlToolDesc) xlToolDesc.textContent = tool.desc;
      mountSlot(xlRigSlot, TOOL_RIGS[tool.id] || { type: "scan" }, "rig-md", "rig-idle");
      showStage("excel-tool");
      window.scrollTo(0, 0);
      loadExcelToolsScript()
        .then(() => {
          if (window.DocPressExcelTools && excelToolRoot) {
            window.DocPressExcelTools.mount(tool.id, excelToolRoot);
          }
        })
        .catch(() => {
          if (excelToolRoot) {
            excelToolRoot.textContent = "Failed to load Excel tools engine. Please refresh and try again.";
          }
        });
      return;
    }

    if (tool.clientOnly && tool.imageTool) {
      if (itToolIcon) {
        itToolIcon.className = `tool-badge-lg ${tool.color}`;
        itToolIcon.textContent = "";
        itToolIcon.appendChild(iconSvg(ICONS[tool.icon] || ICONS.image, 36));
      }
      if (itToolEyebrow) itToolEyebrow.textContent = tool.category.toUpperCase();
      if (itToolTitle) itToolTitle.textContent = tool.title;
      if (itToolDesc) itToolDesc.textContent = tool.desc;
      mountSlot(itRigSlot, TOOL_RIGS[tool.id] || { type: "press" }, "rig-md", "rig-idle");
      showStage("image-tool");
      window.scrollTo(0, 0);
      loadImageToolsScript()
        .then(() => {
          if (window.DocPressImageTools && imageToolRoot) {
            window.DocPressImageTools.mount(tool.id, imageToolRoot);
          }
        })
        .catch(() => {
          if (imageToolRoot) {
            imageToolRoot.textContent = "Failed to load image tool engine. Please refresh and try again.";
          }
        });
      return;
    }

    fileInput.accept = tool.accept.join(",");
    fileInput.multiple = tool.multiple;
    selectIcon.className = `tool-badge-lg ${tool.color}`;
    selectIcon.textContent = "";
    selectIcon.appendChild(iconSvg(ICONS[tool.icon] || ICONS.word, 36));
    mountSlot(selectRigSlot, TOOL_RIGS[tool.id] || { type: "press" }, "rig-md", "rig-idle");
    selectTitle.textContent = tool.title;
    selectDesc.textContent = tool.desc;
    selectFilesBtn.textContent = tool.selectLabel;
    htmlModeTabs.hidden = !tool.allowHtmlPaste;
    const isMd = tool.pasteKind === "markdown";
    htmlTabUpload.textContent = isMd ? "Upload Markdown file" : "Upload HTML file";
    htmlTabPaste.textContent = isMd ? "Paste Markdown" : "Paste HTML";
    htmlPasteInput.placeholder = isMd
      ? "# Hello PDF\n\nWrite **Markdown**, tables, or `code` here…"
      : "<h1>Hello PDF</h1>\n<p>Paste your HTML here…</p>";
    htmlConvertBtn.textContent = isMd ? "Convert pasted Markdown to PDF" : "Convert pasted HTML to PDF";
    htmlTabUpload.classList.add("active");
    htmlTabPaste.classList.remove("active");
    selectDropzone.hidden = false;
    htmlPasteBox.hidden = true;

    selectFormats.textContent = "";
    tool.accept.forEach((ext) => {
      const p = document.createElement("span");
      p.className = "fmt-pill";
      p.textContent = ext;
      selectFormats.appendChild(p);
    });
    const maxPill = document.createElement("span");
    maxPill.className = "fmt-pill";
    maxPill.textContent = `Max ${maxUploadMb} MB/file`;
    selectFormats.appendChild(maxPill);

    showError(selectError, "");
    showError(workspaceError, "");
    showStage("select");
    window.scrollTo(0, 0);
  }

  async function inspectUploadedPdf(file) {
    const fd = new FormData();
    fd.append("file", file);
    processingTitle.textContent = "Inspecting PDF pages…";
    processingTimer.textContent = "…";
    showStage("processing");
    try {
      const res = await fetch("/api/tools/inspect", { method: "POST", body: fd });
      if (!res.ok) {
        let msg = `Could not inspect PDF (HTTP ${res.status}).`;
        try { const d = await res.json(); if (d && d.detail) msg = d.detail; } catch { /* ignore */ }
        clearSelectedFiles();
        showStage("select");
        showError(selectError, msg);
        return false;
      }
      const data = await res.json();
      organizePages = (data.pages || []).map((p) => ({ page: p.page, rotate: 0, thumb: p.thumb }));
      formFields = data.form_fields || [];
      toolOptions.values = {};
      formFields.forEach((f) => { toolOptions.values[f.name] = f.value; });
      if (activeTool && activeTool.inspectMeta && data.metadata) {
        toolOptions.title = data.metadata.title || "";
        toolOptions.author = data.metadata.author || "";
        toolOptions.subject = data.metadata.subject || "";
        toolOptions.keywords = data.metadata.keywords || "";
      }
      return true;
    } catch {
      clearSelectedFiles();
      showStage("select");
      showError(selectError, "Could not inspect PDF on server.");
      return false;
    }
  }

  async function handleIncomingFiles(fileList) {
    if (!activeTool || !fileList || fileList.length === 0) return;
    const errorTarget = stageWorkspace.hidden ? selectError : workspaceError;
    showError(errorTarget, "");

    const incoming = Array.from(fileList);
    if (!activeTool.multiple) clearSelectedFiles();

    const errors = [];
    for (const file of incoming) {
      if (selectedFiles.length >= activeTool.maxFiles) {
        errors.push(`Maximum ${activeTool.maxFiles} files allowed.`);
        break;
      }
      const ext = getExt(file.name);
      if (!activeTool.accept.includes(ext)) {
        errors.push(`"${file.name}" is not supported here. Allowed: ${activeTool.accept.join(", ")}.`);
        continue;
      }
      if (file.size === 0) { errors.push(`"${file.name}" is empty.`); continue; }
      if (file.size > maxUploadMb * 1024 * 1024) { errors.push(`"${file.name}" exceeds ${maxUploadMb} MB.`); continue; }
      const isImg = [".jpg", ".jpeg", ".png", ".webp"].includes(ext);
      const thumbUrl = isImg ? URL.createObjectURL(file) : null;
      selectedFiles.push({ file, thumbUrl });
    }
    fileInput.value = "";
    if (errors.length > 0) showError(selectedFiles.length > 0 ? workspaceError : selectError, errors[0]);
    if (selectedFiles.length === 0) return;

    if (activeTool.inspectPages || activeTool.inspectForms || activeTool.inspectMeta) {
      const ok = await inspectUploadedPdf(selectedFiles[0].file);
      if (!ok) return;
    }
    if (activeTool.detectBlanks) {
      const ok = await detectBlanksForPdf(selectedFiles[0].file);
      if (!ok) return;
    }
    renderWorkspace();
    showStage("workspace");
  }

  async function detectBlanksForPdf(file) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("threshold", String(toolOptions.threshold ?? 0.001));
    processingTitle.textContent = "Scanning pages for blanks…";
    processingTimer.textContent = "…";
    showStage("processing");
    try {
      const res = await fetch("/api/tools/detect-blank", { method: "POST", body: fd });
      if (!res.ok) {
        let msg = `Could not scan PDF (HTTP ${res.status}).`;
        try { const d = await res.json(); if (d && d.detail) msg = d.detail; } catch { /* ignore */ }
        clearSelectedFiles();
        showStage("select");
        showError(selectError, msg);
        return false;
      }
      const data = await res.json();
      blankPagesInfo = (data.pages || []).map((p) => ({
        page: p.page,
        non_white_ratio: p.non_white_ratio,
        is_blank: p.is_blank,
        thumb: p.thumb,
        selected: Boolean(p.is_blank),
      }));
      return true;
    } catch {
      clearSelectedFiles();
      showStage("select");
      showError(selectError, "Could not scan PDF on server.");
      return false;
    }
  }

  function buildSheetMockup(extLabel, small = false) {
    const sheet = el("div", `sheet-mockup${small ? " sheet-mockup-sm" : ""}`);
    sheet.appendChild(el("span", "sheet-mockup-badge", extLabel));
    sheet.appendChild(addLines(el("div", "sheet-mockup-lines"), small ? 3 : 5));
    return sheet;
  }

  function renderFileGrid() {
    fileGrid.textContent = "";
    fileGrid.classList.remove("is-single");
    if (workspaceBenchLabel) workspaceBenchLabel.textContent = activeTool.category;

    // Special thumbnail confirmation grid for Remove Blank Pages
    if (activeTool.detectBlanks) {
      const flaggedCount = blankPagesInfo.filter((p) => p.selected).length;
      fileCountBadge.textContent = `${flaggedCount} selected to remove`;
      addMoreBtn.hidden = true;
      if (workspaceDropHint) {
        workspaceDropHint.hidden = false;
        workspaceDropHint.textContent = "Pages flagged BLANK are pre-selected. Uncheck any page you want to keep.";
      }
      blankPagesInfo.forEach((p) => {
        const card = el("div", `file-card${p.selected ? " is-blank-flagged" : ""}`);
        const top = el("div", "file-card-top");
        top.appendChild(el("span", "file-order", `P.${p.page}`));
        if (p.is_blank) top.appendChild(el("span", "blank-pill", "BLANK"));
        card.appendChild(top);

        const prev = el("div", "file-preview");
        if (p.thumb) {
          const img = document.createElement("img");
          img.src = p.thumb;
          img.alt = `Page ${p.page}`;
          prev.appendChild(img);
        } else {
          prev.appendChild(buildSheetMockup(`P.${p.page}`, true));
        }
        card.appendChild(prev);

        const pct = (p.non_white_ratio * 100).toFixed(2);
        const lbl = el("label", "opt-check blank-check");
        const chk = document.createElement("input");
        chk.type = "checkbox";
        chk.checked = p.selected;
        chk.addEventListener("change", () => {
          p.selected = chk.checked;
          renderFileGrid();
          renderOptions();
        });
        lbl.appendChild(chk);
        lbl.appendChild(document.createTextNode(`Remove (${pct}% ink)`));
        card.appendChild(lbl);
        fileGrid.appendChild(card);
      });
      return;
    }

    // Special thumbnail grid for Organize PDF
    if (activeTool.inspectPages) {
      fileCountBadge.textContent = `${organizePages.length} page${organizePages.length === 1 ? "" : "s"}`;
      addMoreBtn.hidden = true;
      if (workspaceDropHint) workspaceDropHint.hidden = true;
      organizePages.forEach((p, idx) => {
        const card = document.createElement("div");
        card.className = "file-card";
        const top = el("div", "file-card-top");
        top.appendChild(el("span", "file-order", String(idx + 1).padStart(2, "0")));

        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "file-remove";
        rm.textContent = "×";
        rm.disabled = organizePages.length <= 1;
        rm.addEventListener("click", () => {
          organizePages.splice(idx, 1);
          renderFileGrid();
        });
        top.appendChild(rm);
        card.appendChild(top);

        const prev = document.createElement("div");
        prev.className = "file-preview";
        if (p.thumb) {
          const img = document.createElement("img");
          img.src = p.thumb;
          img.alt = `Page ${p.page}`;
          img.className = `page-thumb-img${p.rotate ? ` rot-${p.rotate}` : ""}`;
          prev.appendChild(img);
        } else {
          prev.appendChild(buildSheetMockup(`P.${p.page}`, true));
        }
        card.appendChild(prev);

        const nm = document.createElement("div");
        nm.className = "file-card-name";
        nm.textContent = `Original page ${p.page}${p.rotate ? ` · ${p.rotate}°` : ""}`;
        card.appendChild(nm);

        const ctrls = document.createElement("div");
        ctrls.className = "file-reorder";
        const lBtn = document.createElement("button");
        lBtn.type = "button"; lBtn.className = "reorder-btn"; lBtn.textContent = "←";
        lBtn.disabled = idx === 0;
        lBtn.addEventListener("click", () => {
          [organizePages[idx - 1], organizePages[idx]] = [organizePages[idx], organizePages[idx - 1]];
          renderFileGrid();
        });
        const rotBtn = document.createElement("button");
        rotBtn.type = "button"; rotBtn.className = "reorder-btn"; rotBtn.textContent = "↻ 90°";
        rotBtn.addEventListener("click", () => {
          p.rotate = (p.rotate + 90) % 360;
          renderFileGrid();
        });
        const rBtn = document.createElement("button");
        rBtn.type = "button"; rBtn.className = "reorder-btn"; rBtn.textContent = "→";
        rBtn.disabled = idx === organizePages.length - 1;
        rBtn.addEventListener("click", () => {
          [organizePages[idx + 1], organizePages[idx]] = [organizePages[idx], organizePages[idx + 1]];
          renderFileGrid();
        });
        ctrls.appendChild(lBtn); ctrls.appendChild(rotBtn); ctrls.appendChild(rBtn);
        card.appendChild(ctrls);
        fileGrid.appendChild(card);
      });
      return;
    }

    const count = selectedFiles.length;
    fileCountBadge.textContent = `${count} file${count === 1 ? "" : "s"}`;
    addMoreBtn.hidden = !activeTool.multiple || count >= activeTool.maxFiles;
    if (workspaceDropHint) {
      workspaceDropHint.hidden = false;
      workspaceDropHint.textContent = activeTool.multiple
        ? "Drop more files anywhere on the bench to add them to the queue."
        : "Drop another file anywhere on the bench to replace it.";
    }

    // Hero centered proof-sheet layout for single-file tools
    if (!activeTool.multiple && count === 1) {
      const entry = selectedFiles[0];
      const extLabel = (getExt(entry.file.name).slice(1) || "FILE").toUpperCase();
      fileGrid.classList.add("is-single");

      const tray = el("div", "proof-tray");
      ["pc-tl", "pc-tr", "pc-bl", "pc-br"].forEach((c) => {
        const mark = el("div", `proof-corner ${c}`);
        mark.setAttribute("aria-hidden", "true");
        tray.appendChild(mark);
      });

      const card = el("div", "proof-card");
      const prev = el("div", "proof-preview");
      if (entry.thumbUrl) {
        const img = document.createElement("img");
        img.src = entry.thumbUrl;
        img.alt = entry.file.name;
        prev.appendChild(img);
      } else {
        prev.appendChild(buildSheetMockup(extLabel, false));
      }
      card.appendChild(prev);

      const info = el("div", "proof-info");
      info.appendChild(el("span", "proof-kicker", "Queued Document"));
      const nameEl = el("h3", "proof-name", entry.file.name);
      nameEl.title = entry.file.name;
      info.appendChild(nameEl);

      const dl = el("dl", "proof-specs");
      [
        ["Format", extLabel, false],
        ["Size", formatBytes(entry.file.size), false],
        ["Status", "Ready", true],
      ].forEach(([k, v, ready]) => {
        const wrap = document.createElement("div");
        wrap.appendChild(el("dt", "", k));
        wrap.appendChild(el("dd", ready ? "is-ready" : "", v));
        dl.appendChild(wrap);
      });
      info.appendChild(dl);

      const actions = el("div", "proof-actions");
      const replaceBtn = el("button", "btn-outline-sm", "Replace file");
      replaceBtn.type = "button";
      replaceBtn.addEventListener("click", () => fileInput.click());
      const rmBtn = el("button", "btn-ghost-sm", "Remove");
      rmBtn.type = "button";
      rmBtn.addEventListener("click", () => {
        if (entry.thumbUrl) URL.revokeObjectURL(entry.thumbUrl);
        selectedFiles.splice(0, 1);
        showStage("select");
      });
      actions.appendChild(replaceBtn);
      actions.appendChild(rmBtn);
      info.appendChild(actions);

      card.appendChild(info);
      tray.appendChild(card);
      fileGrid.appendChild(tray);
      return;
    }

    selectedFiles.forEach((entry, idx) => {
      const card = document.createElement("div");
      card.className = "file-card";
      const top = el("div", "file-card-top");
      if (activeTool.multiple) {
        top.appendChild(el("span", "file-order", String(idx + 1).padStart(2, "0")));
      }
      const rm = document.createElement("button");
      rm.type = "button"; rm.className = "file-remove"; rm.textContent = "×";
      rm.setAttribute("aria-label", `Remove ${entry.file.name}`);
      rm.addEventListener("click", () => {
        if (entry.thumbUrl) URL.revokeObjectURL(entry.thumbUrl);
        selectedFiles.splice(idx, 1);
        if (selectedFiles.length === 0) showStage("select");
        else renderWorkspace();
      });
      top.appendChild(rm);
      card.appendChild(top);

      const prev = document.createElement("div");
      prev.className = "file-preview";
      if (entry.thumbUrl) {
        const img = document.createElement("img");
        img.src = entry.thumbUrl; img.alt = entry.file.name;
        prev.appendChild(img);
      } else {
        const extLabel = (getExt(entry.file.name).slice(1) || "FILE").toUpperCase();
        prev.appendChild(buildSheetMockup(extLabel, true));
      }
      card.appendChild(prev);

      const nm = document.createElement("div");
      nm.className = "file-card-name"; nm.textContent = entry.file.name; nm.title = entry.file.name;
      card.appendChild(nm);

      const sz = document.createElement("div");
      sz.className = "file-card-size"; sz.textContent = formatBytes(entry.file.size);
      card.appendChild(sz);

      if (activeTool.multiple && count > 1) {
        const ctrls = document.createElement("div");
        ctrls.className = "file-reorder";
        const l = document.createElement("button");
        l.type = "button"; l.className = "reorder-btn"; l.textContent = "← Move";
        l.disabled = idx === 0;
        l.addEventListener("click", () => {
          [selectedFiles[idx - 1], selectedFiles[idx]] = [selectedFiles[idx], selectedFiles[idx - 1]];
          renderFileGrid();
        });
        const r = document.createElement("button");
        r.type = "button"; r.className = "reorder-btn"; r.textContent = "Move →";
        r.disabled = idx === count - 1;
        r.addEventListener("click", () => {
          [selectedFiles[idx + 1], selectedFiles[idx]] = [selectedFiles[idx], selectedFiles[idx + 1]];
          renderFileGrid();
        });
        ctrls.appendChild(l); ctrls.appendChild(r);
        card.appendChild(ctrls);
      }
      fileGrid.appendChild(card);
    });

    if (activeTool.multiple && count < activeTool.maxFiles) {
      const addCard = document.createElement("button");
      addCard.type = "button";
      addCard.className = "add-tile";
      const plus = document.createElement("span");
      plus.textContent = "+ Add more files";
      addCard.appendChild(plus);
      addCard.addEventListener("click", () => fileInput.click());
      fileGrid.appendChild(addCard);
    }
  }

  function makeGroup(labelText, controlEl, hintText) {
    const g = document.createElement("div");
    g.className = "opt-group";
    if (labelText) {
      const l = document.createElement("label");
      l.className = "opt-label"; l.textContent = labelText;
      g.appendChild(l);
    }
    g.appendChild(controlEl);
    if (hintText) {
      const h = document.createElement("p");
      h.className = "opt-hint"; h.textContent = hintText;
      g.appendChild(h);
    }
    return g;
  }

  function makeSeg(items, val, onChange, twoCol = false) {
    const wrap = document.createElement("div");
    wrap.className = `opt-segment${twoCol ? " opt-segment-2" : ""}`;
    items.forEach(([v, txt]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `seg-btn${v === val ? " active" : ""}`;
      b.textContent = txt;
      b.addEventListener("click", () => { onChange(v); renderOptions(); });
      wrap.appendChild(b);
    });
    return wrap;
  }

  function makeTextInput(value, placeholder, onInput, type = "text") {
    const inp = document.createElement("input");
    inp.type = type; inp.className = "opt-input"; inp.placeholder = placeholder; inp.value = value ?? "";
    inp.addEventListener("input", () => onInput(inp.value));
    return inp;
  }

  function makePageRangeGroup(labelText, isOptional = true) {
    const placeholder = isOptional ? "Leave blank for all (e.g. 2 or 1, 3-5)" : "e.g. 2 or 1, 3-5";
    const group = makeGroup(labelText, makeTextInput(toolOptions.page_ranges, placeholder, (v) => { toolOptions.page_ranges = v; }));
    const guide = el("div", "page-range-guide");
    const rows = [
      ["Single page:", "2"],
      ["Multiple pages:", "1, 3, 5"],
      ["Page range:", "2-5"],
      ["Mixed:", "1, 3-5, 8"],
    ];
    if (isOptional) rows.push(["All pages:", "Leave blank"]);
    rows.forEach(([lbl, ex]) => {
      const row = document.createElement("div");
      const strong = el("strong", "", `${lbl} `);
      row.appendChild(strong);
      if (ex === "Leave blank") row.appendChild(document.createTextNode(ex));
      else row.appendChild(el("code", "", ex));
      guide.appendChild(row);
    });
    group.appendChild(guide);
    return group;
  }

  function makeNote(text) {
    const n = document.createElement("div");
    n.className = "info-note"; n.textContent = text;
    return n;
  }

  function buildSignaturePad() {
    const wrap = document.createElement("div");
    const box = document.createElement("div");
    box.className = "sig-pad-wrap";
    const canvas = document.createElement("canvas");
    canvas.className = "sig-canvas";
    canvas.width = 290; canvas.height = 120;
    const ctx = canvas.getContext("2d");
    ctx.strokeStyle = "#142a6b";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    let drawing = false;
    function pos(ev) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (ev.clientX - rect.left) * (canvas.width / rect.width),
        y: (ev.clientY - rect.top) * (canvas.height / rect.height),
      };
    }
    canvas.addEventListener("pointerdown", (e) => {
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drawing) return;
      const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke();
    });
    canvas.addEventListener("pointerup", () => {
      drawing = false;
      toolOptions.signature_data_url = canvas.toDataURL("image/png");
    });

    box.appendChild(canvas);
    wrap.appendChild(box);

    const clr = document.createElement("button");
    clr.type = "button"; clr.className = "btn btn-outline-sm";
    clr.textContent = "Clear signature";
    clr.addEventListener("click", () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      toolOptions.signature_data_url = "";
    });
    wrap.appendChild(clr);
    return wrap;
  }

  function renderOptions() {
    optionsContainer.textContent = "";
    const id = activeTool.id;
    sidebarTitle.textContent = activeTool.title;
    if (sidebarBenchTag) sidebarBenchTag.textContent = activeTool.category;
    if (sidebarToolBadge) {
      sidebarToolBadge.textContent = "";
      sidebarToolBadge.appendChild(iconSvg(ICONS[activeTool.icon] || ICONS.word, 28));
    }
    if (sidebarRigSlot && sidebarRigSlot.dataset.tool !== activeTool.id) {
      sidebarRigSlot.dataset.tool = activeTool.id;
      mountSlot(sidebarRigSlot, TOOL_RIGS[activeTool.id] || { type: "press" }, "rig-md", "rig-idle");
    }
    processBtnLabel.textContent = activeTool.actionLabel;
    const needMore = selectedFiles.length < activeTool.minFiles;
    processBtn.disabled = needMore;
    if (sidebarStatusLine) {
      const missing = activeTool.minFiles - selectedFiles.length;
      sidebarStatusLine.textContent = needMore
        ? `Add ${missing} more file${missing === 1 ? "" : "s"} to start`
        : "Ready to run on this bench";
    }

    if (id === "merge-pdf") {
      sidebarSubtitle.textContent = "Combine PDFs in card order.";
      optionsContainer.appendChild(makeNote(selectedFiles.length < 2 ? "Add at least 2 PDFs to merge." : `${selectedFiles.length} PDFs will be merged in order.`));
      return;
    }
    if (id === "word-to-pdf" || id === "excel-to-pdf" || id === "powerpoint-to-pdf" || id === "html-to-pdf") {
      sidebarSubtitle.textContent = "Converted cleanly to PDF.";
      optionsContainer.appendChild(makeNote(selectedFiles.length === 1 ? "Downloads directly as a PDF." : `${selectedFiles.length} files converted and zipped.`));
      return;
    }
    if (id === "organize-pdf") {
      sidebarSubtitle.textContent = "Reorder, rotate, or delete pages.";
      optionsContainer.appendChild(makeNote(`${organizePages.length} page(s) will be saved in the new order.`));
      return;
    }
    if (id === "repair-pdf") {
      sidebarSubtitle.textContent = "Recover xref tables & streams.";
      optionsContainer.appendChild(makeNote("Cleans and rebuilds damaged PDF structures automatically."));
      return;
    }
    if (id === "pdf-to-word") {
      sidebarSubtitle.textContent = "Exports editable .docx document.";
      optionsContainer.appendChild(makeNote("Preserves headings, paragraphs, Hindi/Unicode text & tables."));
      return;
    }
    if (id === "pdf-to-excel") {
      sidebarSubtitle.textContent = "Exports tables to .xlsx workbook.";
      optionsContainer.appendChild(makeNote("Each detected table gets its own worksheet tab."));
      return;
    }
    if (id === "pdf-to-pdfa") {
      sidebarSubtitle.textContent = "Archival ISO PDF/A-2b format.";
      optionsContainer.appendChild(makeNote("Re-exports as archival PDF/A with clean metadata."));
      return;
    }
    if (id === "pdf-to-markdown") {
      sidebarSubtitle.textContent = "Exports clean .md with preview.";
      optionsContainer.appendChild(makeNote("Converts headings, lists, text blocks & tables to Markdown."));
      return;
    }
    if (id === "compare-pdf") {
      sidebarSubtitle.textContent = "Compare 2 PDF documents.";
      optionsContainer.appendChild(makeNote(selectedFiles.length < 2 ? "Add a second PDF file to compare." : "Compares File 1 vs File 2 page-by-page and highlights differences."));
      return;
    }
    if (id === "split-pdf") {
      sidebarSubtitle.textContent = "Extract range or split all pages.";
      optionsContainer.appendChild(makeGroup("Mode", makeSeg([["range", "Extract range"], ["all", "Every page (ZIP)"]], toolOptions.mode, (v) => { toolOptions.mode = v; }, true)));
      if (toolOptions.mode === "range") {
        optionsContainer.appendChild(makePageRangeGroup("Pages to extract", false));
      }
    } else if (id === "extract-pages") {
      sidebarSubtitle.textContent = "Extract chosen pages.";
      optionsContainer.appendChild(makePageRangeGroup("Pages to extract", false));
      const lbl = document.createElement("label"); lbl.className = "opt-check";
      const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = toolOptions.separate;
      chk.addEventListener("change", () => { toolOptions.separate = chk.checked; });
      lbl.appendChild(chk); lbl.appendChild(document.createTextNode("Save each page as a separate PDF (ZIP)"));
      optionsContainer.appendChild(lbl);
    } else if (id === "remove-pages") {
      sidebarSubtitle.textContent = "Delete chosen pages.";
      optionsContainer.appendChild(makePageRangeGroup("Pages to remove", false));
    } else if (id === "scan-to-pdf") {
      sidebarSubtitle.textContent = "Document scan filter.";
      optionsContainer.appendChild(makeGroup("Enhancement", makeSeg([["enhanced", "Enhanced"], ["grayscale", "Grayscale"], ["bw", "B&W crisp"]], toolOptions.filter_mode, (v) => { toolOptions.filter_mode = v; })));
    } else if (id === "compress-pdf") {
      sidebarSubtitle.textContent = "Lossless compression — text & images stay sharp.";
      const lbl = document.createElement("label"); lbl.className = "opt-check";
      const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = toolOptions.strip_metadata;
      chk.addEventListener("change", () => { toolOptions.strip_metadata = chk.checked; });
      lbl.appendChild(chk); lbl.appendChild(document.createTextNode("Remove hidden metadata (author, title, dates)"));
      optionsContainer.appendChild(makeNote("Recompresses internal PDF streams and merges duplicate objects without reducing image or text quality."));
      const metaHint = document.createElement("p");
      metaHint.className = "opt-hint";
      metaHint.textContent = "Turn this on before sharing publicly if you don't want author name, software, or creation dates visible in PDF properties.";
      optionsContainer.appendChild(lbl);
      optionsContainer.appendChild(metaHint);
    } else if (id === "jpg-to-pdf") {
      sidebarSubtitle.textContent = "Output page layout.";
      optionsContainer.appendChild(makeGroup("Page size", makeSeg([["a4", "A4"], ["letter", "Letter"], ["fit", "Fit image"]], toolOptions.page_size, (v) => { toolOptions.page_size = v; })));
      if (toolOptions.page_size !== "fit") {
        optionsContainer.appendChild(makeGroup("Orientation", makeSeg([["auto", "Auto"], ["portrait", "Portrait"], ["landscape", "Landscape"]], toolOptions.orientation, (v) => { toolOptions.orientation = v; })));
      }
      optionsContainer.appendChild(makeGroup("Margins", makeSeg([["none", "None"], ["small", "Small"], ["big", "Big"]], toolOptions.margin, (v) => { toolOptions.margin = v; })));
    } else if (id === "pdf-to-jpg") {
      sidebarSubtitle.textContent = "Image output settings.";
      optionsContainer.appendChild(makeGroup("Format", makeSeg([["jpg", "JPG"], ["png", "PNG"]], toolOptions.img_format, (v) => { toolOptions.img_format = v; }, true)));
      optionsContainer.appendChild(makeGroup("Quality (DPI)", makeSeg([[100, "100"], [150, "150"], [250, "250"]], toolOptions.dpi, (v) => { toolOptions.dpi = v; })));
    } else if (id === "pdf-to-powerpoint") {
      sidebarSubtitle.textContent = "Slide render quality.";
      optionsContainer.appendChild(makeGroup("Resolution (DPI)", makeSeg([[110, "Standard"], [150, "High"], [200, "Ultra"]], toolOptions.dpi, (v) => { toolOptions.dpi = v; })));
    } else if (id === "rotate-pdf") {
      sidebarSubtitle.textContent = "Rotate pages clockwise.";
      optionsContainer.appendChild(makeGroup("Angle", makeSeg([[90, "90° Right"], [180, "180°"], [270, "90° Left"]], toolOptions.angle, (v) => { toolOptions.angle = v; })));
      optionsContainer.appendChild(makePageRangeGroup("Specific pages (optional)", true));
    } else if (id === "page-numbers") {
      sidebarSubtitle.textContent = "Position & style.";
      const sel = document.createElement("select"); sel.className = "opt-select";
      [["bottom-center", "Bottom center"], ["bottom-left", "Bottom left"], ["bottom-right", "Bottom right"], ["top-right", "Top right"]].forEach(([v, t]) => {
        const o = document.createElement("option"); o.value = v; o.textContent = t; o.selected = toolOptions.position === v; sel.appendChild(o);
      });
      sel.addEventListener("change", () => { toolOptions.position = sel.value; });
      optionsContainer.appendChild(makeGroup("Position", sel));
      optionsContainer.appendChild(makeGroup("Format", makeSeg([["number", "1, 2, 3…"], ["page-of", "Page 1 of N"]], toolOptions.label_format, (v) => { toolOptions.label_format = v; }, true)));
    } else if (id === "watermark") {
      sidebarSubtitle.textContent = "Text watermark options.";
      optionsContainer.appendChild(makeGroup("Text", makeTextInput(toolOptions.text, "CONFIDENTIAL", (v) => { toolOptions.text = v; })));
      optionsContainer.appendChild(makeGroup("Angle", makeSeg([[45, "Diagonal"], [0, "Horizontal"], [90, "Vertical"]], toolOptions.angle, (v) => { toolOptions.angle = v; })));
    } else if (id === "crop-pdf") {
      sidebarSubtitle.textContent = "Trim margins in points (72 pt = 1 in).";
      [["top_pt", "Top margin (pt)"], ["right_pt", "Right margin (pt)"], ["bottom_pt", "Bottom margin (pt)"], ["left_pt", "Left margin (pt)"]].forEach(([key, lbl]) => {
        optionsContainer.appendChild(makeGroup(lbl, makeTextInput(String(toolOptions[key]), "0", (v) => { toolOptions[key] = Number(v) || 0; }, "number")));
      });
      optionsContainer.appendChild(makePageRangeGroup("Specific pages (optional)", true));
    } else if (id === "edit-pdf") {
      sidebarSubtitle.textContent = "Stamp text, box or highlight.";
      optionsContainer.appendChild(makeGroup("Action", makeSeg([["text", "Text"], ["highlight", "Highlight"], ["box", "Box"]], toolOptions.action, (v) => { toolOptions.action = v; })));
      optionsContainer.appendChild(makeGroup("Page number", makeTextInput(String(toolOptions.page_number), "1", (v) => { toolOptions.page_number = Number(v) || 1; }, "number")));
      if (toolOptions.action === "text") {
        optionsContainer.appendChild(makeGroup("Text to stamp", makeTextInput(toolOptions.text, "Approved", (v) => { toolOptions.text = v; })));
      }
      optionsContainer.appendChild(makeGroup("X position (%)", makeTextInput(String(toolOptions.x_pct), "10", (v) => { toolOptions.x_pct = Number(v) || 0; }, "number")));
      optionsContainer.appendChild(makeGroup("Y position (%)", makeTextInput(String(toolOptions.y_pct), "12", (v) => { toolOptions.y_pct = Number(v) || 0; }, "number")));
      optionsContainer.appendChild(makeGroup("Color", makeTextInput(toolOptions.color_hex, "#e5322d", (v) => { toolOptions.color_hex = v; }, "color")));
    } else if (id === "pdf-forms") {
      sidebarSubtitle.textContent = "Fill detected AcroForm fields.";
      if (formFields.length === 0) {
        optionsContainer.appendChild(makeNote("No fillable form fields were detected in this PDF."));
      } else {
        formFields.forEach((f) => {
          if (f.type.toLowerCase() === "checkbox") {
            const lbl = document.createElement("label"); lbl.className = "opt-check";
            const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = Boolean(toolOptions.values[f.name] && toolOptions.values[f.name] !== "Off");
            chk.addEventListener("change", () => { toolOptions.values[f.name] = chk.checked; });
            lbl.appendChild(chk); lbl.appendChild(document.createTextNode(`${f.name} (p.${f.page})`));
            optionsContainer.appendChild(lbl);
          } else {
            optionsContainer.appendChild(makeGroup(`${f.name} (p.${f.page})`, makeTextInput(toolOptions.values[f.name], "", (v) => { toolOptions.values[f.name] = v; })));
          }
        });
        const lbl = document.createElement("label"); lbl.className = "opt-check";
        const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = toolOptions.flatten;
        chk.addEventListener("change", () => { toolOptions.flatten = chk.checked; });
        lbl.appendChild(chk); lbl.appendChild(document.createTextNode("Flatten form fields (make non-editable)"));
        optionsContainer.appendChild(lbl);
      }
    } else if (id === "protect-pdf") {
      sidebarSubtitle.textContent = "Password-protected encryption.";
      optionsContainer.appendChild(makeGroup("Password", makeTextInput(toolOptions.password, "Enter password", (v) => { toolOptions.password = v; }, "password")));
      optionsContainer.appendChild(makeGroup("Confirm password", makeTextInput(toolOptions.confirm_password, "Repeat password", (v) => { toolOptions.confirm_password = v; }, "password")));
    } else if (id === "unlock-pdf") {
      sidebarSubtitle.textContent = "Requires current PDF password.";
      optionsContainer.appendChild(makeGroup("Current password", makeTextInput(toolOptions.password, "Password", (v) => { toolOptions.password = v; }, "password")));
    } else if (id === "sign-pdf") {
      sidebarSubtitle.textContent = "Draw or type your signature.";
      optionsContainer.appendChild(makeGroup("Mode", makeSeg([["draw", "Draw"], ["type", "Type"]], toolOptions.mode, (v) => { toolOptions.mode = v; }, true)));
      if (toolOptions.mode === "draw") {
        optionsContainer.appendChild(makeGroup("Draw signature", buildSignaturePad()));
      } else {
        optionsContainer.appendChild(makeGroup("Typed signature", makeTextInput(toolOptions.signature_text, "Your Name", (v) => { toolOptions.signature_text = v; })));
      }
      optionsContainer.appendChild(makeGroup("Page number", makeTextInput(String(toolOptions.page_number), "1", (v) => { toolOptions.page_number = Number(v) || 1; }, "number")));
      const sel = document.createElement("select"); sel.className = "opt-select";
      [["bottom-right", "Bottom right"], ["bottom-left", "Bottom left"], ["bottom-center", "Bottom center"], ["top-right", "Top right"]].forEach(([v, t]) => {
        const o = document.createElement("option"); o.value = v; o.textContent = t; o.selected = toolOptions.position === v; sel.appendChild(o);
      });
      sel.addEventListener("change", () => { toolOptions.position = sel.value; });
      optionsContainer.appendChild(makeGroup("Position", sel));
      const lbl = document.createElement("label"); lbl.className = "opt-check";
      const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = toolOptions.include_date;
      chk.addEventListener("change", () => { toolOptions.include_date = chk.checked; });
      lbl.appendChild(chk); lbl.appendChild(document.createTextNode("Include signing date"));
      optionsContainer.appendChild(lbl);
    } else if (id === "redact-pdf") {
      sidebarSubtitle.textContent = "Permanently deletes text from PDF.";
      const ta = document.createElement("textarea");
      ta.className = "opt-textarea"; ta.rows = 4;
      ta.placeholder = "Enter words or phrases to permanently remove (comma or newline separated)";
      ta.value = toolOptions.search_terms;
      ta.addEventListener("input", () => { toolOptions.search_terms = ta.value; });
      optionsContainer.appendChild(makeGroup("Terms to redact", ta, "Removes underlying text permanently — not just a black overlay."));
    } else if (id === "pdf-to-text") {
      sidebarSubtitle.textContent = "Extracts UTF-8 plain text (with inline preview).";
      optionsContainer.appendChild(makePageRangeGroup("Specific pages (optional)", true));
      const lbl = document.createElement("label"); lbl.className = "opt-check";
      const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = toolOptions.include_separators;
      chk.addEventListener("change", () => { toolOptions.include_separators = chk.checked; });
      lbl.appendChild(chk); lbl.appendChild(document.createTextNode("Include --- Page N --- separators"));
      optionsContainer.appendChild(lbl);
    } else if (id === "extract-images") {
      sidebarSubtitle.textContent = "Saves unique embedded images into a ZIP.";
      optionsContainer.appendChild(makeGroup("Min width (px)", makeTextInput(String(toolOptions.min_width), "50", (v) => { toolOptions.min_width = Number(v) || 1; }, "number")));
      optionsContainer.appendChild(makeGroup("Min height (px)", makeTextInput(String(toolOptions.min_height), "50", (v) => { toolOptions.min_height = Number(v) || 1; }, "number")));
      optionsContainer.appendChild(makeNote("Transparency masks are recombined into RGBA PNGs automatically."));
    } else if (id === "edit-metadata") {
      sidebarSubtitle.textContent = "Updates both PDF Info and XMP metadata.";
      const clearLbl = document.createElement("label"); clearLbl.className = "opt-check";
      const clearChk = document.createElement("input"); clearChk.type = "checkbox"; clearChk.checked = toolOptions.clear_all;
      clearChk.addEventListener("change", () => { toolOptions.clear_all = clearChk.checked; renderOptions(); });
      clearLbl.appendChild(clearChk); clearLbl.appendChild(document.createTextNode("Clear all metadata fields"));
      optionsContainer.appendChild(clearLbl);
      if (!toolOptions.clear_all) {
        optionsContainer.appendChild(makeGroup("Title", makeTextInput(toolOptions.title, "Document title", (v) => { toolOptions.title = v; })));
        optionsContainer.appendChild(makeGroup("Author", makeTextInput(toolOptions.author, "Author name", (v) => { toolOptions.author = v; })));
        optionsContainer.appendChild(makeGroup("Subject", makeTextInput(toolOptions.subject, "Subject / topic", (v) => { toolOptions.subject = v; })));
        optionsContainer.appendChild(makeGroup("Keywords", makeTextInput(toolOptions.keywords, "Comma-separated keywords", (v) => { toolOptions.keywords = v; })));
      }
    } else if (id === "flatten-pdf") {
      sidebarSubtitle.textContent = "Makes interactive items permanent.";
      optionsContainer.appendChild(makeGroup("Flatten", makeSeg([["both", "Both"], ["forms", "Forms"], ["annotations", "Annots"]], toolOptions.target, (v) => { toolOptions.target = v; })));
      optionsContainer.appendChild(makeNote("Flattening removes editing capability and invalidates existing digital signatures."));
    } else if (id === "sanitize-pdf") {
      sidebarSubtitle.textContent = "Explicitly scrubs selected hidden data.";
      [
        ["remove_javascript", "Remove JavaScript actions"],
        ["remove_attachments", "Remove embedded file attachments"],
        ["remove_metadata", "Remove Info & XMP metadata"],
        ["remove_hidden_text", "Remove hidden text layers"],
      ].forEach(([key, label]) => {
        const lbl = document.createElement("label"); lbl.className = "opt-check";
        const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = Boolean(toolOptions[key]);
        chk.addEventListener("change", () => { toolOptions[key] = chk.checked; });
        lbl.appendChild(chk); lbl.appendChild(document.createTextNode(label));
        optionsContainer.appendChild(lbl);
      });
    } else if (id === "alternate-merge") {
      sidebarSubtitle.textContent = "Interleaves pages from 2 PDFs.";
      optionsContainer.appendChild(makeGroup("Pages per turn", makeTextInput(String(toolOptions.chunk_size), "1", (v) => { toolOptions.chunk_size = Math.max(1, Number(v) || 1); }, "number")));
      const lbl = document.createElement("label"); lbl.className = "opt-check";
      const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = toolOptions.reverse_second;
      chk.addEventListener("change", () => { toolOptions.reverse_second = chk.checked; });
      lbl.appendChild(chk); lbl.appendChild(document.createTextNode("Reverse 2nd PDF (back-side scans)"));
      optionsContainer.appendChild(lbl);
      optionsContainer.appendChild(makeNote("Extra pages from a longer PDF are appended neatly at the end."));
    } else if (id === "pages-per-sheet") {
      sidebarSubtitle.textContent = "Multiple PDF pages on each sheet.";
      optionsContainer.appendChild(makeGroup("Pages / sheet", makeSeg([[2, "2"], [4, "4"], [6, "6"], [9, "9"]], toolOptions.pages_per_sheet, (v) => { toolOptions.pages_per_sheet = v; }, true)));
      optionsContainer.appendChild(makeGroup("Sheet size", makeSeg([["a4", "A4"], ["letter", "Letter"]], toolOptions.page_size, (v) => { toolOptions.page_size = v; }, true)));
      optionsContainer.appendChild(makeGroup("Margin (pt)", makeTextInput(String(toolOptions.margin_pt), "20", (v) => { toolOptions.margin_pt = Number(v) || 0; }, "number")));
      const lbl = document.createElement("label"); lbl.className = "opt-check";
      const chk = document.createElement("input"); chk.type = "checkbox"; chk.checked = toolOptions.show_border;
      chk.addEventListener("change", () => { toolOptions.show_border = chk.checked; });
      lbl.appendChild(chk); lbl.appendChild(document.createTextNode("Draw thin cell borders"));
      optionsContainer.appendChild(lbl);
    } else if (id === "resize-pages") {
      sidebarSubtitle.textContent = "Scale pages while keeping proportions.";
      const sel = document.createElement("select"); sel.className = "opt-select";
      [["a3", "A3"], ["a4", "A4"], ["a5", "A5"], ["letter", "Letter"], ["legal", "Legal"], ["custom", "Custom (pt)"]].forEach(([v, t]) => {
        const o = document.createElement("option"); o.value = v; o.textContent = t; o.selected = toolOptions.page_size === v; sel.appendChild(o);
      });
      sel.addEventListener("change", () => { toolOptions.page_size = sel.value; renderOptions(); });
      optionsContainer.appendChild(makeGroup("Target size", sel));
      if (toolOptions.page_size === "custom") {
        optionsContainer.appendChild(makeGroup("Width (pt)", makeTextInput(String(toolOptions.custom_width_pt), "595", (v) => { toolOptions.custom_width_pt = Number(v) || 595; }, "number")));
        optionsContainer.appendChild(makeGroup("Height (pt)", makeTextInput(String(toolOptions.custom_height_pt), "842", (v) => { toolOptions.custom_height_pt = Number(v) || 842; }, "number")));
      }
      optionsContainer.appendChild(makeGroup("Scaling", makeSeg([["fit", "Fit inside"], ["fill", "Fill page"]], toolOptions.mode, (v) => { toolOptions.mode = v; }, true)));
    } else if (id === "header-footer") {
      sidebarSubtitle.textContent = "Tokens: {page}, {total}, {date}, {bates}";
      optionsContainer.appendChild(makeGroup("Header left", makeTextInput(toolOptions.header_left, "Optional", (v) => { toolOptions.header_left = v; })));
      optionsContainer.appendChild(makeGroup("Header center", makeTextInput(toolOptions.header_center, "Optional", (v) => { toolOptions.header_center = v; })));
      optionsContainer.appendChild(makeGroup("Header right", makeTextInput(toolOptions.header_right, "Optional", (v) => { toolOptions.header_right = v; })));
      optionsContainer.appendChild(makeGroup("Footer left", makeTextInput(toolOptions.footer_left, "Optional", (v) => { toolOptions.footer_left = v; })));
      optionsContainer.appendChild(makeGroup("Footer center", makeTextInput(toolOptions.footer_center, "e.g. Page {page} of {total}", (v) => { toolOptions.footer_center = v; })));
      optionsContainer.appendChild(makeGroup("Footer right", makeTextInput(toolOptions.footer_right, "Optional", (v) => { toolOptions.footer_right = v; })));
      const dLbl = document.createElement("label"); dLbl.className = "opt-check";
      const dChk = document.createElement("input"); dChk.type = "checkbox"; dChk.checked = toolOptions.include_date;
      dChk.addEventListener("change", () => { toolOptions.include_date = dChk.checked; });
      dLbl.appendChild(dChk); dLbl.appendChild(document.createTextNode("Include today's date"));
      optionsContainer.appendChild(dLbl);
      optionsContainer.appendChild(makeGroup("Bates prefix (optional)", makeTextInput(toolOptions.bates_prefix, "e.g. CASE-", (v) => { toolOptions.bates_prefix = v; })));
      optionsContainer.appendChild(makeGroup("Bates start #", makeTextInput(String(toolOptions.bates_start), "1", (v) => { toolOptions.bates_start = Number(v) || 1; }, "number")));
      optionsContainer.appendChild(makeGroup("Bates digits", makeTextInput(String(toolOptions.bates_digits), "6", (v) => { toolOptions.bates_digits = Number(v) || 6; }, "number")));
      optionsContainer.appendChild(makeGroup("Font size", makeTextInput(String(toolOptions.font_size), "9", (v) => { toolOptions.font_size = Number(v) || 9; }, "number")));
      optionsContainer.appendChild(makePageRangeGroup("Specific pages (optional)", true));
    } else if (id === "image-watermark") {
      sidebarSubtitle.textContent = "Queue 1 PDF + 1 PNG/JPG/WebP logo.";
      const sel = document.createElement("select"); sel.className = "opt-select";
      [["center", "Center"], ["top-left", "Top left"], ["top-right", "Top right"], ["bottom-left", "Bottom left"], ["bottom-right", "Bottom right"]].forEach(([v, t]) => {
        const o = document.createElement("option"); o.value = v; o.textContent = t; o.selected = toolOptions.position === v; sel.appendChild(o);
      });
      sel.addEventListener("change", () => { toolOptions.position = sel.value; });
      optionsContainer.appendChild(makeGroup("Position", sel));
      optionsContainer.appendChild(makeGroup("Scale (% of page)", makeTextInput(String(toolOptions.scale_pct), "40", (v) => { toolOptions.scale_pct = Number(v) || 40; }, "number")));
      optionsContainer.appendChild(makeGroup("Opacity (0.05–1.0)", makeTextInput(String(toolOptions.opacity), "0.35", (v) => { toolOptions.opacity = Number(v) || 0.35; }, "number")));
      optionsContainer.appendChild(makeGroup("Layer", makeSeg([["over", "Over content"], ["under", "Under content"]], toolOptions.layer, (v) => { toolOptions.layer = v; }, true)));
      optionsContainer.appendChild(makePageRangeGroup("Specific pages (optional)", true));
    } else if (id === "markdown-to-pdf") {
      sidebarSubtitle.textContent = "Renders tables, code blocks & headings.";
      optionsContainer.appendChild(makeGroup("Page size", makeSeg([["a4", "A4"], ["letter", "Letter"]], toolOptions.page_size, (v) => { toolOptions.page_size = v; }, true)));
      optionsContainer.appendChild(makeGroup("Margins (mm)", makeTextInput(String(toolOptions.margin_mm), "18", (v) => { toolOptions.margin_mm = Number(v) || 18; }, "number")));
      optionsContainer.appendChild(makeNote("External images & scripts are stripped for security."));
    } else if (id === "remove-blank-pages") {
      const selectedBlanks = blankPagesInfo.filter((p) => p.selected).length;
      sidebarSubtitle.textContent = `${selectedBlanks} page(s) marked for removal.`;
      optionsContainer.appendChild(makeGroup("Sensitivity (non-white ratio)", makeTextInput(String(toolOptions.threshold), "0.001", (v) => { toolOptions.threshold = Number(v) || 0.001; }, "number"), "Higher = flags pages with slightly more scanner dust (e.g. 0.005 = 0.5%)."));
      const rescan = el("button", "btn-outline-sm", "Re-scan pages");
      rescan.type = "button";
      rescan.addEventListener("click", async () => {
        if (!selectedFiles[0]) return;
        const ok = await detectBlanksForPdf(selectedFiles[0].file);
        if (ok) { renderWorkspace(); showStage("workspace"); }
      });
      optionsContainer.appendChild(rescan);
      processBtn.disabled = selectedBlanks === 0 || selectedBlanks >= blankPagesInfo.length;
      if (sidebarStatusLine) {
        sidebarStatusLine.textContent = selectedBlanks === 0
          ? "Check at least 1 blank page"
          : selectedBlanks >= blankPagesInfo.length
            ? "Keep at least 1 page"
            : `Ready to remove ${selectedBlanks} blank page(s)`;
      }
    }
  }

  function renderWorkspace() {
    renderFileGrid();
    renderOptions();
  }

  function parseFilename(headerValue, fallback) {
    if (headerValue) {
      const m = /filename\*=UTF-8''([^;]+)/i.exec(headerValue);
      if (m) { try { return decodeURIComponent(m[1].trim()); } catch { /* ignore */ } }
      const m2 = /filename="([^"]+)"/i.exec(headerValue);
      if (m2) return m2[1];
    }
    return fallback;
  }

  function makeChip(text, isGreen = false) {
    const s = document.createElement("span");
    s.className = `chip${isGreen ? " chip-green" : ""}`;
    s.textContent = text;
    return s;
  }

  function renderJsonDone(data) {
    doneActions.hidden = true;
    donePreviewBtn.hidden = true;
    doneReport.hidden = false;
    doneReport.textContent = "";
    doneChips.textContent = "";

    if (activeTool.id === "compare-pdf") {
      doneTitle.textContent = data.identical ? "PDFs are identical" : `Found changes on ${data.changed_pages} page(s)`;
      showToast("success", doneTitle.textContent, "Compare PDF — Success");
      doneFilename.textContent = `${selectedFiles[0].file.name} vs ${selectedFiles[1].file.name}`;
      doneChips.appendChild(makeChip(`File A: ${data.pages_a} p.`));
      doneChips.appendChild(makeChip(`File B: ${data.pages_b} p.`));
      doneChips.appendChild(makeChip(data.identical ? "No diffs" : `${data.changed_pages} changed`, data.identical));

      if (data.diffs && data.diffs.length > 0) {
        data.diffs.forEach((d) => {
          const blk = document.createElement("div"); blk.className = "diff-block";
          const hd = document.createElement("div"); hd.className = "diff-block-head"; hd.textContent = `Page ${d.page}`;
          const pre = document.createElement("pre"); pre.className = "diff-pre";
          d.lines.forEach((line) => {
            const sp = document.createElement("span");
            sp.className = line.startsWith("+") && !line.startsWith("+++") ? "diff-add"
              : line.startsWith("-") && !line.startsWith("---") ? "diff-del" : "diff-ctx";
            sp.textContent = line;
            pre.appendChild(sp);
          });
          blk.appendChild(hd); blk.appendChild(pre); doneReport.appendChild(blk);
        });
      }
    }
    showStage("done");
  }

  async function submitForm(formData) {
    processingTitle.textContent = `${activeTool.title} in progress…`;
    processingTimer.textContent = "0s";
    showStage("processing");

    const startedAt = performance.now();
    timerId = window.setInterval(() => {
      processingTimer.textContent = `${Math.floor((performance.now() - startedAt) / 1000)}s`;
    }, 500);

    try {
      const response = await fetch(activeTool.endpoint, { method: "POST", body: formData });
      if (!response.ok) {
        let message = `Request failed (HTTP ${response.status}).`;
        try { const d = await response.json(); if (d && d.detail) message = d.detail; } catch { /* ignore */ }
        if (selectedFiles.length > 0) { showStage("workspace"); showError(workspaceError, message); }
        else { showStage("select"); showError(selectError, message); }
        return;
      }

      if (activeTool.jsonMode) {
        const data = await response.json();
        await waitMinDuration(startedAt);
        revokeResultUrl();
        renderJsonDone(data);
        return;
      }

      const blob = await response.blob();
      const textPreviewContent = (blob.type.startsWith("text/markdown") || blob.type.startsWith("text/plain"))
        ? await blob.text()
        : null;
      await waitMinDuration(startedAt);
      const elapsed = ((performance.now() - startedAt) / 1000).toFixed(1);
      const isPdf = blob.type === "application/pdf";
      const isMd = blob.type.startsWith("text/markdown");
      const isTxt = blob.type.startsWith("text/plain");
      const outName = parseFilename(response.headers.get("Content-Disposition"), isPdf ? "output.pdf" : "output");

      revokeResultUrl();
      currentResultUrl = URL.createObjectURL(blob);
      doneActions.hidden = false;
      doneTitle.textContent = `${activeTool.title} complete!`;
      doneFilename.textContent = outName;
      showToast("success", `${outName} is ready to download.`, `${activeTool.title} — Success`);
      doneDownloadBtn.href = currentResultUrl;
      doneDownloadBtn.download = outName;
      doneDownloadLabel.textContent = isPdf ? "Download PDF" : `Download ${getExt(outName).toUpperCase().slice(1) || "file"}`;

      doneChips.textContent = "";
      doneChips.appendChild(makeChip(formatBytes(blob.size)));
      doneChips.appendChild(makeChip(`${elapsed}s`));

      const origB = Number(response.headers.get("X-Original-Bytes") || 0);
      const compB = Number(response.headers.get("X-Compressed-Bytes") || 0);
      if (activeTool.id === "compress-pdf" && origB > 0 && compB > 0) {
        const pct = Math.round(((origB - compB) / origB) * 100);
        doneChips.appendChild(makeChip(pct > 0 ? `Saved ${pct}%` : "Already optimized", pct > 0));
      }

      const redactHits = response.headers.get("X-Redaction-Count");
      if (activeTool.id === "redact-pdf" && redactHits !== null) {
        doneChips.appendChild(makeChip(`${redactHits} match(es) permanently redacted`, Number(redactHits) > 0));
      }
      const imgCount = response.headers.get("X-Image-Count");
      if (activeTool.id === "extract-images" && imgCount !== null) {
        doneChips.appendChild(makeChip(`${imgCount} image(s) extracted`, Number(imgCount) > 0));
      }
      const removedInfo = response.headers.get("X-Sanitize-Removed");
      if (activeTool.id === "sanitize-pdf" && removedInfo) {
        doneChips.appendChild(makeChip(`Removed: ${removedInfo}`, true));
      }
      const blankRemoved = response.headers.get("X-Removed-Count");
      if (activeTool.id === "remove-blank-pages" && blankRemoved !== null) {
        doneChips.appendChild(makeChip(`Removed ${blankRemoved} blank page(s)`, Number(blankRemoved) > 0));
      }

      if ((isMd || isTxt) && textPreviewContent !== null) {
        doneTextPre.textContent = textPreviewContent;
        doneTextWrap.hidden = false;
      }

      donePreviewBtn.hidden = !isPdf || activeTool.id === "protect-pdf";
      donePreviewBtn.textContent = "Preview PDF";
      showStage("done");
    } catch {
      if (selectedFiles.length > 0) { showStage("workspace"); showError(workspaceError, "Could not reach server."); }
      else { showStage("select"); showError(selectError, "Could not reach server."); }
    } finally {
      if (timerId !== null) { window.clearInterval(timerId); timerId = null; }
    }
  }

  function processFiles() {
    if (!activeTool || selectedFiles.length < activeTool.minFiles) return;
    showError(workspaceError, "");
    const id = activeTool.id;

    if (id === "protect-pdf") {
      if (!toolOptions.password) { showError(workspaceError, "Please enter a password."); return; }
      if (toolOptions.password !== toolOptions.confirm_password) { showError(workspaceError, "Passwords do not match."); return; }
    }
    if (id === "unlock-pdf" && !toolOptions.password) { showError(workspaceError, "Please enter the current PDF password."); return; }
    if (id === "redact-pdf" && !toolOptions.search_terms.trim()) { showError(workspaceError, "Enter at least one word or phrase to redact."); return; }
    if (id === "sign-pdf" && toolOptions.mode === "draw" && !toolOptions.signature_data_url) { showError(workspaceError, "Please draw your signature first."); return; }
    if (id === "sign-pdf" && toolOptions.mode === "type" && !toolOptions.signature_text.trim()) { showError(workspaceError, "Please type your signature."); return; }

    const fd = new FormData();
    if (id === "image-watermark") {
      const pdfEntry = selectedFiles.find((e) => getExt(e.file.name) === ".pdf");
      const imgEntry = selectedFiles.find((e) => [".png", ".jpg", ".jpeg", ".webp"].includes(getExt(e.file.name)));
      if (!pdfEntry || !imgEntry) {
        showError(workspaceError, "Please select 1 PDF file and 1 PNG/JPG/WebP image.");
        return;
      }
      fd.append("pdf_file", pdfEntry.file);
      fd.append("image_file", imgEntry.file);
      ["position", "scale_pct", "opacity", "layer", "page_ranges"].forEach((k) => fd.append(k, String(toolOptions[k])));
      submitForm(fd);
      return;
    }

    if (activeTool.multiple) selectedFiles.forEach((e) => fd.append("files", e.file));
    else fd.append("file", selectedFiles[0].file);

    if (activeTool.officeKind) fd.append("kind", activeTool.officeKind);
    if (id === "split-pdf") { fd.append("mode", toolOptions.mode); fd.append("page_ranges", toolOptions.page_ranges); }
    else if (id === "extract-pages") { fd.append("page_ranges", toolOptions.page_ranges); fd.append("separate", String(toolOptions.separate)); }
    else if (id === "remove-pages") fd.append("page_ranges", toolOptions.page_ranges);
    else if (id === "organize-pdf") fd.append("plan_json", JSON.stringify(organizePages.map((p) => ({ page: p.page, rotate: p.rotate }))));
    else if (id === "scan-to-pdf") fd.append("filter_mode", toolOptions.filter_mode);
    else if (id === "compress-pdf") fd.append("strip_metadata", String(toolOptions.strip_metadata));
    else if (id === "jpg-to-pdf") { fd.append("page_size", toolOptions.page_size); fd.append("orientation", toolOptions.orientation); fd.append("margin", toolOptions.margin); }
    else if (id === "pdf-to-jpg") { fd.append("img_format", toolOptions.img_format); fd.append("dpi", String(toolOptions.dpi)); }
    else if (id === "pdf-to-powerpoint") fd.append("dpi", String(toolOptions.dpi));
    else if (id === "rotate-pdf") { fd.append("angle", String(toolOptions.angle)); fd.append("page_ranges", toolOptions.page_ranges); }
    else if (id === "page-numbers") { fd.append("position", toolOptions.position); fd.append("label_format", toolOptions.label_format); fd.append("font_size", String(toolOptions.font_size)); }
    else if (id === "watermark") { fd.append("text", toolOptions.text); fd.append("opacity", String(toolOptions.opacity)); fd.append("angle", String(toolOptions.angle)); fd.append("font_size", String(toolOptions.font_size)); }
    else if (id === "crop-pdf") { ["top_pt", "right_pt", "bottom_pt", "left_pt", "page_ranges"].forEach((k) => fd.append(k, String(toolOptions[k]))); }
    else if (id === "edit-pdf") { ["page_number", "action", "text", "x_pct", "y_pct", "width_pct", "height_pct", "font_size", "color_hex"].forEach((k) => fd.append(k, String(toolOptions[k]))); }
    else if (id === "pdf-forms") { fd.append("values_json", JSON.stringify(toolOptions.values || {})); fd.append("flatten", String(toolOptions.flatten)); }
    else if (id === "protect-pdf" || id === "unlock-pdf") fd.append("password", toolOptions.password);
    else if (id === "sign-pdf") {
      fd.append("page_number", String(toolOptions.page_number));
      fd.append("position", toolOptions.position);
      fd.append("include_date", String(toolOptions.include_date));
      fd.append("signature_data_url", toolOptions.mode === "draw" ? toolOptions.signature_data_url : "");
      fd.append("signature_text", toolOptions.mode === "type" ? toolOptions.signature_text : "");
    } else if (id === "redact-pdf") fd.append("search_terms", toolOptions.search_terms);
    else if (id === "pdf-to-text") { fd.append("page_ranges", toolOptions.page_ranges); fd.append("include_separators", String(toolOptions.include_separators)); }
    else if (id === "extract-images") { fd.append("min_width", String(toolOptions.min_width)); fd.append("min_height", String(toolOptions.min_height)); }
    else if (id === "edit-metadata") { ["title", "author", "subject", "keywords", "clear_all"].forEach((k) => fd.append(k, String(toolOptions[k]))); }
    else if (id === "flatten-pdf") fd.append("target", toolOptions.target);
    else if (id === "sanitize-pdf") { ["remove_javascript", "remove_attachments", "remove_metadata", "remove_hidden_text"].forEach((k) => fd.append(k, String(toolOptions[k]))); }
    else if (id === "alternate-merge") { fd.append("reverse_second", String(toolOptions.reverse_second)); fd.append("chunk_size", String(toolOptions.chunk_size)); }
    else if (id === "pages-per-sheet") { ["pages_per_sheet", "page_size", "margin_pt", "show_border"].forEach((k) => fd.append(k, String(toolOptions[k]))); }
    else if (id === "resize-pages") { ["page_size", "custom_width_pt", "custom_height_pt", "mode"].forEach((k) => fd.append(k, String(toolOptions[k]))); }
    else if (id === "header-footer") { ["header_left", "header_center", "header_right", "footer_left", "footer_center", "footer_right", "include_date", "bates_prefix", "bates_start", "bates_digits", "font_size", "page_ranges"].forEach((k) => fd.append(k, String(toolOptions[k]))); }
    else if (id === "markdown-to-pdf") { fd.append("page_size", toolOptions.page_size); fd.append("margin_mm", String(toolOptions.margin_mm)); }
    else if (id === "remove-blank-pages") {
      const dropPages = blankPagesInfo.filter((p) => p.selected).map((p) => p.page);
      fd.append("remove_pages_json", JSON.stringify(dropPages));
    }

    submitForm(fd);
  }

  let hasBootedRoute = false;

  function handleRoute() {
    const isInitial = !hasBootedRoute;
    hasBootedRoute = true;
    const prevSuite = htmlEl.getAttribute("data-suite") || "pdf";
    const finishBoot = () => {
      if (isInitial) {
        // Force style flush before lifting boot-view so color transitions never replay on first paint
        void document.documentElement.offsetHeight;
        htmlEl.removeAttribute("data-boot-view");
      } else {
        htmlEl.removeAttribute("data-boot-view");
      }
    };
    const rawHash = window.location.hash || "";
    if (rawHash === "#pdf" || rawHash === "#image" || rawHash === "#excel" || rawHash === "#office" || rawHash === "#text") {
      const targetMode = rawHash.slice(1);
      if (!isInitial && prevSuite !== targetMode) {
        const originEl = document.querySelector(`.nav-links a[data-nav="${targetMode}"]`) || document.querySelector(".nav-links");
        const isDark = htmlEl.getAttribute("data-theme") === "dark";
        const waveColors = {
          image: isDark ? "rgba(76, 141, 255, 0.5)" : "rgba(30, 96, 213, 0.34)",
          excel: isDark ? "rgba(47, 179, 108, 0.5)" : "rgba(22, 124, 70, 0.34)",
          office: isDark ? "rgba(139, 117, 255, 0.5)" : "rgba(91, 63, 217, 0.34)",
          text: isDark ? "rgba(245, 158, 11, 0.5)" : "rgba(180, 83, 9, 0.34)",
          pdf: isDark ? "rgba(229, 73, 58, 0.5)" : "rgba(217, 56, 41, 0.34)",
        };
        const edgeColors = {
          image: isDark ? "#4c8dff" : "#1e60d5",
          excel: isDark ? "#2fb36c" : "#167c46",
          office: isDark ? "#8b75ff" : "#5b3fd9",
          text: isDark ? "#f59e0b" : "#b45309",
          pdf: isDark ? "#e5493a" : "#d93829",
        };
        runSquareWave({
          originEl,
          tileColor: waveColors[targetMode],
          edgeColor: edgeColors[targetMode],
          isSuite: true,
          onSwap: () => openHome(targetMode),
          spread: 340,
          dur: 250,
        });
      } else {
        openHome(targetMode);
      }
      finishBoot();
      return;
    }
    if (rawHash === "#how-it-works" || rawHash === "#faq" || rawHash === "#all-tools" || rawHash === "#main-content") {
      if (toolView && !toolView.hidden || activeMode !== "press") openHome("press");
      const id = rawHash.slice(1);
      const target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: "smooth" });
      updateNavHighlight(id === "main-content" ? "home" : id);
      finishBoot();
      return;
    }
    const raw = rawHash.replace(/^#\/?/, "").trim();
    if (!raw) openHome("press");
    else openTool(raw);
    finishBoot();
  }

  let navScrollTicking = false;
  window.addEventListener("scroll", () => {
    if (!homeView || homeView.hidden || activeMode !== "press" || navScrollTicking) return;
    navScrollTicking = true;
    window.requestAnimationFrame(() => {
      const y = window.scrollY + 140;
      const allToolsEl = document.getElementById("all-tools");
      const faqEl = document.getElementById("faq");
      const howEl = document.getElementById("how-it-works");
      if (allToolsEl && y >= allToolsEl.offsetTop) updateNavHighlight("all-tools");
      else if (faqEl && y >= faqEl.offsetTop) updateNavHighlight("faq");
      else if (howEl && y >= howEl.offsetTop) updateNavHighlight("how-it-works");
      else updateNavHighlight("home");
      navScrollTicking = false;
    });
  }, { passive: true });

  async function checkHealth() {
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (!res.ok) throw new Error("fail");
      const data = await res.json();
      if (typeof data.max_upload_mb === "number") {
        maxUploadMb = data.max_upload_mb;
        window.DOCPRESS_MAX_UPLOAD_MB = maxUploadMb;
        const maxPillEl = document.getElementById("qc-max-size-pill");
        if (maxPillEl) maxPillEl.textContent = `Max ${maxUploadMb} MB / file`;
        const faqMaxEl = document.getElementById("faq-max-mb");
        if (faqMaxEl) faqMaxEl.textContent = String(maxUploadMb);
      }
      if (statusText && statusPill) {
        if (data.libreoffice_available) {
          statusText.textContent = "All engines ready";
          statusPill.className = "status-pill status-ok";
        } else {
          statusText.textContent = "PDF tools ready";
          statusPill.className = "status-pill status-warn";
        }
      }
    } catch {
      if (statusText && statusPill) {
        statusText.textContent = "Offline";
        statusPill.className = "status-pill status-warn";
      }
    }
  }

  themeToggle.addEventListener("click", toggleTheme);
  toolSearch.addEventListener("input", () => {
    searchQuery = toolSearch.value;
    searchClear.hidden = !searchQuery;
    renderToolSections();
  });
  searchClear.addEventListener("click", () => {
    toolSearch.value = "";
    searchQuery = "";
    searchClear.hidden = true;
    renderToolSections();
    toolSearch.focus();
  });
  searchResetBtn.addEventListener("click", () => {
    toolSearch.value = "";
    searchQuery = "";
    activeSuite = { image: "Image", excel: "Excel", office: "Office", text: "Text", pdf: "PDF" }[activeMode] || "All";
    activeCategory = "All";
    searchClear.hidden = true;
    renderCategories();
    renderToolSections();
  });

  htmlTabUpload.addEventListener("click", () => {
    htmlTabUpload.classList.add("active");
    htmlTabPaste.classList.remove("active");
    selectDropzone.hidden = false;
    htmlPasteBox.hidden = true;
  });
  htmlTabPaste.addEventListener("click", () => {
    htmlTabPaste.classList.add("active");
    htmlTabUpload.classList.remove("active");
    selectDropzone.hidden = true;
    htmlPasteBox.hidden = false;
  });

  ["dragenter", "dragover"].forEach((ev) => {
    workspaceMain.addEventListener(ev, (e) => {
      e.preventDefault();
      workspaceMain.classList.add("drag-active");
    });
  });
  ["dragleave", "drop"].forEach((ev) => {
    workspaceMain.addEventListener(ev, (e) => {
      e.preventDefault();
      workspaceMain.classList.remove("drag-active");
    });
  });
  workspaceMain.addEventListener("drop", (e) => {
    if (e.dataTransfer && e.dataTransfer.files) handleIncomingFiles(e.dataTransfer.files);
  });
  selectFilesBtn.addEventListener("click", () => fileInput.click());
  addMoreBtn.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => handleIncomingFiles(fileInput.files));
  processBtn.addEventListener("click", processFiles);

  htmlConvertBtn.addEventListener("click", () => {
    const pasted = htmlPasteInput.value.trim();
    const isMd = activeTool && activeTool.pasteKind === "markdown";
    if (!pasted) { showError(selectError, isMd ? "Please paste some Markdown first." : "Please paste some HTML first."); return; }
    showError(selectError, "");
    const fd = new FormData();
    if (isMd) {
      fd.append("markdown_text", pasted);
      fd.append("page_size", String(toolOptions.page_size || "a4"));
      fd.append("margin_mm", String(toolOptions.margin_mm || 18));
    } else {
      fd.append("html_text", pasted);
    }
    submitForm(fd);
  });

  ["dragenter", "dragover"].forEach((ev) => {
    selectDropzone.addEventListener(ev, (e) => { e.preventDefault(); selectDropzone.classList.add("drag-active"); });
  });
  ["dragleave", "drop"].forEach((ev) => {
    selectDropzone.addEventListener(ev, (e) => { e.preventDefault(); selectDropzone.classList.remove("drag-active"); });
  });
  selectDropzone.addEventListener("drop", (e) => {
    if (e.dataTransfer && e.dataTransfer.files) handleIncomingFiles(e.dataTransfer.files);
  });

  donePreviewBtn.addEventListener("click", () => {
    if (!currentResultUrl) return;
    if (donePreviewWrap.hidden) {
      donePreviewFrame.src = currentResultUrl;
      donePreviewWrap.hidden = false;
      donePreviewBtn.textContent = "Hide preview";
    } else {
      donePreviewWrap.hidden = true;
      donePreviewFrame.removeAttribute("src");
      donePreviewBtn.textContent = "Preview PDF";
    }
  });

  doneAgainBtn.addEventListener("click", () => { if (activeTool) openTool(activeTool.id); });
  window.addEventListener("hashchange", handleRoute);
  window.addEventListener("beforeunload", () => { clearSelectedFiles(); revokeResultUrl(); });

  // Mobile menu toggle
  const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (mobileMenuToggle && mobileNav) {
    mobileMenuToggle.addEventListener("click", () => {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      mobileMenuToggle.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileNav.hidden = true;
        mobileMenuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Hero Quick Compressor (uses existing POST /api/tools/compress endpoint)
  const qcCard = document.getElementById("qc-card");
  const qcDropzone = document.getElementById("qc-dropzone");
  const qcFileInput = document.getElementById("qc-file-input");
  const qcBrowseBtn = document.getElementById("qc-browse-btn");
  const qcError = document.getElementById("qc-error");
  const qcErrorText = document.getElementById("qc-error-text");
  const qcErrorDismiss = document.getElementById("qc-error-dismiss");
  const qcFilesWrap = document.getElementById("qc-files-wrap");
  const qcFilesSummary = document.getElementById("qc-files-summary");
  const qcFileList = document.getElementById("qc-file-list");
  const qcAddMoreBtn = document.getElementById("qc-add-more-btn");
  const qcClearAllBtn = document.getElementById("qc-clear-all-btn");
  const qcPreviewWrap = document.getElementById("qc-preview-wrap");
  const qcPreviewFrame = document.getElementById("qc-preview-frame");
  const qcPreviewTitle = document.getElementById("qc-preview-title");
  const qcPreviewClose = document.getElementById("qc-preview-close");

  let qcItems = [];
  let qcNextId = 1;

  function qcGetStripMetadata() {
    const checked = document.querySelector('input[name="qc-compression-mode"]:checked');
    return checked ? checked.value === "true" : false;
  }

  function qcShowError(msg) {
    if (!qcError || !qcErrorText) return;
    qcErrorText.textContent = msg;
    qcError.hidden = !msg;
    if (msg) showToast("error", msg, "Compression Failed");
  }

  function qcSyncCardState() {
    if (!qcCard) return;
    if (qcItems.length === 0) {
      qcCard.dataset.state = qcError && !qcError.hidden ? "error" : "empty";
      return;
    }
    if (qcItems.some((i) => i.state === "uploading")) qcCard.dataset.state = "uploading";
    else if (qcItems.some((i) => i.state === "compressing")) qcCard.dataset.state = "compressing";
    else if (qcItems.some((i) => i.state === "success")) qcCard.dataset.state = "success";
    else if (qcItems.some((i) => i.state === "error")) qcCard.dataset.state = "error";
    else qcCard.dataset.state = "empty";
  }

  function qcClosePreview() {
    if (!qcPreviewWrap) return;
    qcPreviewWrap.hidden = true;
    qcPreviewFrame.removeAttribute("src");
  }

  function qcRenderFiles() {
    if (!qcFilesWrap || !qcFileList) return;
    qcFilesWrap.hidden = qcItems.length === 0;
    if (qcItems.length === 0) {
      qcFileList.textContent = "";
      qcClosePreview();
      qcSyncCardState();
      return;
    }

    const doneCount = qcItems.filter((i) => i.state === "success").length;
    const activeCount = qcItems.filter((i) => i.state === "uploading" || i.state === "compressing").length;
    if (activeCount > 0) {
      qcFilesSummary.textContent = `Pressing ${activeCount} of ${qcItems.length} file${qcItems.length === 1 ? "" : "s"}…`;
    } else if (doneCount > 0) {
      qcFilesSummary.textContent = `${doneCount} of ${qcItems.length} complete`;
    } else {
      qcFilesSummary.textContent = `${qcItems.length} file${qcItems.length === 1 ? "" : "s"}`;
    }

    qcFileList.textContent = "";
    qcItems.forEach((item) => {
      const card = document.createElement("div");
      card.className = `qc-file-card state-${item.state}`;

      const top = document.createElement("div");
      top.className = "qc-file-top";

      const badge = document.createElement("div");
      badge.className = "qc-file-icon";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = "PDF";
      top.appendChild(badge);

      const info = document.createElement("div");
      info.className = "qc-file-info";

      const nameEl = document.createElement("div");
      nameEl.className = "qc-file-name";
      nameEl.textContent = item.file.name;
      nameEl.title = item.file.name;
      info.appendChild(nameEl);

      const metrics = document.createElement("div");
      metrics.className = "qc-file-metrics";

      if (item.state === "uploading") {
        const st = document.createElement("span");
        st.className = "qc-file-status";
        st.textContent = `Uploading ${item.uploadPct}%`;
        metrics.appendChild(st);
        const sz = document.createElement("span");
        sz.textContent = formatBytes(item.origBytes);
        metrics.appendChild(sz);
      } else if (item.state === "compressing") {
        const st = document.createElement("span");
        st.className = "qc-file-status";
        st.textContent = item.stripMetadata ? "Pressing & stripping metadata…" : "Pressing streams…";
        metrics.appendChild(st);
        const sz = document.createElement("span");
        sz.textContent = formatBytes(item.origBytes);
        metrics.appendChild(sz);
      } else if (item.state === "success") {
        const origEl = document.createElement("span");
        origEl.textContent = formatBytes(item.origBytes);
        const arrow = document.createElement("span");
        arrow.className = "qc-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "→";
        const newEl = document.createElement("span");
        newEl.className = "qc-size-new";
        newEl.textContent = formatBytes(item.newBytes);
        metrics.appendChild(origEl);
        metrics.appendChild(arrow);
        metrics.appendChild(newEl);

        const pct = item.origBytes > 0 ? Math.round(((item.origBytes - item.newBytes) / item.origBytes) * 100) : 0;
        const savedEl = document.createElement("span");
        savedEl.className = `qc-saved-badge${pct > 0 ? "" : " neutral"}`;
        savedEl.textContent = pct > 0 ? `Saved ${pct}%` : "No change";
        metrics.appendChild(savedEl);
      } else if (item.state === "error") {
        const st = document.createElement("span");
        st.className = "qc-file-status";
        st.textContent = item.error || "Compression failed.";
        metrics.appendChild(st);
      }

      info.appendChild(metrics);
      top.appendChild(info);

      const actions = document.createElement("div");
      actions.className = "qc-file-actions";

      if (item.state === "success" && item.url) {
        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "btn-ghost-sm";
        prevBtn.textContent = "Preview";
        prevBtn.addEventListener("click", () => {
          qcPreviewTitle.textContent = item.outName;
          qcPreviewFrame.src = item.url;
          qcPreviewWrap.hidden = false;
          qcPreviewWrap.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
        actions.appendChild(prevBtn);

        const dl = document.createElement("a");
        dl.className = "btn-dl-sm";
        dl.href = item.url;
        dl.download = item.outName;
        dl.textContent = "Download";
        actions.appendChild(dl);
      } else if (item.state === "error") {
        const retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "btn-ghost-sm";
        retryBtn.textContent = "Retry";
        retryBtn.addEventListener("click", () => qcCompressItem(item));
        actions.appendChild(retryBtn);
      }

      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.className = "btn-icon-remove";
      rmBtn.setAttribute("aria-label", `Remove ${item.file.name}`);
      rmBtn.textContent = "×";
      rmBtn.addEventListener("click", () => {
        if (item.waitTimer) { window.clearTimeout(item.waitTimer); item.waitTimer = null; }
        if (item.url) URL.revokeObjectURL(item.url);
        qcItems = qcItems.filter((x) => x.id !== item.id);
        qcRenderFiles();
      });
      actions.appendChild(rmBtn);

      top.appendChild(actions);
      card.appendChild(top);

      const track = document.createElement("div");
      track.className = "qc-progress-track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      const fill = document.createElement("div");
      fill.className = "qc-progress-fill";
      if (item.state === "uploading") {
        fill.style.width = `${Math.max(4, item.uploadPct)}%`;
        track.setAttribute("aria-valuenow", String(item.uploadPct));
      } else if (item.state === "success" || item.state === "error") {
        track.setAttribute("aria-valuenow", "100");
      }
      track.appendChild(fill);
      card.appendChild(track);

      qcFileList.appendChild(card);
    });

    qcSyncCardState();
  }

  function qcCompressItem(item) {
    if (item.url) { URL.revokeObjectURL(item.url); item.url = null; }
    if (item.waitTimer) { window.clearTimeout(item.waitTimer); item.waitTimer = null; }
    item.state = "uploading";
    item.uploadPct = 0;
    item.error = "";
    item.stripMetadata = qcGetStripMetadata();
    const startedAt = performance.now();
    qcRenderFiles();

    const fd = new FormData();
    fd.append("file", item.file);
    fd.append("strip_metadata", String(item.stripMetadata));

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/tools/compress", true);
    xhr.responseType = "blob";

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        item.uploadPct = Math.min(100, Math.round((e.loaded / e.total) * 100));
        if (item.uploadPct >= 100) item.state = "compressing";
        qcRenderFiles();
      }
    });

    xhr.upload.addEventListener("load", () => {
      item.uploadPct = 100;
      item.state = "compressing";
      qcRenderFiles();
    });

    xhr.addEventListener("load", async () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const blob = xhr.response;
        const origHeader = Number(xhr.getResponseHeader("X-Original-Bytes") || 0);
        const compHeader = Number(xhr.getResponseHeader("X-Compressed-Bytes") || 0);
        const outUrl = URL.createObjectURL(blob);
        const outName = parseFilename(
          xhr.getResponseHeader("Content-Disposition"),
          `${item.file.name.replace(/\.pdf$/i, "")}_compressed.pdf`
        );
        const finalize = () => {
          item.waitTimer = null;
          if (!qcItems.some((x) => x.id === item.id)) {
            URL.revokeObjectURL(outUrl);
            return;
          }
          item.origBytes = origHeader > 0 ? origHeader : item.file.size;
          item.newBytes = compHeader > 0 ? compHeader : blob.size;
          item.outName = outName;
          item.url = outUrl;
          item.state = "success";
          qcRenderFiles();
        };
        const remaining = MIN_PROCESS_MS - (performance.now() - startedAt);
        if (remaining > 0) {
          item.state = "compressing";
          qcRenderFiles();
          item.waitTimer = window.setTimeout(finalize, remaining);
        } else {
          finalize();
        }
        return;
      } else {
        let msg = `Compression failed (HTTP ${xhr.status}).`;
        try {
          const text = await xhr.response.text();
          const json = JSON.parse(text);
          if (json && json.detail) msg = json.detail;
        } catch { /* ignore */ }
        item.error = msg;
        item.state = "error";
      }
      qcRenderFiles();
    });

    xhr.addEventListener("error", () => {
      item.error = "Could not reach the server. Please try again.";
      item.state = "error";
      qcRenderFiles();
    });

    xhr.send(fd);
  }

  function qcHandleFiles(fileList) {
    if (!fileList || fileList.length === 0) return;
    qcShowError("");
    const incoming = Array.from(fileList);
    const rejected = [];

    incoming.forEach((file) => {
      const ext = getExt(file.name);
      if (ext !== ".pdf") {
        rejected.push(`"${file.name}" is not a PDF file.`);
        return;
      }
      if (file.size === 0) {
        rejected.push(`"${file.name}" is empty.`);
        return;
      }
      if (file.size > maxUploadMb * 1024 * 1024) {
        rejected.push(`"${file.name}" exceeds the ${maxUploadMb} MB limit.`);
        return;
      }
      const item = {
        id: qcNextId++,
        file,
        state: "uploading",
        uploadPct: 0,
        origBytes: file.size,
        newBytes: 0,
        outName: "",
        url: null,
        error: "",
        stripMetadata: qcGetStripMetadata(),
      };
      qcItems.unshift(item);
      qcCompressItem(item);
    });

    if (qcFileInput) qcFileInput.value = "";
    if (rejected.length > 0) qcShowError(rejected[0]);
    qcSyncCardState();
  }

  if (qcDropzone && qcFileInput) {
    qcDropzone.addEventListener("click", (e) => {
      if (e.target.closest("#qc-browse-btn")) return;
      qcFileInput.click();
    });
    qcDropzone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        qcFileInput.click();
      }
    });
    if (qcBrowseBtn) {
      qcBrowseBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        qcFileInput.click();
      });
    }
    if (qcAddMoreBtn) qcAddMoreBtn.addEventListener("click", () => qcFileInput.click());
    qcFileInput.addEventListener("change", () => qcHandleFiles(qcFileInput.files));

    ["dragenter", "dragover"].forEach((ev) => {
      qcDropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        qcDropzone.classList.add("drag-active");
        if (qcCard) qcCard.dataset.state = "drag-over";
      });
    });
    ["dragleave", "drop"].forEach((ev) => {
      qcDropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        qcDropzone.classList.remove("drag-active");
        qcSyncCardState();
      });
    });
    qcDropzone.addEventListener("drop", (e) => {
      if (e.dataTransfer && e.dataTransfer.files) qcHandleFiles(e.dataTransfer.files);
    });
  }

  if (qcErrorDismiss) {
    qcErrorDismiss.addEventListener("click", () => {
      qcShowError("");
      qcSyncCardState();
    });
  }
  if (qcClearAllBtn) {
    qcClearAllBtn.addEventListener("click", () => {
      qcItems.forEach((i) => {
        if (i.waitTimer) { window.clearTimeout(i.waitTimer); i.waitTimer = null; }
        if (i.url) URL.revokeObjectURL(i.url);
      });
      qcItems = [];
      qcShowError("");
      qcRenderFiles();
    });
  }
  if (qcPreviewClose) qcPreviewClose.addEventListener("click", qcClosePreview);

  window.addEventListener("beforeunload", () => {
    qcItems.forEach((i) => { if (i.url) URL.revokeObjectURL(i.url); });
  });

  function initFaqAnimations() {
    document.querySelectorAll(".faq-item").forEach((details) => {
      const summary = details.querySelector("summary");
      const answer = details.querySelector("p");
      if (!summary || !answer || details.dataset.enhanced === "1") return;
      details.dataset.enhanced = "1";

      const icon = document.createElement("span");
      icon.className = "faq-icon";
      icon.setAttribute("aria-hidden", "true");
      summary.appendChild(icon);

      const panel = document.createElement("div");
      panel.className = "faq-panel";
      const inner = document.createElement("div");
      inner.className = "faq-panel-inner";
      answer.parentNode.insertBefore(panel, answer);
      inner.appendChild(answer);
      panel.appendChild(inner);

      if (details.open) details.classList.add("is-open");

      let closeTimer = null;
      summary.addEventListener("click", (e) => {
        e.preventDefault();
        if (closeTimer) {
          window.clearTimeout(closeTimer);
          closeTimer = null;
        }
        const willOpen = !details.classList.contains("is-open");
        if (willOpen) {
          details.open = true;
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              details.classList.add("is-open");
            });
          });
        } else {
          details.classList.remove("is-open");
          closeTimer = window.setTimeout(() => {
            if (!details.classList.contains("is-open")) details.open = false;
            closeTimer = null;
          }, 340);
        }
      });
    });
  }

  // Cloud / URL Import Modal (Google Drive share links, Dropbox share links, direct URLs)
  const importModal = document.getElementById("import-modal");
  const importModalTitle = document.getElementById("import-modal-title");
  const importModalKicker = document.getElementById("import-modal-kicker");
  const importModalDesc = document.getElementById("import-modal-desc");
  const importModalNote = document.getElementById("import-modal-note");
  const importModalForm = document.getElementById("import-modal-form");
  const importUrlInput = document.getElementById("import-url-input");
  const importModalError = document.getElementById("import-modal-error");
  const importModalClose = document.getElementById("import-modal-close");
  const importModalCancel = document.getElementById("import-modal-cancel");
  const importModalSubmit = document.getElementById("import-modal-submit");
  let importTarget = "tool"; // "qc" | "tool"

  const IMPORT_COPY = {
    gdrive: {
      kicker: "GOOGLE DRIVE",
      title: "Import from Google Drive",
      desc: "Paste a shared Google Drive file link (set sharing to 'Anyone with the link').",
      placeholder: "https://drive.google.com/file/d/.../view",
      note: "Public share links work immediately. Private account browsing requires GOOGLE_DRIVE_API_KEY and GOOGLE_DRIVE_CLIENT_ID.",
    },
    dropbox: {
      kicker: "DROPBOX",
      title: "Import from Dropbox",
      desc: "Paste a shared Dropbox file link and DocPress will download it automatically.",
      placeholder: "https://www.dropbox.com/s/.../document.pdf?dl=0",
      note: "Public share links work immediately. Native Dropbox Chooser requires DROPBOX_APP_KEY.",
    },
    url: {
      kicker: "REMOTE URL",
      title: "Import from URL",
      desc: "Paste a direct http:// or https:// link to any supported PDF, Office doc, or image.",
      placeholder: "https://example.com/document.pdf",
      note: "Private/local network addresses are blocked for security. Max size follows your server upload limit.",
    },
  };

  function openImportModal(src, target) {
    if (!importModal) return;
    importTarget = target || "tool";
    const meta = IMPORT_COPY[src] || IMPORT_COPY.url;
    importModalKicker.textContent = meta.kicker;
    importModalTitle.textContent = meta.title;
    importModalDesc.textContent = meta.desc;
    importUrlInput.placeholder = meta.placeholder;
    importModalNote.textContent = meta.note;
    importUrlInput.value = "";
    importModalError.textContent = "";
    importModalError.hidden = true;
    importModalSubmit.disabled = false;
    importModalSubmit.textContent = "Import file";
    importModal.hidden = false;
    window.setTimeout(() => importUrlInput.focus(), 40);
  }

  function closeImportModal() {
    if (importModal) importModal.hidden = true;
  }

  document.querySelectorAll(".import-src-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openImportModal(btn.getAttribute("data-import-src"), btn.getAttribute("data-import-target"));
    });
  });

  if (importModalClose) importModalClose.addEventListener("click", closeImportModal);
  if (importModalCancel) importModalCancel.addEventListener("click", closeImportModal);
  if (importModal) {
    importModal.addEventListener("click", (e) => {
      if (e.target === importModal) closeImportModal();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !importModal.hidden) closeImportModal();
    });
  }

  if (importModalForm) {
    importModalForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const urlVal = importUrlInput.value.trim();
      if (!urlVal) return;
      importModalError.hidden = true;
      importModalSubmit.disabled = true;
      importModalSubmit.textContent = "Downloading…";

      try {
        const fd = new FormData();
        fd.append("url", urlVal);
        const res = await fetch("/api/tools/fetch-url", { method: "POST", body: fd });
        if (!res.ok) {
          let msg = `Could not import file (HTTP ${res.status}).`;
          try {
            const d = await res.json();
            if (d && d.detail) msg = d.detail;
          } catch { /* ignore */ }
          importModalError.textContent = msg;
          importModalError.hidden = false;
          return;
        }
        const blob = await res.blob();
        const fileName = parseFilename(res.headers.get("Content-Disposition"), "imported_file.pdf");
        const fetchedFile = new File([blob], fileName, { type: blob.type || "application/octet-stream" });
        closeImportModal();
        if (importTarget === "qc") qcHandleFiles([fetchedFile]);
        else await handleIncomingFiles([fetchedFile]);
      } catch {
        importModalError.textContent = "Could not reach the server to fetch that URL.";
        importModalError.hidden = false;
      } finally {
        importModalSubmit.disabled = false;
        importModalSubmit.textContent = "Import file";
      }
    });
  }

  if (toolSections) {
    toolSections.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".tool-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${Math.round(e.clientX - rect.left)}px`);
      card.style.setProperty("--my", `${Math.round(e.clientY - rect.top)}px`);
    }, { passive: true });
  }

  initTheme();
  mountLedgerRigs();
  initFaqAnimations();
  updateNavSuiteCounts();
  handleRoute();
  checkHealth();
})();
