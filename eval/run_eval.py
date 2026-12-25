"""Test setini bir geri bildirim motorunda çalıştırır ve rapor yazar.

Kullanım (repo kök klasöründen):
    python -m eval.run_eval --engine dummy --testset eval/testset/ornek.jsonl   (hızlı deneme, 3 örnek)
    python -m eval.run_eval --engine gemini
    python -m eval.run_eval --engine gemini --model gemini-3.1-flash-lite --prompt v1

Çıktılar:
    eval/results/<zaman>_<motor>.md      özet rapor (Git'e girer)
    eval/results/raw/<zaman>_<motor>.json   modelin ham cevapları (Git'e girmez)
"""

from __future__ import annotations

import argparse
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import asdict
from datetime import datetime
from pathlib import Path

from eval.engines import ENGINES, REPO_ROOT
from eval.scoring import CaseScore, score_case
from shared import FeedbackRequest

RESULTS_DIR = REPO_ROOT / "eval" / "results"


def load_testset(path: Path) -> list[dict]:
    with path.open(encoding="utf-8") as f:
        return [json.loads(line) for line in f if line.strip()]


def run(engine, cases: list[dict]) -> list[dict]:
    def one(case: dict) -> dict:
        request = FeedbackRequest(case["text"], case["level"], case["topic"], case.get("duration_sec"))
        started = time.perf_counter()
        try:
            feedback = engine.generate(request)  # şemaya uymazsa burada hata fırlar
            error = None
        except Exception as exc:  # API hatası, bozuk JSON, şema ihlali: hepsi raporlanır, test durmaz
            feedback, error = None, f"{type(exc).__name__}: {exc}"
        elapsed = time.perf_counter() - started
        score = asdict(score_case(case, feedback)) if feedback else None
        status = "HATA" if error else f'{len(score["found"])}/{score["expected"]} bulundu'
        print(f'  {case["id"]:<10} {status}  ({elapsed:.1f} sn)')
        return {"case": case, "feedback": feedback, "error": error, "seconds": round(elapsed, 2), "score": score}

    with ThreadPoolExecutor(getattr(engine, "parallel", 1)) as pool:
        return list(pool.map(one, cases))


def summarize(engine_name: str, testset: Path, rows: list[dict]) -> str:
    ok = [r for r in rows if r["score"]]
    scores = [CaseScore(**r["score"]) for r in ok]
    expected = sum(s.expected for s in scores)
    found = sum(len(s.found) for s in scores)
    extra = sum(len(s.extra) for s in scores)
    invented = sum(len(s.not_in_text) for s in scores)
    mismatched = sum(len(s.type_mismatch) for s in scores)
    clean = [s for s in scores if s.expected == 0]
    false_alarm = sum(1 for s in clean if s.extra or s.not_in_text)
    avg = lambda xs: sum(xs) / len(xs) if xs else 0.0  # noqa: E731

    lines = [
        f"# Değerlendirme: {engine_name}",
        "",
        f"- Tarih: {datetime.now():%Y-%m-%d %H:%M}",
        f"- Test seti: `{testset.relative_to(REPO_ROOT).as_posix()}` ({len(rows)} örnek)",
        "",
        "| Ölçü | Değer |",
        "|---|---|",
        f"| Bulunan gerçek hata (recall) | {found}/{expected} ({avg([1] * found + [0] * (expected - found)):.0%}) |",
        f"| Hata türü farklı (bulunanlar içinde) | {mismatched}/{found} |",
        f"| Beklenmeyen hata (olası uydurma) | {extra} |",
        f"| Metinde geçmeyen hata (kesin uydurma) | {invented} |",
        f"| Hatasız metinde hata bulma | {false_alarm}/{len(clean)} |",
        f"| Şemaya uymayan / başarısız cevap | {len(rows) - len(ok)}/{len(rows)} |",
        f"| Ortalama puan | {avg([s.score for s in scores]):.1f} |",
        f"| Ortalama süre | {avg([r['seconds'] for r in rows]):.1f} sn |",
        "",
        "## Örnek bazında",
        "",
    ]
    for r in rows:
        lines.append(f'### {r["case"]["id"]} ({r["case"]["level"]})')
        if r["error"]:
            lines += [f'- **Başarısız:** `{r["error"][:300]}`', ""]
            continue
        s = r["score"]
        for title, key in [("Bulundu", "found"), ("Kaçırıldı", "missed"), ("Beklenmeyen", "extra"), ("Metinde yok", "not_in_text"), ("Tür farklı", "type_mismatch")]:
            if s[key]:
                lines.append(f"- {title}: " + "; ".join(f"`{x}`" for x in s[key]))
        lines += [f'- Puan: {s["score"]}', ""]
    return "\n".join(lines)


def main() -> None:
    parser = argparse.ArgumentParser(description="Talksy geri bildirim değerlendirmesi")
    parser.add_argument("--engine", choices=sorted(ENGINES), default="gemini")
    parser.add_argument("--model", help="Motorun model adı (ör. gemini-3.5-flash-lite, gemini-3.1-flash-lite)")
    parser.add_argument("--prompt", default="v2", help="eval/prompts/ içindeki dosya adı, uzantısız")
    parser.add_argument("--testset", type=Path, default=REPO_ROOT / "eval" / "testset" / "testset_v1.jsonl")
    args = parser.parse_args()

    options = {"prompt": args.prompt}
    if args.model:
        options["model"] = args.model
    engine = ENGINES[args.engine](**options)
    testset = args.testset.resolve()
    cases = load_testset(testset)

    print(f"{engine.name}: {len(cases)} örnek çalıştırılıyor")
    rows = run(engine, cases)

    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    slug = re.sub(r"[^a-z0-9.-]+", "-", engine.name.lower()).strip("-")
    (RESULTS_DIR / "raw").mkdir(parents=True, exist_ok=True)
    raw_path = RESULTS_DIR / "raw" / f"{stamp}_{slug}.json"
    raw_path.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    report_path = RESULTS_DIR / f"{stamp}_{slug}.md"
    report_path.write_text(summarize(engine.name, testset, rows), encoding="utf-8")
    print(f"\nRapor: {report_path.relative_to(REPO_ROOT)}\nHam cevaplar: {raw_path.relative_to(REPO_ROOT)}")


if __name__ == "__main__":
    main()
