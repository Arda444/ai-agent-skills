#!/usr/bin/env node
// Yerel dosyaları inceler. Uygulama kodunu veya EAS komutlarını çalıştırmaz.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const help = `node preflight.mjs --project <klasör> --profile <profil> --expect <sürüm>
  [--platform ios|android|all] [--build <numara>] [--version-code <kod>]
  [--watch] [--wear] [--wear-code <kod>] [--json]
Çıkış kodları 0 kontrol tamamlandı, 1 okuma veya kullanım hatası, 2 uyuşmazlık.
Uzak sürüm numaraları ve dinamik değerler ayrıca doğrulanmalıdır.`;
const flags = ['watch', 'wear', 'json'];
const values = ['project', 'profile', 'platform', 'expect', 'build', 'version-code', 'wear-code'];
const options = { help: { type: 'boolean', short: 'h' } };
for (const key of values) options[key] = { type: 'string' };
for (const key of flags) options[key] = { type: 'boolean' };

function inspect(args) {
  const root = fs.realpathSync(args.project ?? '.');
  const platform = args.platform ?? 'all';
  const profile = args.profile ?? 'production';
  const checks = [];
  const info = {};
  const check = (status, name, detail) => checks.push({ status, name, detail });
  const fail = (name, message) => check('UYUŞMAZLIK', name, message);
  const warn = (name, message) => check('UYARI', name, message);
  function compare(name, actual, expected) {
    if (expected == null) return;
    const match = actual != null && String(actual) === String(expected);
    check(match ? 'OK' : 'UYUŞMAZLIK', name, `Okunan ${actual ?? 'yok'}, beklenen ${expected}`);
  }

  // Bağlantılar üzerinden proje dizini dışına çıkma.
  function local(file) {
    const full = path.join(root, file);
    if (!fs.existsSync(full)) return null;
    const rel = path.relative(root, fs.realpathSync(full));
    if (path.isAbsolute(rel) || rel === '..' || rel.startsWith('..' + path.sep)) throw new Error();
    return full;
  }
  const read = file => fs.readFileSync(local(file), 'utf8').replace(/^\uFEFF/, '');
  const config = JSON.parse(read('app.json'));
  const app = config.expo ?? config;
  const eas = JSON.parse(read('eas.json'));
  info.version = app.version ?? null;
  if (args.expect) compare('version', app.version, args.expect);
  else warn('version', 'Hedef sürüm verilmedi.');
  const variables = new Set();
  for (const ext of ['js', 'ts', 'mjs', 'cjs']) {
    const file = 'app.config.' + ext;
    if (!local(file)) continue;
    const source = read(file);
    info.appConfig = file;
    for (const match of source.matchAll(/process\.env\.([A-Z0-9_]+)/g)) variables.add(match[1]);
    if (/\b(version|versionCode|buildNumber)\s*[:=]/.test(source))
      warn(file, 'Dinamik ayarlar sürüm değerlerini değiştirebilir.');
    if (/throw\s+new\s+Error/.test(source))
      warn(file, 'Derlemeyi durdurabilecek koşulları ve ortam değişkenlerini inceleyin.');
  }
  info.appConfigEnvNames = [...variables];

  function resolve(table, name) {
    const chain = [];
    let current = name;
    while (current) {
      if (chain.includes(current) || !Object.hasOwn(table ?? {}, current)) {
        fail('profile', 'Profil bulunamadı veya kalıtım döngüsü var.');
        return null;
      }
      chain.unshift(current);
      current = table[current].extends;
    }
    const merged = {};
    for (const key of chain) {
      const item = table[key];
      const nested = {};
      for (const field of ['env', 'android', 'ios']) {
        const base = merged[field] ?? {};
        const next = item[field] ?? {};
        nested[field] = { ...base, ...next };
        if (field !== 'env') nested[field].env = { ...base.env, ...next.env };
      }
      Object.assign(merged, item, nested);
    }
    return { ...merged, chain };
  }

  function endpoint(value) {
    if (!value) return null;
    try {
      const url = new URL(value);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
      return url.origin;
    } catch {
      return '(dinamik veya geçersiz adres)';
    }
  }

  const prof = resolve(eas.build, profile);
  if (prof) {
    const mode = eas.cli?.appVersionSource;
    const store = (prof.distribution ?? 'store') === 'store';
    Object.assign(info, {
      appVersionSource: mode ?? null, profileChain: prof.chain.join(' → '),
      distribution: prof.distribution ?? 'store', environment: prof.environment ?? null,
      channel: prof.channel ?? null, autoIncrement: prof.autoIncrement ?? false,
      androidBuildType: prof.android.buildType ?? 'app-bundle', iosSimulator: !!prof.ios.simulator,
      customGradleCommand: !!prof.android.gradleCommand, envNames: Object.keys(prof.env),
    });
    for (const os of ['ios', 'android']) {
      if (platform !== 'all' && platform !== os) continue;
      const ios = os === 'ios';
      const key = ios ? 'buildNumber' : 'versionCode';
      const name = os + ' ' + key;
      const current = app[os]?.[key] ?? null;
      const increment = prof[os].autoIncrement ?? prof.autoIncrement ?? false;
      const expected = ios ? args.build : args['version-code'] ?? (platform === 'android' ? args.build : null);
      let effective = null;
      if (mode !== 'local') warn(name, 'Sürüm kaynağı uzak veya belirsiz. EAS üzerinden doğrulayın.');
      else if (increment === 'version') warn(name, 'Otomatik sürüm değişikliğini ayrıca doğrulayın.');
      else if (current == null) warn(name, 'Yerel numara tanımlanmamış.');
      else if (!increment) effective = current;
      else if ((increment === true || increment === key) && /^\d+$/.test(String(current)))
        effective = Number(current) + 1;
      else warn(name, 'Otomatik artışın sonucunu elle doğrulayın.');
      info[ios ? 'iosBuildNumber' : 'androidVersionCode'] = { appJson: current, effective };
      if (effective != null) compare(name, effective, expected);
      else if (mode === 'local' && expected != null) fail(name, 'Hedef numara doğrulanamadı.');
      const env = { ...prof.env, ...prof[os].env };
      const apiUrl = endpoint(env.EXPO_PUBLIC_API_URL);
      const aiApiUrl = endpoint(env.EXPO_PUBLIC_AI_API_URL);
      const flag = String(env.EXPO_PUBLIC_STORE_BUILD);
      info[os + 'Environment'] = { apiUrl, aiApiUrl, storeBuild: ['0', '1'].includes(flag) ? flag : null, envNames: Object.keys(env) };
      if (store && [apiUrl, aiApiUrl].some(v => /test|staging|localhost|127\.0\.0\.1|192\.168\./i.test(v)))
        warn(os, 'Mağaza paketi yerel veya deneme servisini kullanıyor olabilir.');
      if (store && flag === '0') warn(os, 'Mağaza işareti devre dışı.');
      if (ios && prof.ios.simulator) warn(os, 'Simülatör derlemesi TestFlight için uygun değildir.');
    }
  }

  const targets = local('targets');
  info.appleWatchTargets = [];
  for (const dir of targets ? fs.readdirSync(targets, { withFileTypes: true }) : []) {
    if (!dir.isDirectory()) continue;
    const base = path.join('targets', dir.name);
    const file = path.join(base, 'expo-target.config.js');
    if (!local(file) || !/type\s*:\s*["']watch["']/.test(read(file))) continue;
    info.appleWatchTargets.push(dir.name);
    if (!args.watch) continue;
    const plist = path.join(base, 'Info.plist');
    const text = local(plist) ? read(plist) : '';
    if (text.includes('$(MARKETING_VERSION)') && text.includes('$(CURRENT_PROJECT_VERSION)'))
      check('OK', 'Apple Watch', 'İki sürüm değişkeni de bulundu.');
    else warn('Apple Watch', 'Saat hedefinin sürüm ve derleme numarasını ayrıca inceleyin.');
  }
  if (args.watch && !info.appleWatchTargets.length) fail('Apple Watch', 'Saat hedefi bulunamadı.');

  const wear = ['android/wear/build.gradle', 'android/wear/build.gradle.kts'].find(local);
  if (wear) {
    const gradle = read(wear);
    const versionName = gradle.match(/^\s*versionName\s*=?\s*['"]([^'"]+)['"]/m)?.[1];
    const code = gradle.match(/^\s*versionCode\s*=?\s*(\d+)\s*(?:\/\/.*)?$/m)?.[1];
    info.wear = { versionName, versionCode: code ? Number(code) : null };
    if (args.wear) {
      compare('Wear OS versionName', versionName, args.expect);
      compare('Wear OS versionCode', code, args['wear-code']);
      const phone = info.androidVersionCode?.effective ?? app.android?.versionCode;
      if (!code || !versionName) warn('Wear OS', 'Gradle değerleri tam okunamadı.');
      if (code && Number(code) === Number(phone)) warn('Wear OS', 'Kodlar eşit. Aynı paket kaydında çakışma olabilir.');
      if (code && Number(code) < Number(phone)) warn('Wear OS', 'Saat kodu daha düşük. Dağıtım aralıklarını doğrulayın.');
    }
  } else if (args.wear) fail('Wear OS', 'Saat modülü bulunamadı.');

  const credentials = [];
  function scan(dir, depth) {
    for (const file of fs.readdirSync(dir, { withFileTypes: true })) {
      if (file.isSymbolicLink() || ['node_modules', '.git', 'build', '.gradle', 'Pods'].includes(file.name)) continue;
      const full = path.join(dir, file.name);
      if (/^(credentials\.json|credentials-backup|google-services\.json|GoogleService-Info\.plist)$|\.(jks|keystore|p12|p8|mobileprovision)$/i.test(file.name))
        credentials.push(path.relative(root, full).split(path.sep).join('/'));
      if (file.isDirectory() && depth < 3) scan(full, depth + 1);
    }
  }
  scan(root, 0);
  info.credentialFiles = credentials;
  if (platform !== 'ios' && !credentials.some(f => /(\.jks|\.keystore|credentials\.json)$/i.test(f)))
    warn('İmzalama', 'Yerel Android imza dosyası görülmedi. Uzak imzalamayı kontrol edin.');
  const submit = Object.hasOwn(eas.submit ?? {}, profile) ? resolve(eas.submit, profile) : null;
  info.submit = submit ? {
    androidTrack: submit.android.track ?? null,
    androidReleaseStatus: submit.android.releaseStatus ?? null,
    iosAscAppId: submit.ios.ascAppId ? 'var' : 'yok',
  } : null;

  const result = { profile, platform, checks, info };
  if (args.json) console.log(JSON.stringify(result, null, 2));
  else {
    console.log('Profil', profile, 'Platform', platform);
    for (const [key, value] of Object.entries(info)) console.log(key, JSON.stringify(value));
    for (const item of checks) console.log('[' + item.status + ']', item.name, item.detail);
  }
  return checks.some(c => c.status === 'UYUŞMAZLIK') ? 2 : 0;
}

try {
  const { values: args } = parseArgs({ options });
  if (args.help) console.log(help);
  else {
    if (!['all', 'ios', 'android'].includes(args.platform ?? 'all') ||
        values.some(k => args[k] != null && !args[k].trim())) throw new Error();
    if (args['wear-code']) args.wear = true;
    process.exitCode = inspect(args);
  }
} catch {
  console.error('Parametreleri, dosya erişimini ve JSON biçimini kontrol edin. Seçenekler için --help kullanın.');
  process.exitCode = 1;
}
