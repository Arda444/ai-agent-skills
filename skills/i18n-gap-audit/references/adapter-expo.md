# Expo ve React Native projelerini inceleme

1. Paket bildiriminde `expo`, `react-native`, `i18next` ve `react-i18next` bağımlılıklarını
   ara. `initReactI18next` çağrısından başlayarak kaynakların nereden yüklendiğini izle.
2. Yapılandırmadaki desteklenen dilleri cihaz dilinden, saklanan tercihten ve etkin
   dilden ayır. Bölgesel kodların hangi dosyaya bağlandığını ve `fallbackLng` sırasını
   doğrula. Dil değişince önceki tercih uygulama yeniden açıldığında korunmalı.
3. Başlangıçta yüklenen, sonradan indirilen ve uzaktan gelen paketleri listele.
   Eksik indirme ile eksik anahtarı birbirinden ayır. Platforma bildirilen dillerle
   uygulamada seçilebilen dilleri karşılaştır.
4. Araçlar tek klasörde dil kodu başına bir JSON dosyası okur. İç içe nesneler ve
   diziler `menu.items.0` gibi yollara açılır. Birden fazla ad alanı varsa her biri
   için ayrı klasör seç. Gerekirse geçici bir kopyada grupla.

## Kullanım örneği

```tsx
import { Text } from "react-native";
import { useTranslation } from "react-i18next";

function Basket({ count }: { count: number }) {
  const { t } = useTranslation();
  return <Text>{t("cart.itemCount", { count })}</Text>;
}
```

Bileşen dışındaki kodda uygulamanın başlattığı çeviri örneğini kullan.
Dil değişince önceden hazırlanmış bildirimleri ve önbelleğe alınmış metinleri denetle.

## Görsel kontrol

Önizlemede dar ekranı, metin büyütmeyi, sekmeleri, iletişim kutularını ve giriş
formlarını dene. Sağdan sola geçiş için `I18nManager` ayarlarını kontrol et.
Gerekirse uygulamayı yeniden aç. Web önizlemesiyle sınırlı kalan sonuçları belirt.
