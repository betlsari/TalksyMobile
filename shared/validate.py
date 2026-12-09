"""Bir geri bildirimin eval/schema/feedback.schema.json'a uyup uymadığını kontrol eder."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from jsonschema import Draft202012Validator

SCHEMA_PATH = Path(__file__).resolve().parent.parent / "eval" / "schema" / "feedback.schema.json"


class FeedbackValidationError(ValueError):
    """Çıktı şemaya uymadığında fırlatılır; tüm sorunları tek mesajda listeler."""


@lru_cache(maxsize=1)
def _validator() -> Draft202012Validator:
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    return Draft202012Validator(schema)


def validate_feedback(data: dict) -> None:
    errors = sorted(_validator().iter_errors(data), key=lambda e: list(e.path))
    if errors:
        lines = [f"- {'/'.join(map(str, e.path)) or '(kök)'}: {e.message}" for e in errors]
        raise FeedbackValidationError("Geri bildirim şemaya uymuyor:\n" + "\n".join(lines))
