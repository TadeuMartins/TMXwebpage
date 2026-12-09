// Gera termos/, privacidade/ e dpa/ (index.html) a partir dos .md desta pasta.
// Uso: node _legal-src/build.cjs "9 de dezembro de 2026"
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA = process.argv[2] || "{{DATA}}";
const DPO_EMAIL = "sergio.souza@tauon.com.br";
const PAGES = [
  { slug: "termos", file: "termos.md", title: "Termos de Uso" },
  { slug: "privacidade", file: "privacidade.md", title: "Política de Privacidade" },
  { slug: "dpa", file: "dpa.md", title: "Acordo de Tratamento de Dados" },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const slugify = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function inline(s) {
  let out = esc(s);
  out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  out = out.replace(/([A-Za-z0-9._%+-]+@tauon\.com\.br)/g, '<a href="mailto:$1">$1</a>');
  return out;
}
function md2html(md) {
  const lines = md.split(/\r?\n/);
  const html = []; const toc = [];
  let i = 0, h1 = "";
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith("# ")) { h1 = l.slice(2).trim(); i++; continue; }
    if (l.startsWith("## ")) {
      const t = l.slice(3).trim(); const id = slugify(t);
      toc.push({ id, t }); html.push(`<h2 id="${id}">${inline(t)}</h2>`); i++; continue;
    }
    if (l.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) { rows.push(lines[i]); i++; }
      const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(rows[0]); const body = rows.slice(2).map(cells);
      html.push('<div class="tbl"><table><thead><tr>' + head.map((c) => `<th>${inline(c)}</th>`).join("") +
        "</tr></thead><tbody>" + body.map((r) => "<tr>" + r.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>").join("") +
        "</tbody></table></div>");
      continue;
    }
    if (l.startsWith("- ")) {
      const items = [];
      while (i < lines.length && lines[i].startsWith("- ")) { items.push(lines[i].slice(2)); i++; }
      html.push("<ul>" + items.map((t) => `<li>${inline(t)}</li>`).join("") + "</ul>");
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#|\||- )/.test(lines[i])) { para.push(lines[i]); i++; }
    html.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return { h1, body: html.join("\n"), toc };
}
function page(p, h1, body, toc) {
  const nav = PAGES.map((q) => `<a href="/${q.slug}/"${q.slug === p.slug ? ' aria-current="page"' : ""}>${q.title}</a>`).join("");
  const tocHtml = toc.map((t) => `<li><a href="#${t.id}">${esc(t.t)}</a></li>`).join("");
  const title = h1.includes("TAUON") ? h1 : `${h1} — TAUON`;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<meta name="theme-color" content="#1d4ed8"/>
<title>${esc(title)}</title>
<meta name="description" content="${esc(h1)} — TAUON Project Intelligence, fornecido pela Scriptos Tech.">
<link rel="canonical" href="https://tauon.com.br/${p.slug}/">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231d4ed8'/%3E%3Ctext x='50%25' y='54%25' text-anchor='middle' dominant-baseline='middle' font-family='Inter,system-ui,sans-serif' font-weight='800' font-size='34' fill='white'%3E%CF%80%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
:root{--brand:#1d4ed8;--ink:#0f172a;--muted:#475569;--line:#e2e8f0;--bg:#f8fafc}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;color:var(--ink);background:var(--bg);line-height:1.65;font-size:16px}
header{background:#fff;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:10}
.bar{max-width:1080px;margin:0 auto;padding:14px 20px;display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.logo{font-weight:800;font-size:20px;color:var(--ink);text-decoration:none;letter-spacing:-.02em}
.logo span{color:var(--brand)}
nav{display:flex;gap:16px;flex-wrap:wrap;margin-left:auto}
nav a{color:var(--muted);text-decoration:none;font-weight:500;font-size:14px}
nav a[aria-current]{color:var(--brand)}
.wrap{max-width:1080px;margin:0 auto;padding:32px 20px 64px;display:grid;grid-template-columns:240px 1fr;gap:40px}
aside{position:sticky;top:80px;align-self:start;font-size:13px}
aside p{font-weight:600;color:var(--muted);margin:0 0 8px;text-transform:uppercase;letter-spacing:.05em;font-size:11px}
aside ol{list-style:none;margin:0;padding:0}aside li{margin:4px 0}
aside a{color:var(--muted);text-decoration:none}aside a:hover{color:var(--brand)}
article{background:#fff;border:1px solid var(--line);border-radius:12px;padding:40px 44px}
h1{font-size:32px;line-height:1.2;letter-spacing:-.02em;margin:0 0 12px}
h2{font-size:19px;margin:36px 0 10px;scroll-margin-top:90px}
p,li{color:#1e293b}a{color:var(--brand)}
.meta{color:var(--muted);font-size:14px;margin:0 0 8px}
.tbl{overflow-x:auto;margin:16px 0}
table{border-collapse:collapse;width:100%;font-size:14px}
th,td{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}
th{background:#f1f5f9;font-weight:600}
footer{text-align:center;color:var(--muted);font-size:13px;padding:0 20px 40px}
@media(max-width:820px){.wrap{grid-template-columns:1fr}aside{position:static}article{padding:24px 20px}h1{font-size:26px}}
@media print{header,aside,footer{display:none}.wrap{display:block;padding:0}article{border:0;padding:0}}
</style>
</head>
<body>
<header><div class="bar"><a class="logo" href="/">TAU<span>ON</span></a><nav>${nav}</nav></div></header>
<div class="wrap">
<aside><p>Nesta página</p><ol>${tocHtml}</ol></aside>
<article>
<h1>${esc(h1)}</h1>
${body}
</article>
</div>
<footer>© ${new Date().getFullYear()} Scriptos Tech Desenvolvimento e Licenciamento de Softwares Ltda · CNPJ 55.454.034/0001-48 · Belo Horizonte/MG</footer>
</body>
</html>
`;
}
for (const p of PAGES) {
  const md = fs.readFileSync(path.join(__dirname, p.file), "utf8")
    .replace(/\{\{DATA\}\}/g, DATA).replace(/\{\{DPO_EMAIL\}\}/g, DPO_EMAIL);
  const { h1, body, toc } = md2html(md);
  const body2 = body.replace(/^<p>(Versão [^<]*?)(<\/p>)/m, '<p class="meta">$1$2');
  const dir = path.join(ROOT, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page(p, h1, body2, toc));
  console.log("ok", p.slug, toc.length, "secoes");
}
