"""Örnek çıktının ve test setlerinin ortak şemalara uyduğunu denetler. API anahtarı gerekmez."""

import json
import sys
from pathlib import Path

from jsonschema import Draft202012Validator

EVAL = Path(__file__).resolve().parent
sys.path.insert(0, str(EVAL.parent))

from shared import validate_feedback  # noqa: E402

validate_feedback(json.loads((EVAL / "schema/ornek_cikti.json").read_text(encoding="utf-8")))

case_schema = Draft202012Validator(json.loads((EVAL / "schema/testcase.schema.json").read_text(encoding="utf-8")))
problems = []
for path in sorted((EVAL / "testset").glob("*.jsonl")):
    seen = set()
    cases = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    for case in cases:
        where = f"{path.name} {case.get('id')}"
        problems += [f"{where}: {e.message}" for e in case_schema.iter_errors(case)]
        if case.get("id") in seen:
            problems.append(f"{where}: kimlik tekrar ediyor")
        seen.add(case.get("id"))
        for error in case.get("expected_errors", []):
            if error.get("original", "") not in case.get("text", ""):
                problems.append(f"{where}: metinde yok: {error.get('original')!r}")
    print(f"{path.name}: {len(cases)} örnek")

if problems:
    sys.exit("\n".join(problems))
print("Hepsi sözleşmeye uyuyor.")
