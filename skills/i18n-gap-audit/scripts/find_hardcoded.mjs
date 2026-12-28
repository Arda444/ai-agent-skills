#!/usr/bin/env node
// Expo/React Native: kullanıcıya görünen ama t() ile bağlanmamış metinleri bulur (düzenli ifadelerle).
// Salt-okunur. Çıktı: dosya:satır | tür | metin | önerilen anahtar | yönetim ekranı.
import fs from 'node:fs';
import path from 'node:path';

const HELP = `Kullanım: node find_hardcoded.mjs --root <kaynak> [--out rapor.tsv] [--json] [--min 2]

Taranan desenler (.tsx/.jsx/.ts/.js):
  <Text ...>Düz metin</Text> ve JSX metin çocukları
  title= / placeholder= / label= / accessibilityLabel= / message= / subtitle= string prop'ları
  Alert.alert("...") ve Toast/showMessage("...") ilk argümanları
Atlananlar: t("...") içerenler, import/require satırları, yorumlar, testler, node_modules, i18n klasörü.
Admin ekranları (yolunda "admin" geçen) için "admin" sütunu 1 olur.

Seçenekler:
  --root DIR     taranacak kök (varsayılan: ./src)
  --out FILE     TSV yaz (yoksa stdout'a özet + ilk 50 satır)
  --json         stdout'a JSON
  --min N        en az N harf içeren metinler (varsayılan 2)
  --summary      yalnız modül bazlı sayılar
Çıkış kodu: 0 (bulgu olsa da). Dosya değiştirmez.`;

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) { console.log(HELP); process.exit(0); }
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const root = path.resolve(opt('--root', 'src'));
const out = opt('--out', null);
const minLetters = Number(opt('--min', 2));
const asJson = args.includes('--json');
const summaryOnly = args.includes('--summary');

if (!fs.existsSync(root)) { console.error(`Kök bulunamadı: ${root}`); process.exit(1); }

const EXT = new Set(['.tsx', '.jsx', '.ts', '.js']);
const SKIP_DIR = new Set(['node_modules', '.git', 'i18n', 'locales', '__tests__', 'tests', 'build', 'dist', '.expo']);
function walk(d, acc = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIR.has(e.name)) walk(path.join(d, e.name), acc); }
    else if (e.isFile() && EXT.has(path.extname(e.name)) && !/\.(test|spec|d)\.[jt]sx?$/.test(e.name)) acc.push(path.join(d, e.name));
  }
  return acc;
}

const LETTER = /\p{L}/gu;
const letters = (s) => (s.match(LETTER) || []).length;
const looksLikeCode = (s) => /^[a-z0-9]+[_.\-/#:@][a-z0-9_.\-/#:@]+$/i.test(s) && !/\s/.test(s) && !/[çğıöşüÇĞİÖŞÜ]/.test(s) && s === s.toLowerCase();
const isNoise = (s) => /^(https?:|\.\/|#[0-9a-f]{3,8}$|rgba?\()/i.test(s) || /^[\d\s.,:%+\-/()]*$/.test(s);

function camel(words) {
  const w = words.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^A-Za-z0-9 ]+/g, ' ').trim().split(/\s+/).slice(0, 4);
  if (!w.length || !w[0]) return 'text';
  return w.map((x, i) => (i ? x[0].toUpperCase() + x.slice(1).toLowerCase() : x.toLowerCase())).join('');
}
function moduleOf(file) {
  const rel = path.relative(root, file).replace(/\\/g, '/');
  const parts = rel.split('/').filter((p) => !/^\(.*\)$/.test(p));
  const base = parts[parts.length - 1].replace(/\.[jt]sx?$/, '');
  const mod = base === 'index' || base === '_layout' ? parts[parts.length - 2] || base : base;
  // SepetBilgisi -> sepetBilgisi, yeni-liste -> yeniListe
  return camel(mod.replace(/[[\]]/g, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' '));
}

const PATTERNS = [
  ['jsx-text', />\s*([^<>{}\n`]*\p{L}[^<>{}\n`]*?)\s*</gu],
  ['prop', /\b(?:title|placeholder|label|accessibilityLabel|accessibilityHint|message|subtitle|headerTitle|buttonText|description)\s*=\s*["']([^"'\n]+)["']/g],
  ['prop-obj', /\b(?:title|headerTitle|tabBarLabel|placeholder|label|message|subtitle|description)\s*:\s*["']([^"'\n]+)["']/g],
  ['alert', /\b(?:Alert\.alert|Toast\.show|showMessage|toast)\s*\(\s*["'`]([^"'`\n]+)["'`]/g],
];

const rows = [];
for (const file of walk(root)) {
  const rel = path.relative(root, file).replace(/\\/g, '/');
  const admin = /admin/i.test(rel) ? 1 : 0;
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  let inBlock = false;
  lines.forEach((line, i) => {
    const trimmed = line.trim();
    if (inBlock) { if (trimmed.includes('*/')) inBlock = false; return; }
    if (trimmed.startsWith('/*')) { if (!trimmed.includes('*/')) inBlock = true; return; }
    if (trimmed.startsWith('//') || /^(import|export \* from)\b/.test(trimmed) || /\brequire\(/.test(trimmed) || /console\.(log|warn|error)/.test(trimmed)) return;
    for (const [kind, re] of PATTERNS) {
      if (kind === 'jsx-text' && !/\.[jt]sx$/.test(file)) continue;
      if (kind === 'prop-obj' && !/\.[jt]sx?$/.test(file)) continue;
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(line))) {
        const text = m[1].trim();
        if (letters(text) < minLetters || looksLikeCode(text) || isNoise(text)) continue;
        if (kind === 'jsx-text' && (/^[(,:?);|&]/.test(text) || /\b(Promise|number|string|boolean|ComponentType|ReactNode|void)\b/.test(text) || /[=;]|=>|&&|\|\|/.test(text) || /^\w+$/.test(text) && /[A-Z]/.test(text[0]) && line.includes(`<${text}`))) continue;
        const mod = moduleOf(file);
        rows.push({ file: rel, line: i + 1, kind, text, key: `${mod}.${camel(text)}`, admin });
      }
    }
  });
}

const byModule = {};
for (const r of rows) byModule[r.file.split('/').slice(0, -1).join('/') || '.'] = (byModule[r.file.split('/').slice(0, -1).join('/') || '.'] || 0) + 1;

if (asJson) { console.log(JSON.stringify({ root, total: rows.length, admin: rows.filter((r) => r.admin).length, byModule, rows }, null, 2)); process.exit(0); }
const tsv = ['dosya:satır\ttür\tmetin\tönerilen_anahtar\tadmin', ...rows.map((r) => `${r.file}:${r.line}\t${r.kind}\t${r.text.replace(/\t/g, ' ')}\t${r.key}\t${r.admin}`)].join('\n');
if (out) fs.writeFileSync(out, tsv, { encoding: 'utf8', flag: 'wx' });
console.log(`Kök: ${root}`);
console.log(`Toplam aday: ${rows.length} (admin: ${rows.filter((r) => r.admin).length}, kullanıcı: ${rows.filter((r) => !r.admin).length})`);
for (const [k, v] of Object.entries(byModule).sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`  ${String(v).padStart(4)}  ${k}`);
if (!summaryOnly && !out) console.log('\n' + tsv.split('\n').slice(0, 51).join('\n'));
if (out) console.log(`TSV: ${out}`);
