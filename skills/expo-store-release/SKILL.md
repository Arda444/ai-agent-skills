---
name: expo-store-release
description: Expo ve React Native projelerinde iOS, Android, Apple Watch ve Wear OS sürümlerini denetler. EAS Build ve Submit takibi, TestFlight veya Google Play gönderimi, çok dilli sürüm notları ve App Review yanıtları için kullan.
---

# Expo mağaza sürümü

İsteğin kapsamını belirle. Sürüm kontrolü, derleme, mağazaya gönderim ve kullanıcıların erişimine açma ayrı işlemlerdir. Yalnız açıkça istenen adımları uygula. Sürüm notu veya inceleme cevabı isteniyorsa doğrudan ilgili metin bölümüne geç.

## Sürümü doğrula

Uygulama kökünü, platformu, hedef sürümü ve dağıtım kanalını belirle. [Profil seçim rehberinden](references/eas-profiles.md) projedeki uygun profili seç. Birden fazla olası hedef varsa belirsizliği gidermeden gönderim yapma.

Örneklerde betik yolları bu becerinin klasörüne göredir. Yer tutucuları proje değerleriyle değiştir.

```sh
node scripts/preflight.mjs --project "<uygulama>" --profile "<profil>" --platform ios --expect "<sürüm>" --build "<numara>" --watch
node scripts/preflight.mjs --project "<uygulama>" --profile "<profil>" --platform android --expect "<sürüm>" --version-code "<kod>" --json
node scripts/preflight.mjs --project "<uygulama>" --profile "<profil>" --platform android --expect "<sürüm>" --wear --wear-code "<saat-kodu>"
```

Saat seçeneklerini yalnız ilgili hedefler için kullan. [Kontrol sonuçlarını](references/preflight.md) yorumla. Sürüm uyuşmazlığı, çözümlenmemiş uzak numara veya belirsiz servis ortamı varsa önce nedeni açıkla. Projede doğrulanan değerleri kullan. Sürümü, kanalı veya imzalama ayarını istek dışında değiştirme.

[İmzalama dosyalarını](references/keystore.md) koru. Raporlarda yerel yolları, özel sunucu adreslerini, hesap adlarını, erişim belirteçlerini ve ham hata kayıtlarını paylaşma.

## Derleme ve gönderim

1. İstenen platform ve profil için uygulama kökünde `eas build -p <platform> --profile <profil>` kullan. Kullanıcı yerel derleme istiyorsa ve ortam destekliyorsa `--local` seç. Uzak derlemede iş kimliğini kaydet.
2. PowerShell ile `./scripts/build_status.ps1 -Project "<uygulama>" -Platform ios -Profile "<profil>"` çağrısı mevcut işleri listeler. `-DryRun` çevrimdışı komut önizlemesidir. Listede iş kimliğini, sürümü ve platformu eşleştir.
3. Başarısızlıkta ilk hatalı aşamayı ve temel nedeni bul. Değişiklik ve yeniden deneme yetkisi varsa düzeltmeyi doğrula. Aynı hata sürüyorsa yeni işler açmayı bırak ve bulguyu bildir.
4. Gönderim de istendiyse mağaza hesabı, kanal ve gönderim profilini doğrula. Doğrulanmış işi `eas submit -p <platform> --profile <gönderim-profili> --id <iş-kimliği>` ile seç. Var olan bir derlemenin gönderilmesi istenmişse yeni derleme başlatma.
5. TestFlight için App Store Connect'te işlenme ve dağıtıma hazır olma durumunu, Android için Play Console'da hedef kanal ve sürümü kontrol et. Mağaza erişimi yoksa en son kanıtlanan aşamayı ve doğrulanamayan adımı belirt.

Sonuçta hedef sürüm ile oluşan numarayı, profili, servis ortamını, derleme durumunu ve varsa mağazada doğrulanan durumu ayrı ayrı ver. İş bağlantısını yalnız yetkili kullanıcı ile paylaş.

## Mağaza metinleri

- [Sürüm notları](references/store-notes.md) ile doğrulanmış değişiklikleri hedef diller için hazırla.
- [App Review yanıtları](references/apple-review.md) ile inceleme notuna uygun bir cevap yaz.

Taslağı kullanıcıya sun. Mağazaya iletmek için açık gönderim talebi gerekir.
