# Ürün kararlarını değerlendirme

Varsa proje kökündeki `.audit/known-decisions.md` dosyasını oku. Dosya bulunmuyorsa tarama sürdürülebilir.
Yeni bir karar kaydı oluşturmak veya mevcut kaydı değiştirmek için kullanıcı izni gerekir.

Aşağıdaki satırlar kurgusal bir kütüphane uygulamasını örnekler.

| Kimlik | Alan | Karar | Gerekçe | Tarih | Kapsam |
|---|---|---|---|---|---|
| K1 | Katalog | Tükenmiş baskılar aramada görünür | Geçmiş baskılar da araştırılabilir | <tarih> | Katalog araması |
| K2 | Görünüm | Kapaksız kayıtta metin gösterilir | Gereksiz görsel aktarımı önlenir | <tarih> | Kitap kartı |

Her incelemeciye yalnız ilgili kararları aktar. Davranış hem karara hem kapsamına uyuyorsa hata
listesinden çıkar ve karar kimliğini sayımda belirt. Kararın kapsamadığı bir yan etkiyi ayrıca incele.
Kararla güncel davranış arasındaki fark belirsizse açık soru kaydet. Bir hizmet için bütçe bulunmaması
hata etkisini ortadan kaldırmaz. Maliyet gerektiren seçenekleri raporda ayır.
