#!/usr/bin/env node
// HTML şablon + dil metinleri -> kesin piksel PNG (Playwright, deviceScaleFactor ile).
// Playwright yalnız render sırasında yüklenir (lazy import); --help ve --plan için gerekmez.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const HELP = `Kullanım:
  node render.mjs --template sablon.html --texts metinler.json --langs tr,en,ar --size 1200x1600 --out <çıktı klasörü>
                  [--source kaynak] [--name 01-liste] [--scale 1] [--css-size 600x800] [--plan]

Şablon: {{anahtar}} yer tutucuları metinler.json'dan doldurulur. Ayrıca {{lang}} ve {{dir}} (rtl/ltr)
  otomatik verilir; <html lang="{{lang}}" dir="{{dir}}"> kullan. Görseller şablona göre göreli yoldan yüklenir.
metinler.json: { "tr": { "baslik": "...", "alt": "..." }, "en": {...}, ... }
  Bir dilde anahtar eksikse render DURUR (uydurma çeviri yok).
Boyut: --size kesin piksel (kaynak görselden okunur, references/sizes.md). Varsayılan CSS boyutu = size/scale.
  --css-size verilirse scale = size/css-size olarak hesaplanır (tam bölünmeli).
Çıktı: <out>/<lang>/<name>.png. Mevcut dosyanın üzerine yazmaz (--force yoksa). Kaynak klasöre yazmayı reddeder
  (--source verilirse ve out onun içindeyse).
--plan: render etmeden üretilecek dosyaları ve eksik anahtarları listeler.
Gerekli: npm i -D playwright && npx playwright install chromium (yoksa net hata verir).`;

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0); }
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const RTL = new Set(['ar', 'ur', 'fa', 'he']);

const template = opt('--template');
const textsPath = opt('--texts');
const outDir = opt('--out');
const size = opt('--size');
if (!template || !textsPath || !outDir || !size) { console.error('Eksik parametre. --help'); process.exit(1); }
if (!/^[1-9]\d*x[1-9]\d*$/.test(size)) { console.error("Geçersiz piksel boyutu."); process.exit(1); }
const [W, H] = size.split('x').map(Number);
let scale = Number(opt('--scale', 1));
const css = opt('--css-size');
let [cw, ch] = [W / scale, H / scale];
if (css) {
  [cw, ch] = css.split('x').map(Number);
  scale = W / cw;
  if (Math.abs(H / ch - scale) > 1e-9) { console.error(`--css-size oranı --size ile uyuşmuyor (${W / cw} vs ${H / ch})`); process.exit(1); }
}
if (!(scale > 0 && cw > 0 && ch > 0) || !Number.isInteger(cw) || !Number.isInteger(ch)) { console.error(`CSS boyutu tam sayı değil: ${cw}x${ch}; --scale/--css-size düzelt`); process.exit(1); }

const source = opt('--source');
function actualPath(file) {
  const resolved = path.resolve(file);
  if (fs.existsSync(resolved)) return fs.realpathSync(resolved);
  const parent = path.dirname(resolved);
  if (parent === resolved) throw new Error('Geçersiz dizin');
  return path.join(actualPath(parent), path.basename(resolved));
}
function within(root, file) {
  const rel = path.relative(actualPath(root), actualPath(file));
  return rel === '' || (!path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep));
}
if (source && within(source, outDir)) {
  console.error('REDDEDİLDİ: çıktı klasörü kaynak klasörün içinde. Orijinallere yazılmaz; yeni klasör ver.');
  process.exit(3);
}

const tpl = fs.readFileSync(template, 'utf8');
const texts = JSON.parse(fs.readFileSync(textsPath, 'utf8'));
const langs = (opt('--langs') || Object.keys(texts).join(',')).split(',').map((s) => s.trim()).filter(Boolean);
const name = opt('--name', path.basename(template, path.extname(template)));
if (!langs.length || langs.some((l) => !/^[a-z]{2,8}(?:[-_][a-z0-9]{1,8})*$/i.test(l))
    || !name || /[\\/:*?"<>|]/.test(name) || /^\.+$/.test(name)) {
  console.error('Dil kodu veya dosya adı geçersiz.'); process.exit(1);
}
const keys = [...new Set([...tpl.matchAll(/\{\{\s*([\w.-]+)\s*\}\}/g)].map((m) => m[1]))].filter((k) => !['lang', 'dir'].includes(k));

const jobs = [];
const missing = [];
for (const lang of langs) {
  const t = texts[lang] || {};
  const miss = keys.filter((k) => !Object.hasOwn(t, k) || t[k] == null || !String(t[k]).trim());
  if (miss.length) missing.push(`${lang}: ${miss.join(', ')}`);
  const vars = { ...t, lang, dir: RTL.has(lang.toLowerCase().split(/[-_]/)[0]) ? 'rtl' : 'ltr' };
  const html = tpl.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, k) => String(vars[k] ?? `{{${k}}}`));
  const file = path.join(outDir, lang, name + '.png');
  if (!within(outDir, file) || (source && within(source, file))) {
    console.error('Çıktı yolu güvenli değil.'); process.exit(3);
  }
  jobs.push({ lang, html, file });
}

console.log(`Şablon: ${template}  boyut: ${W}x${H} (CSS ${cw}x${ch} @${scale}x)  diller: ${langs.join(',')}`);
for (const j of jobs) console.log(`  -> ${j.file}${fs.existsSync(j.file) ? ' (VAR)' : ''}`);
if (missing.length) { console.error(`Eksik metin anahtarları:\n  ${missing.join('\n  ')}\nRender durduruldu.`); process.exit(2); }
if (args.includes('--plan')) process.exit(0);

let chromium;
try { ({ chromium } = await import('playwright')); }
catch { console.error('playwright bulunamadı. Çalışma klasöründe: npm i -D playwright && npx playwright install chromium'); process.exit(1); }

const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: cw, height: ch }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  for (const j of jobs) {
    if (fs.existsSync(j.file) && !args.includes('--force')) { console.log(`  atlandı (var): ${j.file}`); continue; }
    fs.mkdirSync(path.dirname(j.file), { recursive: true });
    const baseURL = pathToFileURL(path.resolve(template)).href;
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
    await page.setContent(j.html, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight);
    if (overflow) console.warn('Taşma olasılığı, yerleşimi kontrol edin: ' + j.file);
    const png = await page.screenshot({ fullPage: false, omitBackground: false });
    fs.writeFileSync(j.file, png, { flag: args.includes('--force') ? 'w' : 'wx' });
    console.log(`  yazıldı: ${j.file}`);
  }
} finally { await browser.close(); }
