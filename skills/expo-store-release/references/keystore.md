# İmzalama dosyalarını koruma

Ön kontrolde yalnız dosya türlerini ve varlığını belirle. Android anahtar depoları, iOS sertifikaları, provizyon profilleri ve kimlik bilgisi yedeklerini sürüm kontrolünün dışında tut.

- `.jks`, `.keystore`, `.p8`, `.p12`, `.mobileprovision` ve `credentials.json` dosyalarını taşıma, silme veya yeniden adlandırma. Dosya içeriğini rapora alma.
- Proje dizinini yeniden oluşturan işlemlerden önce yerel imzalama malzemelerinin konumunu ve güvenli yedeklerini doğrula. Hazırlık denetimi için temizleme komutu çalıştırma.
- Parolaları ve erişim belirteçlerini gizli bilgi yöneticisinde tut. Komut satırı argümanlarına, günlük örneklerine veya paylaşılan yapılandırmaya koyma.

Anahtar görünmüyorsa projenin uzak imzalama kullanıp kullanmadığını belirle. Yayın imzası ile yükleme anahtarını ayır. Kayıp anahtar için hesap sahibinin erişebildiği resmi kurtarma yolunu göster. Kullanıcı açıkça istemedikçe yeni anahtar oluşturma, değiştirme veya yükleme.
