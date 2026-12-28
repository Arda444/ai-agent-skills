---
name: i18n-gap-audit
description: >-
  Expo veya React Native uygulamalarında i18next çevirilerini denetler. Eksik ve boş
  anahtarları, çevrilmemiş arayüz metinlerini, değişken farklarını ve kullanıcıya
  gösterilen teknik hataları bulmak için kullan. Yeni dil ekleme, bildirim çevirisi,
  sağdan sola yazım ve çeviri paketlerini birleştirme çalışmalarında da kullan.
---

# Uygulama çevirilerini denetleme

Önce yalnızca inceleme mi yoksa düzeltme de mi istendiğini belirle. Denetim araçları
kaynak dosyalara dokunmaz. `--out` kullanırsan proje dışında yeni bir rapor yolu seç.
Raporlar kod parçaları içerebilir. Paylaşmadan önce özel bilgileri çıkar.

## 1. Dil kaynaklarını belirle

[Proje yapısını incele](references/adapter-expo.md). Uygulamanın kullandığı dil kodlarını,
yedek dil sırasını ve çeviri klasörlerini doğrula. Farklı bir çeviri altyapısında
bu araçların sınırlarını bildir. Projeye özgü bir düzen varsayma.

Komutları beceri klasöründe Node.js ile çalıştır. Örneklerdeki `diller` ve `kaynak`
yerine projenin gerçek klasörlerini, `en` yerine doğruladığın kaynak dili yaz.
Her ad alanını ayrı incele. Önce tüm dillerin anahtarlarını birleştirerek karşılaştır.

```sh
node scripts/key_parity.mjs --dir diller --base '*' --list
node scripts/find_hardcoded.mjs --root kaynak --json
node scripts/raw_error_scan.mjs --root kaynak --json
```

## 2. Adayları kontrol et

- JSX içindeki metinleri, başlıkları, alan ipuçlarını, erişilebilirlik etiketlerini ve uyarıları dosyada aç.
  Tarama satır bazlıdır. Çok satırlı ifadeleri, dinamik anahtarları ve özel bileşenleri ayrıca incele.
- Kullanıcı ve yönetim ekranlarını ayır. Her aday için modülü, dosya ve satırı, metni,
  önerilen anahtarı, kaynak ve hedef dildeki karşılıkları göster.
- Sunucu yanıtı veya hata nesnesi doğrudan ekrana gidiyorsa hata kodunu yerelleştirilmiş
  mesaja bağla. Beklenmeyen durumlar için genel bir mesaj seç. Günlüklerde hassas veri tutma.
- [İçerik verisini ayır](references/content-data.md). Bildirimlerde hem cihazdaki
  zamanlayıcıyı hem sunucudaki gönderim dilini incele. E-posta şablonlarının kapsadığı
  dilleri doğrula. Kapsam dışındaki sunucu değişikliklerini öneri olarak raporla.

## 3. İstenirse çevirileri tamamla

Mevcut ortak anahtarları kullan. Yeni anahtarda projenin adlandırmasına uy.
Örneğin `cart.itemCount` için `t("cart.itemCount", { count })` çağrısını kullan.
Dil başına eksik anahtarları ayrı bir JSON paketine çıkar. Kaynak metni, kullanım
bağlamını ve değişkenleri ekle. [Çeviri kurallarını uygula](references/translation-rules.md).
Yalnızca gereken alanları birleştir. Anahtar sırasını ve girintiyi koru.

## 4. Sonucu doğrula

```sh
node scripts/key_parity.mjs --dir diller --base '*' --strict
node scripts/placeholder_check.mjs --dir diller --base en --strict
```

- İlk komut eksik, fazla veya boş alanları gösterir. İkincisi ortak anahtarların değişkenlerini
  karşılaştırır. Denetimler `--strict` ile fark bulunca 2 döndürür. Eksik anahtarları
  tek başına değişken denetimiyle doğrulayamazsın. Dile özgü çoğul biçimlerini ayrıca incele.
- Referansla aynı metinler arasında özel adlar bulunabilir. Şüpheli bölümleri örnekle.
  Projenin mevcut tür ve kod denetimlerini çalıştır. Sonuçları ayrı kaydet.
- Her dilde kısa ve uzun metinleri, dar ekranı, yön değişimini ve bildirimleri dene.
  Ekran görüntülerinde kişisel bilgileri gizle.
- Dil başına anahtar sayısını, eksikleri, boşları, değişken farklarını ve doğrulanmış
  bulguları özetle. Düzeltilenleri, açık kalanları ve çalıştırılamayan kontrolleri ayır.
