# Çeviri ve birleştirme kuralları

- Her metni ekrandaki işlevine göre çevir. Aynı yazılan iki sözcük farklı bağlamlarda
  farklı anahtar gerektirebilir. Belirsiz karşılıkları inceleme listesine al.
- `{{count}}`, `{name}` ve `%1$s` gibi değişkenlerin yazımını ve tekrar sayısını koru.
  Konumları hedef dilin söz dizimine uyabilir. Sırasız değişkenleri ve karmaşık
  biçimlendirmeleri ayrıca elle doğrula.
- Dilin çoğul kurallarını ve uygulamanın kullandığı son ekleri incele.
  Sıfır, bir ve birden fazla öğeyle sonucu dene.
- Özel adlarda ve teknik terimlerde proje sözlüğünü izle. Kaynak biçimini koruması
  gereken adları, satır sonlarını, işaretleri ve simgeleri değiştirme.
- Düğmelerde kısa eylemler kullan. Hitap biçimini tutarlı tut. Metin sığmıyorsa anlamını
  koruyan kısa bir seçenek bul ve ekranda doğrula.
- Sağdan sola yazımda sayı, tarih, para birimi ve değişkenlerin sırasını kontrol et.
  Gereksiz yön işaretleri ekleme.
- Hukuki metinleri ve uzmanlık isteyen ifadeleri ayrı incelemeye gönder.
- Değişiklikleri küçük gruplar halinde birleştir. Geçerli çevirileri koru ve her grubun
  ardından JSON okuma, anahtar ve değişken denetimlerini yinele.
