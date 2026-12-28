#!/usr/bin/env node
// Ham hata mesajlarının (error.message, e.toString(), String(err), sunucu yanıtı) doğrudan arayüze aktarıldığı yerleri bulur.
// Salt-okunur.
import fs from 'node:fs';
import path from 'node:path';

const HELP = `Kullanım: node raw_error_scan.mjs --root <kaynak> [--json] [--out rapor.tsv]

Aranan: hata nesnesinden türeyen metnin kullanıcıya gösterilmesi
  - Alert.alert / Toast / showMessage / setError / setHata / setMesaj çağrısında e.message, err.toString(), String(e)
  - JSX içinde {error.message} / {hata.message} / {String(err)}
  - data.message / response.data.message / json.error gibi sunucu metninin doğrudan görüntülenmesi
Her bulgu: dosya:satır | tür | satır kesiti. Bunlar t("errors.xxx") anahtarına bağlanmalı;
günlüklere hassas veri yazılmamalı. Dosya değiştirmez.`;

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0); }
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const root = path.resolve(opt('--root', 'src'));
if (!fs.existsSync(root)) { console.error(`Kök yok: ${root}`); process.exit(1); }

const EXT = new Set(['.tsx', '.jsx', '.ts', '.js']);
const SKIP = new Set(['node_modules', '.git', 'locales', '__tests__', 'tests', 'build', 'dist']);
const walk = (d, acc = []) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(path.join(d, e.name), acc); }
    else if (e.isFile() && EXT.has(path.extname(e.name))) acc.push(path.join(d, e.name));
  }
  return acc;
};

const ERRVAR = '(?:e|err|error|hata|ex|exception|caught|reason|sonuc|result|res|response|json|data)';
const RAW = new RegExp(`\\b${ERRVAR}(?:\\??\\.(?:response\\??\\.)?(?:data\\??\\.)?)(?:message|error|mesaj|detail|title)\\b|\\b${ERRVAR}\\??\\.toString\\(\\)|String\\(\\s*${ERRVAR}\\s*\\)|\\$\\{\\s*${ERRVAR}\\s*\\}`);
const SINK = /\b(Alert\.alert|Toast\.show|showMessage|toast\(|set(?:[A-Z]\w*)?(Error|Hata|Mesaj|Message|Uyari)\w*\s*\(|throw new Error)/;
const JSX = /\{\s*String\(\s*(?:e|err|error|hata)\s*\)|\{\s*(?:String\()?\s*\w*(?:error|hata|err)\w*\??\.(?:message|toString\(\))/i;

const rows = [];
for (const f of walk(root)) {
  const rel = path.relative(root, f).replace(/\\/g, '/');
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    const t = line.trim();
    if (t.startsWith('//') || /console\.(log|warn|error|info|debug)/.test(t) || /logger\.|Sentry\./.test(t)) return;
    let kind = null;
    if (SINK.test(t) && RAW.test(t)) kind = /throw new Error/.test(t) ? 'throw-raw' : 'ui-sink';
    else if (/\.[jt]sx$/.test(f) && JSX.test(t)) kind = 'jsx';
    else if (RAW.test(t) && /(\?\?|\|\|)\s*t\(/.test(t)) kind = 'fallback-raw-first';
    if (kind) rows.push({ file: rel, line: i + 1, kind, admin: /admin/i.test(rel) ? 1 : 0, snippet: t.slice(0, 160) });
  });
}

if (args.includes('--json')) { console.log(JSON.stringify({ root, total: rows.length, rows }, null, 2)); process.exit(0); }
const tsv = ['dosya:satır\ttür\tadmin\tkesit', ...rows.map((r) => `${r.file}:${r.line}\t${r.kind}\t${r.admin}\t${r.snippet.replace(/\t/g, ' ')}`)].join('\n');
const out = opt('--out', null);
if (out) fs.writeFileSync(out, tsv, { encoding: 'utf8', flag: 'wx' });
const by = {};
for (const r of rows) by[r.kind] = (by[r.kind] || 0) + 1;
console.log(`Kök: ${root}\nToplam: ${rows.length} (admin: ${rows.filter((r) => r.admin).length})  ${JSON.stringify(by)}`);
if (!out) console.log(tsv.split('\n').slice(0, 41).join('\n'));
else console.log(`TSV: ${out}`);
