"""Bir motorun cevabını test örneğindeki beklenen hatalarla karşılaştırır."""

from __future__ import annotations

import re
from dataclasses import dataclass, field


def normalize(text: str) -> str:
    """Küçük harf, noktalama yok, tek boşluk: 'I am agree,' ile 'i am agree' eşleşsin diye."""
    text = re.sub(r"[^\w\s']", " ", text.lower())
    return re.sub(r"\s+", " ", text).strip()


STOPWORDS = {"a", "an", "the", "i", "you", "he", "she", "it", "we", "they", "is", "am", "are", "to", "of", "in", "on", "at", "and", "my"}


def _longest_common_run(a: list[str], b: list[str]) -> list[str]:
    best: list[str] = []
    for i in range(len(a)):
        for j in range(len(b)):
            k = 0
            while i + k < len(a) and j + k < len(b) and a[i + k] == b[j + k]:
                k += 1
            if k > len(best):
                best = a[i : i + k]
    return best


def spans_match(a: str, b: str) -> bool:
    """İki hata parçası aynı yeri mi işaret ediyor?

    Evet, eğer biri diğerinin içinde kelime kelime geçiyorsa ("the informations" / "informations")
    ya da en az 2 ardışık ortak kelimeleri varsa ve bunlardan biri "the, is, I" gibi boş bir kelime değilse
    ("Yesterday I wake up" / "I wake up at eight o'clock").
    """
    wa, wb = normalize(a).split(), normalize(b).split()
    if not wa or not wb:
        return False
    run = _longest_common_run(wa, wb)
    if len(run) == min(len(wa), len(wb)):  # kısa olan, uzun olanın içinde aynen geçiyor
        return True
    return len(run) >= 2 and any(w not in STOPWORDS for w in run)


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
