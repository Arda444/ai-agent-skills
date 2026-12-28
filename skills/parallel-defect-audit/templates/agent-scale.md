# Kapasite değerlendirmesi

{Dosya listesi} üzerinden {hedef kullanıcı sayısı} için kapasiteyi değerlendir.
Günlük etkin kullanıcı, en yoğun anda eşzamanlı kullanıcı, işlem sıklığı, altyapı sınırları ve
{geçerli ürün kararları} arasındaki ilişkiyi yaz. Toplam hesap sayısıyla eşzamanlı kullanımı ayır.

Örneğin bir milyon kayıtlı hesabın 2.000'i aynı anda etkinse ve her istemci 20 saniyede bir istek
gönderirse, bu akış saniyede ortalama 100 istek üretir. Bu sayılar yalnızca örnektir.
Yeniden denemeleri, ani yoğunluğu ve istek başına sorgu sayısını ayrıca hesaba kat.

Salt okunur kal. Yük deneyi yapma, dosya değiştirme veya dış hizmete istek gönderme.

| Alan | 0–10 | Kanıt ve varsayım | Tahmini sınır | Öncelikli öneri | Maliyet |
|---|---|---|---|---|---|
| İstek kapasitesi | | | | | |
| Sorgular ve dizinler | | | | | |
| Bağlantı havuzu | | | | | |
| Önbellek | | | | | |
| Kuyruk ve arka plan işleri | | | | | |
| Toplu bildirimler | | | | | |
| Kullanım sınırları | | | | | |
| Dosya aktarımı | | | | | |
| İzleme ve uyarılar | | | | | |
| İstemci tekrar denemeleri | | | | | |
| Dış hizmet giderleri | | | | | |

Her puan için dosya ve satır göster. Yüksek puan, hedef yük için daha güçlü kanıt anlamına gelir.
Veri eksikse bilinmiyor yaz. Yalnız puanlanabilen alanların ortalamasını ve kapsamını ver.
Kritik bir bulgu varsa genel puanı en fazla 5 olarak göster. Puan gerçek yük deneyi sonucu sayılmaz.
En fazla on öncelikli bulguyu ana rapora ilet. Ücretli önerilerin yanına varsa ücretsiz azaltma yolunu ekle.
