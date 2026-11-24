#!/usr/bin/env node
/**
 * build-board.mjs — dựng MVP Research Board (HTML offline) từ JSON.
 *
 * Dùng:
 *   node build-board.mjs <board.data.json> <output.html> [--allow-missing]
 *
 * Không phụ thuộc package ngoài. Ảnh tính theo đường dẫn tương đối của file JSON.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";

const [, , inputPath, outputPath, ...flags] = process.argv;
const allowMissing = flags.includes("--allow-missing");

if (!inputPath || !outputPath) {
  console.error("Cách dùng: node build-board.mjs <board.data.json> <output.html> [--allow-missing]");
  process.exit(2);
}

const data = JSON.parse(readFileSync(inputPath, "utf8"));
const baseDir = dirname(resolve(inputPath));
const errors = [];
const warnings = [];

if (!Array.isArray(data.flows) || data.flows.length === 0) errors.push("`flows` phải là mảng có ít nhất 1 phần tử.");

const esc = (v = "") =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const slug = (s = "flow") =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || "flow";

const num = (v) => (typeof v === "number" ? v : Number(String(v).replace(",", ".")));

(data.flows || []).forEach((flow, fi) => {
  const at = `flows[${fi}]`;
  if (!flow.title) errors.push(`${at}.title thiếu.`);
  if (!Array.isArray(flow.screens) || flow.screens.length === 0) errors.push(`${at}.screens phải có ít nhất 1 ảnh.`);
  (flow.screens || []).forEach((s, si) => {
    if (!s.img) errors.push(`${at}.screens[${si}].img thiếu.`);
    if (!s.title) errors.push(`${at}.screens[${si}].title thiếu.`);
  });

  const sc = flow.scoring || {};
  ["user", "business", "technical"].forEach((k) => {
    const v = sc[k]?.score;
    if (!(num(v) >= 1 && num(v) <= 5)) errors.push(`${at}.scoring.${k}.score phải trong 1–5.`);
    if (!sc[k]?.note) warnings.push(`${at}.scoring.${k}.note trống — board sẽ khó đọc.`);
  });

  if (flow.total != null) {
    const mean = (num(sc.user?.score) + num(sc.business?.score) + num(sc.technical?.score)) / 3;
    if (Math.abs(Number(num(flow.total)) - mean) > 0.15) {
      warnings.push(`${at}.total=${flow.total} lệch trung bình (${mean.toFixed(1)}).`);
    }
  }
  if (!flow.decision) warnings.push(`${at}.decision trống.`);
});

if (errors.length) {
  console.error("LỖI dữ liệu board:\n- " + errors.join("\n- "));
  process.exit(1);
}
warnings.forEach((w) => console.warn("Cảnh báo: " + w));

const missing = [];
const flowsHtml = data.flows
  .map((flow, fi) => {
    const id = flow.id || slug(flow.title) || `flow-${fi + 1}`;
    const sc = flow.scoring;
    const mean = (num(sc.user.score) + num(sc.business.score) + num(sc.technical.score)) / 3;
    const total = flow.total != null ? Number(num(flow.total)) : Number(mean.toFixed(1));

    const shots = flow.screens
      .map((s, si) => {
        const abs = resolve(baseDir, s.img);
        const src = relative(dirname(resolve(outputPath)), abs).split("\\").join("/");
        if (!existsSync(abs)) missing.push(`${s.img} (flow "${flow.title}")`);
        return `
        <figure class="shot">
          <img src="${esc(src)}" alt="${esc(s.title)}" loading="lazy">
          <figcaption>
            <h3>${si + 1}. ${esc(s.title)}</h3>
            ${s.desc ? `<p>${esc(s.desc)}</p>` : ""}
          </figcaption>
        </figure>`;
      })
      .join('\n        <span class="arrow" aria-hidden="true">→</span>');

    return `
    <section class="flow" id="${esc(id)}">
      <header class="flow-head">
        <h2>${esc(flow.title)}</h2>
        ${flow.description ? `<p class="lede">${esc(flow.description)}</p>` : ""}
      </header>

      <div class="shots">
        ${shots}
      </div>

      <div class="scores">
        ${scoreCol("Mong muốn của User", sc.user)}
        ${scoreCol("Hiệu quả với doanh nghiệp", sc.business)}
        ${scoreCol("Đáp ứng kỹ thuật", sc.technical)}
      </div>

      <footer class="verdict">
        <h3>Tổng điểm MVP</h3>
        <p class="verdict-line"><strong>${total.toFixed(1)}</strong> — ${esc(flow.decision || "chưa kết luận")}${flow.placement ? ` — đặt tại: ${esc(flow.placement)}` : ""}</p>
        ${flow.reason ? `<p class="verdict-body">${esc(flow.reason)}</p>` : ""}
        ${flow.minimalScope ? `<p class="verdict-body"><strong>Phạm vi tối thiểu:</strong> ${esc(flow.minimalScope)}</p>` : ""}
      </footer>
    </section>`;
  })
  .join("\n");

function scoreCol(label, item = {}) {
  return `
        <div class="score">
          <h3>${esc(label)}</h3>
          <p class="score-value">${esc(item.score)}<span>/5</span></p>
          ${item.note ? `<p class="score-note">${esc(item.note)}</p>` : ""}
          ${item.confidence ? `<p class="confidence">${esc(item.confidence)}</p>` : ""}
        </div>`;
}

const toc =
  data.flows.length > 1
    ? `<nav class="toc" aria-label="Mục lục"><strong>Flows:</strong> ${data.flows
        .map((f, i) => `<a href="#${esc(f.id || slug(f.title) || `flow-${i + 1}`)}">${esc(f.title)}</a>`)
        .join("")}</nav>`
    : "";

const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(data.title || "UX Research Board")}</title>
<style>
  :root { --ink:#111; --muted:#6b6b6b; --line:#ececec; --bg:#fff; --soft:#fafafa; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink);
         font-family: "Inter", "Segoe UI", system-ui, -apple-system, Arial, sans-serif;
         -webkit-font-smoothing: antialiased; }
  .page { max-width: 1180px; margin: 0 auto; padding: 0 56px 72px; }
  .topbar { display:flex; align-items:center; justify-content:space-between; gap:16px;
            padding:18px 56px; border-bottom:1px solid var(--line); }
  .topbar .brand { font-size:13px; font-weight:600; letter-spacing:.02em; }
  .avatar { width:34px; height:34px; border-radius:50%; background:#b98cf0; display:block; }
  .topbar .source { font-size:12px; color:var(--muted); display:flex; align-items:center; gap:8px; }
  .doc-head { padding:56px 0 8px; }
  .doc-head h1 { font-size:40px; line-height:1.12; margin:0 0 10px; letter-spacing:-.02em; }
  .doc-head .meta { margin:0; color:var(--muted); font-size:13px; }
  .toc { display:flex; flex-wrap:wrap; gap:8px 16px; padding:20px 0 4px; font-size:13px; }
  .toc a { color:var(--ink); text-decoration:none; border-bottom:1px solid var(--line); padding-bottom:2px; }
  .toc a:hover { border-color:var(--ink); }
  .flow { padding:48px 0 36px; border-top:1px solid var(--line); margin-top:32px;
          break-inside: avoid; page-break-inside: avoid; }
  .flow:first-of-type { border-top:0; }
  .flow-head h2 { font-size:32px; line-height:1.15; margin:0 0 8px; letter-spacing:-.015em; }
  .lede { margin:0; color:var(--muted); font-size:14px; max-width:820px; }
  .shots { display:flex; align-items:flex-start; gap:10px; overflow-x:auto; padding:28px 0 8px; }
  .shot { margin:0; flex:0 0 226px; width:226px; }
  .shot img { width:100%; height:auto; display:block; border-radius:16px; border:1px solid var(--line);
              box-shadow:0 6px 18px rgba(0,0,0,.06); background:var(--soft); }
  .shot figcaption { padding-top:10px; }
  .shot h3 { font-size:13.5px; margin:0 0 4px; line-height:1.3; }
  .shot p { font-size:12px; color:var(--muted); margin:0; line-height:1.45; }
  .arrow { flex:0 0 auto; align-self:center; font-size:18px; color:#9a9a9a; padding:0 2px; }
  .scores { display:grid; grid-template-columns:repeat(3,1fr); border-top:1px solid var(--line);
            margin-top:32px; }
  .score { padding:26px 28px 30px; border-right:1px solid var(--line); }
  .score:first-child { padding-left:0; }
  .score:last-child { border-right:0; }
  .score h3 { font-size:13px; font-weight:600; margin:0 0 14px; }
  .score-value { font-size:34px; font-weight:700; margin:0 0 10px; letter-spacing:-.02em; }
  .score-value span { font-size:16px; font-weight:500; color:var(--muted); margin-left:2px; }
  .score-note { margin:0; font-size:13px; color:#3d3d3d; line-height:1.5; }
  .confidence { margin:8px 0 0; font-size:11.5px; color:var(--muted); font-style:italic; }
  .verdict { padding:30px 0 4px; border-top:1px solid var(--line); margin-top:6px; }
  .verdict h3 { font-size:13px; font-weight:600; margin:0 0 10px; }
  .verdict-line { font-size:24px; line-height:1.35; margin:0 0 10px; letter-spacing:-.01em; }
  .verdict-body { margin:0 0 6px; font-size:13px; color:#3d3d3d; max-width:900px; line-height:1.55; }
  @media (max-width: 900px) {
    .page, .topbar { padding-left:20px; padding-right:20px; }
    .scores { grid-template-columns:1fr; }
    .score { border-right:0; border-bottom:1px solid var(--line); padding-left:0; }
    .arrow { display:none; }
    .doc-head h1 { font-size:30px; }
  }
  @media print {
    .page { max-width:none; padding:0 28px; }
    .topbar { padding:12px 28px; }
    .shot { flex-basis:190px; width:190px; }
    .shots { overflow:visible; }
    .flow { border-top:1px solid var(--line); }
  }
</style>
</head>
<body>
  <div class="topbar">
    <span class="brand">UX Research</span>
    <span class="avatar" aria-hidden="true"></span>
    <span class="source">${esc(data.sourceLabel || "Nguồn Mobbin")}</span>
  </div>

  <main class="page">
    <header class="doc-head">
      <h1>${esc(data.title || "UX Research Board")}</h1>
      <p class="meta">${esc(data.project || "")}${data.date ? ` · ${esc(data.date)}` : ""}${data.author ? ` · ${esc(data.author)}` : ""}</p>
    </header>

    ${toc}
    ${flowsHtml}
  </main>
</body>
</html>
`;

writeFileSync(outputPath, html, "utf8");

if (missing.length) {
  const msg = "Không tìm thấy ảnh:\n- " + [...new Set(missing)].join("\n- ");
  if (allowMissing) console.warn(msg + "\n(đã bỏ qua vì --allow-missing)");
  else {
    console.error(msg + "\nBoard vẫn được ghi nhưng sẽ có ảnh lỗi. Sửa đường dẫn hoặc dùng --allow-missing.");
    process.exit(1);
  }
}

console.log(`Đã ghi ${outputPath} (${data.flows.length} flow).`);
