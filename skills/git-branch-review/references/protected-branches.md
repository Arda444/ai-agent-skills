# Korumalı dalları belirleme

Önce deponun katkı kurallarını ve varsayılan dalını incele. `git branch -r` yalnızca bilinen
uzak dalları listeler. Sunucudaki koruma kurallarını veya dış yayın bağlantılarını göstermez.

| Kontrol | Dikkat edilecek durum |
|---|---|
| Dal adı | Varsayılan dal, `main`, `master`, `prod`, `production` ve `release/*` korumalı kabul edilir. |
| Otomasyon | Dal, etiket ve dizin koşullarını birlikte oku. Yayın başlatan dallara gönderim yapma. |
| Yetki | Başkasına ait veya koruması belirsiz bir dal için izin varsayma. |
| Hedef | İstenen uzak depo ile dalı eşleştir. Benzer adlı bir dala kendiliğinden geçme. |

Örneğin kurgusal bir katalog projesinde `preview` dalı her güncellemede ortak bir önizleme
yayınlıyor olabilir. Bu dalı yalnızca karşılaştırma için kullan. Değişiklik gerekiyorsa ayrı bir
özellik dalı ve inceleme isteği öner. Otomasyon dosyasının görünmemesi yayın olmadığını kanıtlamaz.
