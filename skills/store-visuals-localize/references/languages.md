# Dil kodu ve yazı tipi seçimi

Uygulamanın desteklediği dil ve bölge kodlarını kullan. Hedef dilleri otomatik
olarak sabit bir listeyle sınırlama. Her dil için ayrı bir çıktı klasörü oluştur.
Örneğin `cikti/fr/01-liste.png` dosyası Fransızca sürümü gösterir.

- Soldan sağa metinlerde `dir="ltr"`, Arapça, Farsça, İbranice ve Urduca için
  `dir="rtl"` kullan. Bölge eklerinde ana dilin yönünü denetle.
- Karakterlerin tamamını içeren, kullanım izni bulunan bir yazı tipi seç.
  Birleşen harfleri, aksanları, satır yüksekliğini ve noktalama işaretlerini kontrol et.
- Rakam gösterimini uygulamayla eşleştir. Onaylı özel adları özgün yazımlarıyla koru.
- Dosya adında veya doğrudan üst klasörde dil kodu kullan. Denetim sırasında
  cihaz klasörlerini dil klasörlerinin üstünde tut.
- Türkçe dışındaki kaynak diller için `--words kelimeler.txt` ile satır başına
  bir sözcük içeren UTF-8 sözlük ver. `--allow` yalnızca açıkça belirtilen
  sözcükleri taramadan çıkarır. Eşleşme bulunmaması çevirinin doğru olduğunu kanıtlamaz.
