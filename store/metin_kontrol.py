"""metinler.md içindeki her metnin mağaza sınırına sığdığını denetler."""

import re
import sys
from pathlib import Path

text = (Path(__file__).parent / "metinler.md").read_text(encoding="utf-8")
bad = False
for title, limit, body in re.findall(r"^### (.+?) \(en çok (\d+)\)\n(.*?)(?=^#|\Z)", text, re.M | re.S):
    n = len(body.strip())
    ok = 0 < n <= int(limit)
    bad |= not ok
    print(f"{'tamam' if ok else 'UZUN '} {n:>5}/{limit:<5} {title}")
sys.exit(bad)
