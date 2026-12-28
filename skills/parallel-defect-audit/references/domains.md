# İnceleme alanları

Aşağıdaki tablodan projede karşılığı olan satırları seç. Yol ve bileşen adlarını gerçek dosya listesinden al.

| Alan | İstemci | Sunucu ve veri katmanı |
|---|---|---|
| Oturum | Oturum değişiminde görüntülenen veri ve eşzamanlı istekler | Oturum ömrü ve yetki politikalarının tutarlı uygulanması |
| Ödeme ve abonelik | Bekleyen işlem, iptal ve geri yükleme | Tekrarlanan bildirimlerin aynı işleme bağlanması |
| Yönetim | Görünen işlemler ve kullanıcı onayı | Rol sınırları ve toplu güncellemenin kapsamı |
| Dil ve biçim | Çeviri anahtarları, saatler ve sayı biçimleri | Tarihlerin saklanması, yerel ayarlar ve bildirim metinleri |
| Veri bütünlüğü | Birden çok düzenlemenin sırası | İlişkiler, benzersizlik, işlemler, dizinler ve şema geçişleri |
| Yapılandırma | Ortam seçimi ve uygulama ayarları | Servis bağımlılıkları, günlükler ve yayın koşulları |
| Veri koruması | Hassas içeriğin saklanma süresi | Günlüklere giren kişisel verilerin sınırlandırılması |
| Performans | Büyük listeler, gereksiz çizim ve tekrar denemeleri | Sorgu sayısı, beklemeler ve kaynakların serbest bırakılması |
| Kapasite | Arka plan güncellemeleri | Önbellek, kuyruk, eşzamanlı bağlantı ve maliyet |
| Arayüz | Bekleme, boş sonuç, hata, erişilebilirlik ve yönlendirme | Ekranın dayandığı yanıt sözleşmesi |

Birden çok uygulama aynı depodaysa her birinin giriş noktalarını ayrı kaydet.
Örneğin kurgusal bir okuma listesinde kitap ekleme akışını ele alan görev, hem ekrana hem de kayıt
servisine ihtiyaç duyabilir. Bu iki yolu açıkça ata. Zamanlanmış işleri ayrı bir görev olarak incele.
