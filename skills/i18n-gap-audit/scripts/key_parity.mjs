#!/usr/bin/env node
// Locale JSON dosyalarında anahtar eşitliğini denetler (iç içe anahtarlar düzleştirilir: a.b.c).
// Salt-okunur.
import fs from 'node:fs';
import path from 'node:path';

const HELP = `Kullanım: node key_parity.mjs --dir <locales> [--base tr] [--ref en] [--list] [--json] [--strict]

Her <dil>.json için kaynak dile (--base, varsayılan tr; --base '*' = tüm dillerin anahtar birleşimi) göre:
  eksik   : kaynakta olup dilde olmayan anahtarlar
  fazla   : dilde olup kaynakta olmayan anahtarlar
  boş     : değeri "" olan anahtarlar
  kopya   : değeri --ref (varsayılan en) ile birebir aynı olan metinler (çevrilmemiş olabilir;
            yalnız bilgi — marka adları/sayılar normalde aynı kalır)
Seçenekler:
  --list    eksik/fazla anahtarları tek tek yaz (varsayılan: ilk 20)
  --json    JSON çıktı
  --strict  eksik/fazla/boş varsa çıkış kodu 2
Dosya değiştirmez.`;

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0); }
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = path.resolve(opt('--dir', 'locales'));
const base = opt('--base', 'tr');
const ref = opt('--ref', 'en');
const listAll = args.includes('--list');

if (!fs.existsSync(dir)) { console.error(`Klasör yok: ${dir}`); process.exit(1); }

export function flatten(obj, prefix = '', out = Object.create(null)) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out);
    else if (Array.isArray(v)) v.forEach((x, i) => (x && typeof x === 'object' ? flatten(x, `${key}.${i}`, out) : (out[`${key}.${i}`] = x)));
    else out[key] = v;
  }
  return out;
}

const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
const data = Object.create(null);
if (!files.length) { console.error('Dil dosyası bulunamadı.'); process.exit(1); }
for (const f of files) data[path.basename(f, '.json')] = flatten(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
if (base !== '*' && !data[base]) { console.error(`Kaynak dil dosyası yok: ${base}.json`); process.exit(1); }

const baseKeys = base === '*' ? new Set(Object.values(data).flatMap((m) => Object.keys(m))) : new Set(Object.keys(data[base]));
const report = Object.create(null);
let problems = 0;
for (const [lang, map] of Object.entries(data)) {
  const keys = new Set(Object.keys(map));
  const missing = [...baseKeys].filter((k) => !keys.has(k));
  const extra = [...keys].filter((k) => !baseKeys.has(k));
  const empty = [...keys].filter((k) => map[k] === null || (typeof map[k] === 'string' && !map[k].trim()));
  const same = lang !== ref && data[ref] ? [...keys].filter((k) => typeof map[k] === 'string' && /\p{L}{3,}/u.test(map[k]) && map[k] === data[ref][k]) : [];
  problems += missing.length + extra.length + empty.length;
  report[lang] = { count: keys.size, missing, extra, empty, sameAsRef: same.length };
}

if (args.includes('--json')) {
  console.log(JSON.stringify({ dir, base, ref, report }, null, 2));
} else {
  console.log(`Klasör: ${dir}  kaynak: ${base} (${baseKeys.size} anahtar)  referans: ${ref}`);
  console.log('dil   anahtar  eksik  fazla  boş  ref-ile-aynı');
  for (const [lang, r] of Object.entries(report)) {
    console.log(`${lang.padEnd(5)} ${String(r.count).padStart(7)} ${String(r.missing.length).padStart(6)} ${String(r.extra.length).padStart(6)} ${String(r.empty.length).padStart(4)} ${String(r.sameAsRef).padStart(13)}`);
  }
  for (const [lang, r] of Object.entries(report)) {
    const lim = listAll ? Infinity : 20;
    if (r.empty.length) console.log('[' + lang + '] boş: ' + r.empty.slice(0, lim).join(', '));
    if (r.missing.length) console.log(`\n[${lang}] eksik: ${r.missing.slice(0, lim).join(', ')}${r.missing.length > lim ? ' …' : ''}`);
    if (r.extra.length) console.log(`[${lang}] fazla: ${r.extra.slice(0, lim).join(', ')}${r.extra.length > lim ? ' …' : ''}`);
  }
  console.log(`\nToplam sorun (eksik+fazla+boş): ${problems}`);
}
process.exit(args.includes('--strict') && problems ? 2 : 0);
