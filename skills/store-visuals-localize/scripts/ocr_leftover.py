#!/usr/bin/env python3
"""Görsellerde kaynaktan kalan sözcükleri arar. Dosya değiştirmez.

Türkçe için örnek bir sözlük sunar. Başka diller için --words kullan.
OCR kurulu değilse elle incelenecek görselleri listeler.
Çıkış kodu 0 tarama tamamlandığında veya elle kontrol listesi verildiğinde,
1 eksik ya da hatalı girdide, 2 şüpheli metin bulunduğunda döner.
"""
from __future__ import annotations

import argparse
import re
import shutil
import sys
from pathlib import Path

for _st in (sys.stdout, sys.stderr):
    try:
        _st.reconfigure(encoding="utf-8")
    except Exception:
        pass

EXT = {".png", ".jpg", ".jpeg", ".webp"}
TR_WORDS = {
    "kaydet", "düzenle", "değiştir", "iptal", "tamam", "paylaş", "kapat", "seç",
    "ayarlar", "bildirimler", "hemen", "şimdi", "indir", "ücretsiz", "yeni",
    "kategoriler", "favoriler", "takvim", "arama", "giriş", "üyelik", "çıkış",
}
TR_CHARS = re.compile(r"[ğĞşŞıİ]")
FOLDER_LANG = {
    "fransizca": "fr", "almanca": "de", "ispanyolca": "es", "arapca": "ar",
    "ingilizce": "en", "hintce": "hi", "endonezce": "id", "malayca": "ms",
    "urduca": "ur", "turkce": "tr", "farsca": "fa", "ibranice": "he",
}
TESS_LANG = {
    "de": "deu", "en": "eng", "es": "spa", "fr": "fra", "it": "ita", "pt": "por",
    "ar": "ara", "fa": "fas", "he": "heb", "hi": "hin", "id": "ind", "ms": "msa",
    "tr": "tur", "ur": "urd", "ja": "jpn", "ko": "kor", "zh": "chi_sim",
}


def basic_lang(code):
    return re.split(r"[-_]", code.strip().lower())[0]


def normalize(word):
    return word.casefold().replace("i\u0307", "i")


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dir", required=True, help="kontrol edilecek klasör; alt klasör adı dil kodu olmalı (en/, ar/ …)")
    ap.add_argument("--source-lang", default="tr")
    ap.add_argument("--words", help="kaynak dile özgü kelime listesi (satır başına bir)")
    ap.add_argument("--allow", default="", help="görmezden gelinecek kelimeler (virgüllü)")
    a = ap.parse_args(argv)

    root = Path(a.dir)
    a.source_lang = basic_lang(a.source_lang)
    if not root.is_dir():
        ap.error("Görsel klasörü bulunamadı.")
    def lang_of(p):
        if p.stem.lower() in TESS_LANG:
            return p.stem.lower()
        d = p.parent.name.lower()
        return basic_lang(FOLDER_LANG.get(d, d))

    imgs = [p for p in sorted(root.rglob("*")) if p.is_file() and p.suffix.lower() in EXT and lang_of(p) != a.source_lang]
    if not imgs:
        print("Denetlenecek hedef görsel yok.", file=sys.stderr)
        return 1
    words = (TR_WORDS if a.source_lang == "tr" else set()) if not a.words else {normalize(w.strip()) for w in Path(a.words).read_text(encoding="utf-8").splitlines() if w.strip()}
    allow = {normalize(w.strip()) for w in a.allow.split(",") if w.strip()}

    try:
        import pytesseract  # noqa: F401
        from PIL import Image
        have = shutil.which("tesseract") is not None
    except ImportError:
        have = False
    if not have or not words:
        print("OCR kullanılamıyor. Kurulumu ve --words listesini denetleyin. Elle kontrol listesi:")
        for p in imgs:
            print(f"  [ ] {p.relative_to(root)}  -> {a.source_lang} kelime/harf kalmış mı bak")
        print(f"Toplam {len(imgs)} görsel.")
        return 0

    flagged = failed = 0
    for p in imgs:
        lang = lang_of(p)
        tl = "+".join(sorted({TESS_LANG.get(lang, "eng"), TESS_LANG.get(a.source_lang, "eng")}))
        try:
            with Image.open(p) as im:
                text = pytesseract.image_to_string(im, lang=tl)
        except (pytesseract.TesseractError, OSError) as e:
            failed += 1
            print(f"  ? {p.relative_to(root)}: OCR hatası ({str(e)[:80]})")
            continue
        tokens = [w for w in re.findall(r"\w+", text) if normalize(w) not in allow]
        hits = sorted({normalize(w) for w in tokens} & words)
        chars = TR_CHARS.findall(" ".join(tokens)) if a.source_lang == "tr" else []
        if hits or chars:
            flagged += 1
            print(f"  ŞÜPHELİ {p.relative_to(root)}: kelimeler={hits[:10]} harfler={''.join(sorted(set(chars)))}")
    print(f"Taranan: {len(imgs) - failed}  şüpheli: {flagged}  okunamayan: {failed}")
    return 2 if flagged else (1 if failed else 0)


if __name__ == "__main__":
    sys.exit(main())
