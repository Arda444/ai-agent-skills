# Çevrimdışı ön kontrol

Node.js ile çalışan `scripts/preflight.mjs` yalnız yerel dosyaları okur. Proje kodunu, eklentileri veya EAS komutlarını çalıştırmaz. `--help` seçenekleri, `--json` ise yapılandırılmış sonucu verir.

| Çıkış kodu | Anlamı | İzlenecek yol |
| --- | --- | --- |
| 0 | Kesin bir uyuşmazlık saptanmadı | Uyarıları ve uzaktan doğrulanacak alanları incele |
| 1 | Kullanım veya dosya okuma sorunu | Parametreleri, izinleri ve JSON biçimini denetle |
| 2 | İstenen hedefle uyuşmazlık | Farkı bildir ve derlemeyi durdur |

## Numarayı yorumla

- `--expect` görünür sürümü, `--build` iOS derleme numarasını, `--version-code` Android sürüm kodunu karşılaştırır. Yalnız Android seçiliyse `--build` de Android için kullanılabilir.
- `cli.appVersionSource` yerelse ve seçili platformda otomatik artış etkinse mevcut sayısal değere bir eklenir. Hedef numara, artıştan sonra oluşacak numaradır. Aynı artışı elle tekrarlama.
- Sürüm kaynağı uzaktaysa veya bilinmiyorsa yerel tahmini kesin sayı sayma. Uygun hesapla `eas build:version:get` sonucunu ve mağazadaki son numarayı doğrula.
- Dinamik `app.config.*` dosyaları, derleme sırasındaki ortam değerleri ve yerel platform projeleri sonucu değiştirebilir. Betik bunları çalıştırmaz. Çözümlenemeyen değer için ilgili tanımı ayrıca incele.

## Hedef ve dağıtım

Betik profilin açıkladığı ortam değişkeni adlarını ve tanıdığı genel servis alanlarını özetler. Sunucudan enjekte edilen değerler çevrimdışı doğrulanamaz. Mağaza paketi ile geliştirme ortamının birlikte seçildiği durumda kullanıcının hangi ortama izin verdiğini doğrula.

`--watch` hedef tanımını ve sürüm değişkenlerini kontrol eder. `--wear` yaygın Android saat modülü konumlarını inceler. Dinamik Gradle ifadeleri, farklı modül yolları veya projeye özgü eklentiler elle değerlendirilmelidir. `--wear-code` beklenen saat kodudur.

İmzalama dosyalarının bulunması geçerli olduklarını göstermez. Uzak imzalama kullanılan bir projede yerelde dosya bulunmaması da tek başına hata sayılmaz.
