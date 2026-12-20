// Oyunu (../) iPhone uygulamasının içine (www/) kopyalar. Yazı tipleri gömülür, oyun internetsiz açılır.
import fs from "node:fs"; import path from "node:path";
const kok = path.resolve(".."), www = path.resolve("www"), fd = path.join(www, "fonts"); fs.rmSync(www, { recursive: true, force: true }); fs.mkdirSync(fd, { recursive: true });
let html = fs.readFileSync(path.join(kok, "index.html"), "utf8"); const betik = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const f of [...betik, "harita.json"]) fs.copyFileSync(path.join(kok, f), path.join(www, f));
for (const d of ["img", "sehir"]) fs.cpSync(path.join(kok, d), path.join(www, d), { recursive: true });
let css = ""; for (const [p, ws] of Object.entries({ "barlow": [400, 500, 600, 700], "barlow-condensed": [500, 600, 700, 800] })) for (const w of ws) { const b = path.resolve("node_modules/@fontsource", p); for (const q of fs.readFileSync(path.join(b, `${w}.css`), "utf8").split("@font-face").slice(1)) { const m = q.match(/url\(\.\/files\/([^)]+?\.woff2)\)/); if (!m || !/-latin(-ext)?-\d+-normal\.woff2$/.test(m[1])) continue; fs.copyFileSync(path.join(b, "files", m[1]), path.join(fd, m[1])); css += "@font-face" + q.replace(/src:[^;]+;/, `src: url(fonts/${m[1]}) format('woff2');`).replace(/\/\*[^*]*\*\/\s*$/, "") + "\n"; } }
fs.writeFileSync(path.join(www, "fonts.css"), css); fs.copyFileSync("kabuk.js", path.join(www, "kabuk.js"));
html = html.replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="fonts.css">').replace(/<link rel="manifest"[^>]*>/, "").replace('<script src="odeme.js"></script>', '<script src="odeme.js"></script><script src="kabuk.js"></script>');
if (/googleapis/.test(html) || !html.includes("kabuk.js")) throw new Error("index.html dönüştürülemedi");
fs.writeFileSync(path.join(www, "index.html"), html); console.log("www hazır:", betik.length, "betik,", fs.readdirSync(fd).length, "yazı tipi");
