# Rapor düzeni

## İlerleme ve sayım

Kurgusal örnekte 3/3 görev tamamlandı. Beş gözlemden biri tekrar, biri belgelenmiş ürün kararı,
biri doğrulama bekliyor. İki bulgu kaldı. Her grupta sayımı kontrol et ve numaraları sonraki turlarda koru.

## Birleşik bulgular

| No | Önem | Alan | Konum | Senaryo ve kanıt | Öneri |
|---|---|---|---|---|---|
| 1 | P1 | Arama | `search.ts:24` | Önceki sorgunun yanıtı geç gelince yeni listeyi değiştiriyor. | Son sorguya ait yanıtı göster. |
| 2 | P2 | Görünüm | `book.ts:12` | Başlığı boş bir kayıtta boş satır görünüyor. | Eksik başlığa açıklama ekle. |

Satırlar kurgusaldır. Her gerçek kayıtta sonucu hangi yöntemle doğruladığını belirt.
Kod alıntısını en fazla üç satırla sınırla. Gizli değerleri çıkar.

- **P0** Kritik veri kaybı veya hizmetin genel olarak kullanılamaması.
- **P1** Temel bir akışı çok sayıda kullanıcı için bozan sorun.
- **P2** Belirli bir koşulda oluşan, geçici çözümü olan hata.
- **P3** Sınırlı etkiyle tekrarlanabilen tutarsızlık.

## Maliyet ve kapasite

| No | Gereken hizmet | Neden gerekli | Ücretsiz azaltma yolu |
|---|---|---|---|
| <no> | <hizmet> | <kanıt> | <seçenek veya bilinmiyor> |

Yalnız istenirse [kapasite tablosunu](../templates/agent-scale.md) ekle.
Varsayımları, ölçülen değerleri ve bilinmeyenleri ayrı göster.

## Düzeltme sonrası

1. Seçilen, hariç tutulan ve tamamlanan numaraları yaz.
2. Açık kalanları, gerekçeleri ve yeni yan etkileri belirt.
3. Etkilenen ekranları, servisleri ve kontrol sonuçlarını özetle.
4. Ücret gerektiren seçenekleri ve en fazla sekiz isteğe bağlı öneriyi ayır.
5. Dosya değişikliklerinin, sürüm kaydının ve uzak depoya gönderimin durumunu bildir.
