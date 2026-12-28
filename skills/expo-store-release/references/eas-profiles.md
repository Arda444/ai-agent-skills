# Derleme ve gönderim profilleri

`eas.json` içindeki `build` ve `submit` bölümlerini ayrı incele. Profil adı tek başına dağıtım kanalını belirlemez. Bir profil diğerinden türetilmişse `extends` zincirini takip et. Ortak ayarları, platforma özgü değerleri ve ortam değişkenlerini karşılaştır.

| İstek | Kontrol edilecek özellik |
| --- | --- |
| iOS simülatörü | `ios.simulator` seçeneği ve cihaz desteği |
| TestFlight | Mağaza dağıtımı, gerçek cihaz hedefi ve doğru App Store Connect kaydı |
| Kurum içi Android kurulumu | APK üreten `android.buildType` veya Gradle görevi |
| Google Play | İmzalı uygulama paketi, hedef kanal ve yayın durumu |
| Apple Watch | Bağlı saat hedefi, imzalama ve telefonla uyumlu sürüm |
| Wear OS | Saat modülünü derleyen görev, paket ilişkisi ve sürüm kodu |

## Örnek değerlendirme

Bir ekibin iki ayrı önizleme profili olsun. İlk profil simülatör içindir. İkinci profil mağazaya gönderilebilen bir paket üretir ancak hazırlık sunucusunu kullanır. TestFlight isteğinde ikincisinin servis ortamını ayrıca doğrula. Canlı ortam istenmişse her iki profil de uygun olmayabilir.

Profildeki `environment` ve `channel` alanlarını, uygulamanın servis adresini seçen kodu ve çalışma zamanındaki yapılandırmayı birlikte incele. Kodun başka bir adrese geri dönüp dönmediğini kontrol et. Aday profilin bulunmaması durumunda farklı bir profili otomatik seçme.

## Saat sürümleri

Apple Watch için kullanılan hedef tanımını ve `Info.plist` içindeki pazarlama sürümü ile derleme numarasının kaynağını incele. Xcode değişkenleri kullanılsa bile bağlı hedeflerin ayarlarını karşılaştır.

Wear OS için `versionName`, `versionCode` ve Gradle görevini kontrol et. Saat ile telefon aynı mağaza kaydını kullanıyorsa yayımlanmış kodları ve cihaz hedeflemesini incele. Sürüm kodu aralığını projenin kendi politikasından al.

## Gönderim

Android için `track` ve `releaseStatus` değerlerini kontrol et. iOS için doğru uygulama kaydına erişimi doğrula. Bir gönderim profilinin yokluğu aynı isimdeki derleme profilini geçersiz kılmaz. Bir sonraki aşamaya geçmeden önce uygun gönderim hedefini belirle.
