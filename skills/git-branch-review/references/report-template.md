# Dal inceleme raporu

## Karşılaştırma

- Yerel dal ve kayıt kimliği
- Hedef ve kayıt kimliği
- Ortak ata, yerelde fazla kayıt sayısı ve hedefte fazla kayıt sayısı
- Uzak bilginin yenilenip yenilenmediği
- İzlenen ve izlenmeyen yerel değişiklik sayısı

## Değişiklikler

| Kayıt | Yazar (gerekiyorsa) | Etki |
|---|---|---|
| <kısa kimlik> | <takma ad> | Arama sonuçlarının sıralaması değişti. |

Dosya türlerini say. Davranış değişikliklerini ilgili satırlarla açıkla.

## Riskler ve olası hatalar

| Önem | Dosya ve satır | Senaryo | Kanıt ve öneri |
|---|---|---|---|
| P2 | `src/sort.ts:18` | Aynı adlı iki sonuç arasında sıra değişebilir. | Karşılaştırıcının eşitlik durumunu kontrol et. |

Örnek satırlar kurgusaldır. Gerçek raporda doğruladığın bulguları P0 (kritik) ile P3 (düşük) arasında sırala.
Doğrulanamayan olasılıkları ayrı tut.

## Çakışma ve sonraki adım

Ortak değişen yolları, olası çakışma türünü ve önerilen çözümü yaz. Eşitleme yapıldıysa
önceki ve sonraki kayıt kimliklerini, yedeği ve varsa kalan geçici kaydı ekle.
Yapılan kontrolleri, çalıştırılmayan adımları ve uzak depoya gönderim durumunu belirt.
