"""Her geri bildirim motorunun uyacağı ortak arayüz.

Model tarafı (model/) bu sınıftan türetip `_generate` yazar.
Değerlendirme tarafı (eval/) yalnızca `generate` çağırır; hangi motor olduğunu bilmez.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass

from shared.validate import validate_feedback

LEVELS = ("A2", "B1", "B2", "C1")


@dataclass(frozen=True)
class FeedbackRequest:
    """Modele verilen girdi."""

    text: str  # Konuşmanın yazıya çevrilmiş hali (ham, düzeltilmemiş)
    level: str  # "A2" | "B1" | "B2" | "C1"
    topic: str  # Çarktan gelen konu, ör. "Describe your hometown"
    duration_sec: float | None = None  # Konuşma süresi; akıcılık ölçüleri için

    def __post_init__(self) -> None:
        if self.level not in LEVELS:
            raise ValueError(f"Geçersiz seviye: {self.level!r}, beklenen: {LEVELS}")
        if not self.text.strip():
            raise ValueError("Boş metin gönderilemez")


class FeedbackEngine(ABC):
    """Geri bildirim motoru. GeminiEngine, GemmaEngine vb. bundan türetilir."""

    #: Raporlarda görünecek kısa ad, ör. "gemini-2.5-flash-lite"
    name: str = "unnamed"

    def generate(self, request: FeedbackRequest) -> dict:
        """Geri bildirimi üretir ve şemaya uyduğunu doğrulayıp döndürür."""
        result = self._generate(request)
        validate_feedback(result)
        return result

    @abstractmethod
    def _generate(self, request: FeedbackRequest) -> dict:
        """Motorun asıl işi: eval/schema/feedback.schema.json'a uyan bir dict döndür."""
