"""Değerlendirmede kullanılan motorlar. Hepsi shared.FeedbackEngine arayüzüne uyar.

Kendi modelimiz (model/) hazır olduğunda buraya bir satır eklemek yeterli: ENGINES sözlüğüne kaydet.
"""

from __future__ import annotations

import json
import os
import re
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path
from string import Template

from shared import FeedbackEngine, FeedbackRequest
from shared.validate import SCHEMA_PATH

REPO_ROOT = Path(__file__).resolve().parent.parent
PROMPTS_DIR = REPO_ROOT / "eval" / "prompts"


def load_env(path: Path = REPO_ROOT / ".env") -> None:
    """.env dosyasındaki ANAHTAR=değer satırlarını ortam değişkenlerine yükler."""
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def render_prompt(prompt_name: str, request: FeedbackRequest) -> str:
    template = Template((PROMPTS_DIR / f"{prompt_name}.md").read_text(encoding="utf-8"))
    return template.substitute(level=request.level, topic=request.topic, text=request.text)


def api_schema() -> dict:
    """Ortak şemanın API'ye gönderilecek hali: yalnızca belge amaçlı üst alanlar ($schema, $id, title) çıkarılır."""
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    for key in ("$schema", "$id", "title"):
        schema.pop(key, None)
    return schema


def parse_json(raw: str) -> dict:
    """Model cevabındaki JSON'u çıkarır; ```json ... ``` sarmalını da kabul eder."""
    match = re.search(r"```(?:json)?\s*(.*?)```", raw, re.DOTALL)
    return json.loads(match.group(1) if match else raw)


class GeminiEngine(FeedbackEngine):
    """Gemini API (varsayılan: 3.5 Flash-Lite; 2.5 Flash-Lite yeni kullanıcılara kapalı). GEMINI_API_KEY .env içinde olmalı.

    Ücretsiz katmanın düşük limitleri için:
    - iki istek arasında en az `min_interval` saniye bekler,
    - 429 (limit doldu) ya da 503 (sunucu yoğun) gelirse artan aralıklarla `max_retries` kez yeniden dener.
    """

    RETRY_CODES = {429, 503}

    def __init__(
        self,
        model: str = "gemini-3.5-flash-lite",
        prompt: str = "v2",
        min_interval: float = 4.0,
        max_retries: int = 3,
        retry_wait: float = 15.0,
    ) -> None:
        from google import genai  # yalnızca bu motor kullanılınca gerekir

        load_env()
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError("GEMINI_API_KEY bulunamadı. .env dosyasına anahtarı yaz.")
        self._client = genai.Client(api_key=api_key)
        self._model = model
        self._prompt = prompt
        self._min_interval = min_interval
        self._max_retries = max_retries
        self._retry_wait = retry_wait
        self._last_call = 0.0
        self._schema = api_schema()
        self.name = f"{model} / prompt {prompt}"

    def _call(self, contents: str):
        from google.genai import types

        wait = self._min_interval - (time.monotonic() - self._last_call)
        if wait > 0:
            time.sleep(wait)
        self._last_call = time.monotonic()
        return self._client.models.generate_content(
            model=self._model,
            contents=contents,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_json_schema=self._schema,  # model bu formatın dışına çıkamaz
                temperature=0.2,
            ),
        )

    def _generate(self, request: FeedbackRequest) -> dict:
        from google.genai import errors

        contents = render_prompt(self._prompt, request)
        for attempt in range(self._max_retries + 1):
            try:
                return parse_json(self._call(contents).text)
            except errors.APIError as exc:
                if exc.code not in self.RETRY_CODES or attempt == self._max_retries:
                    raise
                delay = self._retry_wait * 2**attempt
                print(f"    {exc.code}: limit/yoğunluk, {delay:.0f} sn bekleyip yeniden deneniyor...")
                time.sleep(delay)
        raise AssertionError("ulaşılamaz")


class ServerEngine(FeedbackEngine):
    """Çalışan sunucu (server/, `npm run dev`): uygulamanın alacağı cevabın aynısını dener.

    Modeli sunucu seçer (OPENAI_MODEL); buradaki `model` yalnızca raporun adıdır.
    """

    parallel = 5

    def __init__(self, model: str = "openai", url: str = "http://localhost:8787", **_: object) -> None:
        self._url = url
        self.name = f"server {model}"

    def _generate(self, request: FeedbackRequest) -> dict:
        body = {"text": request.text, "level": request.level, "topic": request.topic, "duration_sec": request.duration_sec}
        return post_to_server(self._url, "evaluate", json.dumps(body).encode(), "application/json")


def post_to_server(url: str, path: str, data: bytes, content_type: str) -> dict:
    """Her istek yeni bir cihaz kimliğiyle gider; cihaz başına günlük sınır denemeyi durdurmaz."""
    headers = {"content-type": content_type, "x-device-id": str(uuid.uuid4())}
    try:
        with urllib.request.urlopen(urllib.request.Request(f"{url}/v1/{path}", data, headers), timeout=90) as res:
            return json.load(res)
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"sunucu {exc.code}: {exc.read().decode(errors='replace')[:200]}") from None


class DummyEngine(FeedbackEngine):
    """API anahtarı olmadan akışı denemek için: hiç hata bulmayan sahte motor."""

    name = "dummy"

    def __init__(self, **_: object) -> None:
        pass

    def _generate(self, request: FeedbackRequest) -> dict:
        return {"errors": [], "better_phrases": [], "vocabulary": [], "score": 5, "study_topics": []}


ENGINES: dict[str, type[FeedbackEngine]] = {
    "gemini": GeminiEngine,
    "server": ServerEngine,
    "dummy": DummyEngine,
}
