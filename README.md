<p align="center">
  <img src="assets/cover.svg" alt="AI Agent Skills · Codex, Claude Code, Cursor" width="100%">
</p>

<p align="center">
  <strong>Türkçe</strong> · <a href="README.en.md">English</a>
</p>

**Kodlama ajanları için beş bağımsız beceri.** Bir dalı gözden geçirmekten mobil sürümü hazırlamaya kadar her iş için yalnızca ihtiyacın olan klasörü al. Her klasörde Türkçe yönergeler, örnekler ve o işe ait yardımcı dosyalar var.

[Beceriler](#beceriler) · [Kurulum](#kurulum) · [Çeviri örneği](#çeviri-örneği) · [Örnek istekler](#örnek-istekler) · [Gereksinimler](#gereksinimler)

## İlk kullanım

Bir alışveriş uygulamasının ödeme ekranını değiştirdiğini düşün. Yeni bir metin ekledin ve değişikliğin diğer dillerde de çalıştığını kontrol etmek istiyorsun.

1. **Dosyaları bul.** [Dal karşılaştırması](skills/git-branch-review/SKILL.md) ile hangi ekranların ve dil dosyalarının değiştiğine bak.
2. **Eksikleri ayır.** [Çeviri denetimi](skills/i18n-gap-audit/SKILL.md) ile yeni metnin her dilde karşılığı olup olmadığını ve değişken adlarını kontrol et.
3. **Davranışı doğrula.** [Paralel inceleme](skills/parallel-defect-audit/SKILL.md) ile sepeti ve ödemeyi ayrı ayrı incelet. Her bulgu için tekrar adımlarını, beklenen sonucu ve gerçekleşen sonucu iste.

Yalnızca metinleri denetleyeceksen ikinci adım yeterli. Her beceriyi ayrı kurup kullanabilirsin.

## Beceriler

| Amaç | Skill | Ne sağlar? |
| --- | --- | --- |
| **Hataları doğrula** | [`parallel-defect-audit`](skills/parallel-defect-audit/SKILL.md) | Projeyi bölümlere ayırır. Her bulguyu kanıtı, önem derecesi ve tekrar adımlarıyla tek listede toplar. |
| **Birleştirmeden önce dalı incele** | [`git-branch-review`](skills/git-branch-review/SKILL.md) | İki dalın farklarını, aynı dosyaya gelen değişiklikleri ve riskli ayarları gösterir. |
| **Çevirileri denetle** | [`i18n-gap-audit`](skills/i18n-gap-audit/SKILL.md) | Eksik anahtarları, kaybolan değişkenleri ve çeviri dışında kalan metinleri bulur. |
| **Mağaza görsellerini yerelleştir** | [`store-visuals-localize`](skills/store-visuals-localize/SKILL.md) | Farklı dillerde görsel üretir, boyutları karşılaştırır ve görselde kalan kaynak dil metinlerini arar. |
| **Expo sürümünü kontrol et** | [`expo-store-release`](skills/expo-store-release/SKILL.md) | Derleme öncesinde sürüm numaralarını, yayın profillerini ve saat uygulaması ayarlarını karşılaştırır. |

## Kurulum

Depoyu projenin yanına indir.

```sh
git clone --depth 1 --branch kaynak https://github.com/Arda444/ai-agent-skills.git
```

[skills/](skills/) içinden seçtiğin klasörü tüm içeriğiyle birlikte hedef projeye kopyala. Aşağıdaki tabloda kullandığın araca ait yolu seç. Aynı adlı klasör zaten varsa önce içerikleri karşılaştır.

| Araç | Projedeki klasör | Kurulumdan sonra örnek dosya |
| --- | --- | --- |
| [Codex](https://developers.openai.com/codex/skills/) | `.agents/skills/` | `.agents/skills/i18n-gap-audit/SKILL.md` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/` | `.claude/skills/i18n-gap-audit/SKILL.md` |
| [Cursor](https://cursor.com/docs/skills) | `.cursor/skills/` | `.cursor/skills/i18n-gap-audit/SKILL.md` |

Hedef projede yeni bir ajan oturumu aç ve beceriyi adıyla seç. Yardımcı betikleri doğrudan da çalıştırabilirsin.

## Çeviri örneği

Türkçe dosyasında hem sepet başlığı hem toplam tutar var. İngilizce dosyasında yalnızca başlık bulunuyor.

<img src="assets/key-parity.svg" width="100%" alt="cart.title iki dilde de var. cart.total İngilizce dosyasında eksik.">

Codex kurulumunda `locales/` altında `tr.json` ve `en.json` varsa proje kökünde şu komutu çalıştır.

```sh
node .agents/skills/i18n-gap-audit/scripts/key_parity.mjs --dir locales --base tr --list
```

Bu örnekte [denetleyici](skills/i18n-gap-audit/scripts/key_parity.mjs) şu satırı verir.

```text
[en] eksik: cart.total
```

İki dosya da değişmeden kalır. İngilizce karşılığı ekledikten sonra aynı komutu tekrarla. Anahtar listeden çıkarsa iki dilde de mevcut demektir. Çevirinin anlamını ayrıca gözden geçir.

| Seçenek | Ne zaman kullanılır? |
| --- | --- |
| `--list` | İlk 20 kaydın ötesindeki eksik ve fazla anahtarları da görmek için |
| `--json` | Sonucu başka bir araçta işlemek için |
| `--strict` | Eksik, fazla veya boş değer bulunduğunda denetimi çıkış kodu 2 ile sonlandırmak için |

## Örnek istekler

<details>
<summary><strong>parallel-defect-audit</strong> · Hataları doğrula</summary>

> Arama ve favoriler ekranlarını paralel incele. Yalnızca tekrar edebildiğin hataları raporla. Kodu değiştirme.

</details>

<details>
<summary><strong>git-branch-review</strong> · Birleştirmeden önce dalı incele</summary>

> Şu anki dalımla origin/feature/search dalını yerel kayıtlardan karşılaştır. İki tarafta da değişen dosyaları göster. Birleştirme yapma.

</details>

<details>
<summary><strong>i18n-gap-audit</strong> · Çevirileri denetle</summary>

> ./locales içindeki Türkçe ve İngilizce çevirileri karşılaştır. Eksik anahtarları ve değişken uyuşmazlıklarını ayrı listele.

</details>

<details>
<summary><strong>store-visuals-localize</strong> · Mağaza görsellerini yerelleştir</summary>

> İngilizce mağaza görsellerini Türkçe asıllarıyla karşılaştır. Boyutu değişenleri ve Türkçe metin kalanları bul. Orijinallere dokunma.

</details>

<details>
<summary><strong>expo-store-release</strong> · Expo sürümünü kontrol et</summary>

> iOS yayın profilini 2.3.0 sürümü ve 42 derleme numarası için kontrol et. Sadece farkları bildir. Derleme veya gönderim başlatma.

</details>

## Gereksinimler

Yalnızca kullanacağın özelliklerin araçlarını kurman yeterli.

| Beceri | Araçlar |
| --- | --- |
| Paralel inceleme | Bir kodlama ajanı. Eşzamanlı inceleme için alt ajan desteği gerekir. |
| Dal inceleme | Git ve PowerShell. Yedekli eşitleme için Windows ve Robocopy gerekir. Önce `-DryRun` ile planı incele. |
| Çeviri denetimi | Node.js. Dört denetim betiği de yerleşik modülleri kullanır. |
| Mağaza görselleri | Boyut kontrolü için Python 3.10+ ve Pillow. Görsellerden yazı okumak için Tesseract, ilgili dil paketleri ve `pytesseract`. Görsel üretimi için Node.js, Playwright ve Chromium. |
| Expo sürümleri | Yerel kontrol için Node.js 20+. Uzaktaki derleme geçmişi için ayrıca PowerShell, EAS CLI ve Expo hesabı. |

> [!NOTE]
> İnceleme isteklerinde yalnızca kontrol yapılır. Dal birleştirme, GitHub’a gönderme, derleme veya mağazaya gönderme istiyorsan bunu açıkça belirt. İmzalama dosyalarını ve erişim bilgilerini skill klasörlerinin dışında tut.
