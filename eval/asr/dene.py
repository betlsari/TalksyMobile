"""Ses kayıtlarını çalışan sunucuya gönderir: öğrencinin hataları metinde kalıyor mu, yoksa düzeltiliyor mu?

Önce server/ içinde `npm run dev` (ENGINE=openai). Sonra depo klasöründen: python -m eval.asr.dene
Kayıtlar okuma_listesi.md'deki gibi: eval/asr/kayitlar/<metin id>_<kişi>.m4a
"""

from __future__ import annotations

import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from eval.engines import post_to_server
from eval.scoring import normalize

HERE = Path(__file__).resolve().parent
TYPES = {".m4a": "audio/mp4", ".mp4": "audio/mp4", ".webm": "audio/webm"}  # sunucunun kabul ettikleri


def read_list(markdown: str) -> dict[str, dict]:
    """Okuma listesindeki metinler ve aynen kalması gereken yerler."""
    cases = {}
    for block in re.split(r"^### ", markdown, flags=re.M)[1:]:
        text = " ".join(re.findall(r"^> (.*)$", block, flags=re.M))
        line = re.search(r"^Aynen okunacak yerler: (.*)$", block, flags=re.M)
        cases[block.split("\n", 1)[0].strip()] = {"text": text, "keep": re.findall(r'"([^"]+)"', line[1]) if line else []}
    return cases


def kept(phrase: str, heard: str) -> bool:
    return f" {normalize(phrase)} " in f" {normalize(heard)} "


def main() -> None:
    cases = read_list((HERE / "okuma_listesi.md").read_text(encoding="utf-8"))
    files = sorted(p for p in (HERE / "kayitlar").glob("*") if p.suffix.lower() in TYPES)
    unknown = [p.name for p in files if p.stem.split("_")[0] not in cases]
    files = [p for p in files if p.name not in unknown]
    if unknown:
        print("Listede olmayan dosya adı, atlandı: " + ", ".join(unknown))
    if not files:
        sys.exit("Kayıt yok. Nasıl kaydedileceği: eval/asr/okuma_listesi.md (m4a)")

    def hear(path: Path) -> str | Exception:
        try:
            return post_to_server("http://localhost:8787", "transcribe", path.read_bytes(), TYPES[path.suffix.lower()])["text"]
        except Exception as exc:  # bir kayıt başarısız olursa diğerleri sürsün
            return exc

    with ThreadPoolExecutor(5) as pool:
        heard = list(pool.map(hear, files))

    total = good = failed = 0
    for path, text in zip(files, heard):
        print(f"\n{path.name}")
        if isinstance(text, Exception):
            failed += 1
            print(f"  BAŞARISIZ: {text}")
            continue
        case = cases[path.stem.split("_")[0]]
        print(f"  Okunan : {case['text']}\n  Yazılan: {text}")
        for phrase in case["keep"]:
            total += 1
            good += kept(phrase, text)
            print(f"  {'kaldı  ' if kept(phrase, text) else 'KAYBOLDU'} {phrase}")
    print(f"\nMetinde aynen kalan hata: {good}/{total}. Başarısız kayıt: {failed}/{len(files)}")


if __name__ == "__main__":
    main()
