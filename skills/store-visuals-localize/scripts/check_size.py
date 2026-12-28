#!/usr/bin/env python3
"""Çıktı görsellerinin piksel boyutunu kaynakla karşılaştırır (Pillow).

Eşleştirme sırası:
  1. --expect WxH verilirse tüm çıktılar bu boyutta olmalı.
  2. Aksi halde her çıktı için kaynak klasörde aynı "cihaz" sınıfının boyutu beklenir.
     Cihaz sınıfı dosya adından çıkarılır: phone / tablet / watch / social / feature,
     ya da ad içindeki "1200x1600" deseni. Sınıf kaynakta yoksa kaynaktaki boyutlardan
     herhangi biriyle eşleşme kabul edilir (sınıfsız adlar için; sonucu göz kontrolüyle doğrula).
Çıkış kodu: 0 = hepsi uyumlu, 2 = uyumsuz var, 1 = hata. Dosya değiştirmez.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

for _st in (sys.stdout, sys.stderr):
    try:
        _st.reconfigure(encoding="utf-8")
    except Exception:
        pass

EXT = {".png", ".jpg", ".jpeg", ".webp"}
CLASSES = ("tablet", "phone", "watch", "social", "feature", "icon", "ipad", "iphone", "instagram")


def device_class(p: Path) -> str:
    n = p.name.lower()
    m = re.search(r"(\d{3,4})x(\d{3,4})", n)
    if m:
        return f"{m.group(1)}x{m.group(2)}"
    for c in CLASSES:
        if c in n or c in str(p.parent).lower():
            return c
    return "?"


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--source", help="kaynak (orijinal) görsel klasörü")
    ap.add_argument("--output", required=True, help="üretilen görsel klasörü (alt klasörler dahil)")
    ap.add_argument("--expect", help="WxH, ör. 1200x1600")
    a = ap.parse_args(argv)

    try:
        from PIL import Image
    except ImportError:
        print("Pillow gerekli: python -m pip install pillow", file=sys.stderr)
        return 1

    def size(p):
        with Image.open(p) as im:
            return im.size

    expected = {}
    if a.expect:
        if not re.fullmatch(r"[1-9]\d*[xX][1-9]\d*", a.expect):
            ap.error("--expect için genişlikxyükseklik biçimi gerekli")
        w, h = map(int, a.expect.lower().split("x"))
    elif a.source:
        for p in Path(a.source).rglob("*"):
            if p.is_file() and p.suffix.lower() in EXT:
                expected.setdefault(device_class(p), set()).add(size(p))
        if not expected:
            print("Kaynak görsel bulunamadı.", file=sys.stderr)
            return 1
        print("Kaynak boyutları: " + ", ".join(f"{k}={sorted(v)}" for k, v in sorted(expected.items())))
    else:
        ap.error("--source veya --expect gerekli")

    bad = ok = 0
    for p in sorted(Path(a.output).rglob("*")):
        if not p.is_file() or p.suffix.lower() not in EXT:
            continue
        s = size(p)
        if a.expect:
            good = s == (w, h)
            want = f"{w}x{h}"
        else:
            cls = device_class(p)
            cand = expected.get(cls, set())
            if not cand:  # kaynak adlarından sınıf çıkmadıysa: kaynaktaki herhangi bir boyutla eşleşme (uyarılı)
                cand = set().union(*expected.values()) if expected else set()
                cls = f"{cls}->tüm kaynak boyutları"
            good = s in cand
            want = "/".join(f"{x}x{y}" for x, y in sorted(cand)) or f"(kaynakta '{cls}' sınıfı yok)"
        if good:
            ok += 1
        else:
            bad += 1
            print(f"  UYUMSUZ {p}: {s[0]}x{s[1]} (beklenen {want})")
    if not (ok + bad):
        print("Çıktı görseli bulunamadı.", file=sys.stderr)
        return 1
    print(f"Uyumlu: {ok}  Uyumsuz: {bad}")
    return 2 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
