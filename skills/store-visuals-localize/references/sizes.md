# Boyutları kaynaktan belirleme

Telefon, tablet, saat, sosyal medya paylaşımı, tanıtım bandı, simge ve kampanya
görsellerini ayrı gruplara ayır. Her grubun genişliğini ve yüksekliğini kaynaktan
oku. Yeni bir biçim isteniyorsa hedef platformun güncel teslim koşullarını doğrula.

## Örnek ölçek hesabı

Varsayımsal bir görselde `--size 1200x1600` ve `--css-size 600x800` birlikte
kullanıldığında iki eksende de ölçek 2 olur. Aynı sonuç `--scale 2` ile alınır.
CSS genişliği ve yüksekliği tam sayı olmalı. Bu örnek bir mağaza şartı değildir.

## Karşılaştırma

- Boyut aracı PNG, JPEG ve WebP dosyalarını tarar. Önce dosya adındaki boyut
  ifadesini, ardından dosya ve klasör adındaki cihaz türünü kullanır.
- Türü ayırt edilemeyen bir dosya herhangi bir kaynak boyutuyla eşleşebilir.
  Karışık grupları ayrı ayrı `--expect` ile doğrula.
- Üretim betiği opak arka planlı PNG yazar. Farklı bir teslim biçimi istenirse
  dönüştürmeden sonra boyutu, görüntü kalitesini ve saydamlığı yeniden kontrol et.
- Dosya sayısını, sırasını ve dil eşleşmesini ayrıca karşılaştır. Boyut denetimi
  eksik ekranları belirlemez.
