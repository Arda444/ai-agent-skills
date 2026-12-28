#!/usr/bin/env node
// Her anahtar için yer tutucuların ({{count}}, {name}, %s, %1$d …) tüm dillerde aynı olduğunu denetler.
// Salt-okunur.
import fs from 'node:fs';
import path from 'node:path';

const HELP = `Kullanım: node placeholder_check.mjs --dir <locales> [--base tr] [--json] [--strict] [--list]

Tanınan yer tutucu biçimleri: {{name}} (i18next), {name} (ICU/basit), %s %d %1$s (printf).
Kaynak dildeki (--base) küme ile her dilin kümesi karşılaştırılır; eksik veya fazladan
yer tutucular bildirilir. Sıra dikkate alınmaz. Kaynakta olmayan anahtarlar atlanır (key_parity'nin işi).
--strict: uyuşmazlık varsa çıkış kodu 2. Dosya değiştirmez.`;

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0); }
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = path.resolve(opt('--dir', 'locales'));
const base = opt('--base', 'tr');
if (!fs.existsSync(dir)) { console.error(`Klasör yok: ${dir}`); process.exit(1); }

function flatten(obj, prefix = '', out = Object.create(null)) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') flatten(v, key, out);
    else out[key] = v;
  }
  return out;
}
const PH = /\{\{\s*[\w.-]+\s*\}\}|(?<!\{)\{[A-Za-z_][\w.-]*\}(?!\})|%(?:\d+\$)?[sdif@]/g;
const set = (s) => (typeof s === 'string' ? [...new Set((s.match(PH) || []).map((x) => x.replace(/\s+/g, '')))].sort() : []);

const data = Object.create(null);
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json'))) data[path.basename(f, '.json')] = flatten(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
if (!data[base]) { console.error(`Kaynak dil dosyası yok: ${base}.json`); process.exit(1); }

const issues = [];
let withPh = 0;
for (const [key, val] of Object.entries(data[base])) {
  const b = set(val);
  if (b.length) withPh++;
  for (const [lang, map] of Object.entries(data)) {
    if (lang === base || !(key in map)) continue;
    const l = set(map[key]);
    if (b.join('|') !== l.join('|')) issues.push({ lang, key, expected: b, found: l });
  }
}

if (args.includes('--json')) console.log(JSON.stringify({ dir, base, keysWithPlaceholders: withPh, issues }, null, 2));
else {
  console.log(`Klasör: ${dir}  kaynak: ${base}  yer tutucu içeren anahtar: ${withPh}`);
  const byLang = {};
  for (const i of issues) byLang[i.lang] = (byLang[i.lang] || 0) + 1;
  for (const lang of Object.keys(data).filter((l) => l !== base)) console.log(`  ${lang.padEnd(4)} uyuşmazlık: ${byLang[lang] || 0}`);
  const lim = args.includes('--list') ? Infinity : 30;
  for (const i of issues.slice(0, lim)) console.log(`  [${i.lang}] ${i.key}: beklenen ${i.expected.join(' ') || '(yok)'} | bulunan ${i.found.join(' ') || '(yok)'}`);
  if (issues.length > lim) console.log(`  … ${issues.length - lim} tane daha (--list)`);
  console.log(`Toplam uyuşmazlık: ${issues.length}`);
}
process.exit(args.includes('--strict') && issues.length ? 2 : 0);
