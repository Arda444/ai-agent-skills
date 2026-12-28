---
name: store-visuals-localize
description: >-
  Mağaza ekran görüntülerini, tanıtım görsellerini ve sosyal medya paylaşımlarını
  kaynak boyutlarını koruyarak farklı dillere uyarlar. Yeni sürüm görselleri
  hazırlamak, sağdan sola yazımı incelemek, kesilme ve taşmaları bulmak veya
  görsellerde kalan kaynak dil metnini OCR ile taramak için kullan.
---

# Mağaza görsellerini yerelleştirme

## 1. Özgün dosyaları koru

Kaynak klasörü, cihaz türlerini, hedef dilleri, teslim biçimini ve çıktı klasörünü
belirle. Kullanıcı yeni sürüm istiyorsa güncel ekran görüntülerini edin. Yalnızca
metin değişecekse diğer katmanları koru. Kaynak görselleri silme, taşıma veya
üzerine yazma. Çıktılar için kaynak ağacının dışında yeni bir klasör seç.

Komutları beceri klasöründe çalıştır. Örnek ad ve boyutları kendi girdilerinle değiştir.
Python ve Pillow ile [kaynak boyutlarını belirle](references/sizes.md).

```sh
python scripts/check_size.py --source kaynak --output kaynak
```

## 2. Metni ve şablonu hazırla

Başlık ve açıklamaları uygulamanın çeviri kaynaklarıyla eşleştir. Eksik tanıtım
metinlerini çevir ve yeni çevirileri ayrı listele. [Dil ve yazı tipi seçimini](references/languages.md)
ve [yerleşim kurallarını](references/layout-rules.md) uygula.

Yalnızca güvendiğin yerel şablon ve metinleri kullan. Tarayıcı şablondaki betikleri çalıştırabilir
ve uzak kaynakları yükleyebilir. Çeviriler HTML içine doğrudan yerleştirilir.

Örnek bir metin dosyası ve HTML şablonu aşağıdaki gibi hazırlanabilir.

```json
{
  "tr": { "title": "Listeni düzenle" },
  "en": { "title": "Organize your list" }
}
```

```html
<!doctype html>
<html lang="{{lang}}" dir="{{dir}}">
  <meta charset="utf-8">
  <style>body { margin: 8%; font-family: sans-serif; }</style>
  <h1>{{title}}</h1>
</html>
```

Güvendiğin yerel şablonları kullan. Arka plan, ekran görüntüsü ve yazı tiplerini
şablona göre göreli yollarla bağla. Ekran içindeki metnin de hedef dilde olduğunu doğrula.

## 3. Üretim planını incele

```sh
node scripts/render.mjs --template tasarim.html --texts metinler.json --langs tr,en --size 1200x1600 --css-size 600x800 --name 01-liste --source kaynak --out cikti --plan
```

Önizleme Node.js ile çalışır ve dosya yazmaz. Eksik metinler için çıkış kodu 2,
korunan dizin için 3'tür. Dilleri, boyutları ve yolları doğruladıktan sonra aynı
komutu `--plan` olmadan çalıştır. Üretim için betiğin erişebildiği bir Playwright
kurulumu ve Chromium gerekir. Gerekirse ayrı bir çalışma dizininde betiğin kopyasıyla
`npm install --save-dev playwright` ve `npx playwright install chromium` kullan.
Mevcut çıktılar varsayılan olarak atlanır. Önceden üretilmiş dosyalar için `--force`
yalnızca üzerine yazılması istendiğinde kullanılmalı.

Görsel üretim aracı istendiyse kaynak tasarımı referans göster. Üretilen görseli
aynı boyut ve yerleşim kontrollerinden geçir.

## 4. Çıktıları denetle ve teslim et

```sh
python scripts/check_size.py --source kaynak --output cikti
python scripts/ocr_leftover.py --dir cikti --source-lang tr
```

- Çıktı sayısını plana göre doğrula. Boyut farkında şablonu düzelt ve yeniden üret.
  Tek bir ölçüyü zorunlu tutmak için `--expect 1200x1600` kullan.
- OCR için Pillow, pytesseract, Tesseract ve ilgili dil paketleri gerekir.
  Kurulum yoksa araç elle denetlenecek dosyaları listeler. Bu sonucu başarılı
  bir OCR taraması olarak sayma. Şüpheli dosyaları açıp kontrol et.
- Her hedef dilden en az bir örnekte taşmayı, kesilmeyi, çerçeveyi ve yazı yönünü
  incele. Kullanıcıya örnekleri, dil ve cihaz başına adetleri, çıktı konumlarını,
  yeni çevirileri ve eksik kontrolleri göster. Mağazaya gönderim ayrı bir işlemdir.
