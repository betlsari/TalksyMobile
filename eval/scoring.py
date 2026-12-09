"""Bir motorun cevabını test örneğindeki beklenen hatalarla karşılaştırır."""

from __future__ import annotations

import re
from dataclasses import dataclass, field


def normalize(text: str) -> str:
    """Küçük harf, noktalama yok, tek boşluk: 'I am agree,' ile 'i am agree' eşleşsin diye."""
    text = re.sub(r"[^\w\s']", " ", text.lower())
    return re.sub(r"\s+", " ", text).strip()


def spans_match(a: str, b: str) -> bool:
    """İki hata parçası aynı yeri mi işaret ediyor? Biri diğerini içeriyorsa evet."""
    a, b = normalize(a), normalize(b)
    return bool(a and b) and (a in b or b in a)


@dataclass
class CaseScore:
    case_id: str
    expected: int
    found: list[str] = field(default_factory=list)  # bulunan beklenen hatalar
    missed: list[str] = field(default_factory=list)  # kaçırılan beklenen hatalar
    extra: list[str] = field(default_factory=list)  # beklenmeyen hatalar (olası uydurma)
    not_in_text: list[str] = field(default_factory=list)  # metinde geçmeyen "original" (kesin uydurma)
    type_mismatch: list[str] = field(default_factory=list)  # bulundu ama türü farklı: "beklenen → modelin verdiği"
    score: int | None = None


def score_case(case: dict, feedback: dict) -> CaseScore:
    expected = case["expected_errors"]
    model_errors = feedback["errors"]
    text = normalize(case["text"])
    result = CaseScore(case_id=case["id"], expected=len(expected), score=feedback["score"])

    used: set[int] = set()
    for exp in expected:
        hit = next(
            (i for i, err in enumerate(model_errors) if i not in used and spans_match(exp["original"], err["original"])),
            None,
        )
        if hit is None:
            result.missed.append(f'{exp["original"]} → {exp["correction"]}')
        else:
            used.add(hit)
            result.found.append(f'{exp["original"]} → {model_errors[hit]["correction"]}')
            if model_errors[hit]["type"] != exp["type"]:
                result.type_mismatch.append(f'{exp["original"]}: {exp["type"]} → {model_errors[hit]["type"]}')

    for i, err in enumerate(model_errors):
        label = f'{err["original"]} → {err["correction"]}'
        if normalize(err["original"]) not in text:
            result.not_in_text.append(label)
        elif i not in used:
            result.extra.append(label)
    return result
