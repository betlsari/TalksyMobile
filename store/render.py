"""Uygulama simgelerini, açılış görselini ve mağaza görsellerini üretir.

Maskot app-expo/src/ui/buddy.tsx'ten, ekranlar çalışan uygulamadan alınır; tasarım değişince yeniden çalıştırılır:

    cd app-expo && npx expo export --platform web --dev --output-dir /tmp/talksy-web && cd ..
    pip install playwright && playwright install chromium
    python store/render.py /tmp/talksy-web
"""

import asyncio
import base64
import functools
import http.server
import re
import sys
import threading
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "app-expo"
ASSETS = APP / "assets"
OUT = ROOT / "store"
FONT = APP / "node_modules/@expo-google-fonts/lexend/700Bold/Lexend_700Bold.ttf"

DAY = "linear-gradient(180deg,#2448F5 0%,#4F86FF 62%,#86BDFF 100%)"
SUNSET = "linear-gradient(180deg,#FFC58F 0%,#FF9C93 55%,#FF7FA6 100%)"
NIGHT = "linear-gradient(180deg,#0E1240,#1B2270)"
INK, WHITE = "#151A45", "#FFFFFF"

# dosya adı, önizleme ekranı (src/dev/preview.ts), dokunulacak buton, başlık, zemin, yazı rengi
SHOTS = [
    ("1-cark", "KonuCikti", None, "Çarkı çevir,<br>konun çıksın", DAY, WHITE),
    ("2-kayit", "Kayit", None, "Süreni seç,<br>İngilizce konuş", SUNSET, INK),
    ("3-hata", "Hata1", None, "Hatalarını<br>Türkçe açıklamayla gör", NIGHT, WHITE),
    ("4-dogal", "Sonuc", "Daha doğal söyle", "Daha doğal<br>söylemeyi öğren", DAY, WHITE),
    ("5-ilerleme", "Ilerleme", None, "İlerlemeni<br>gün gün izle", NIGHT, WHITE),
    ("6-seviye", "Main", None, "A2’den C1’e,<br>kendi seviyende", SUNSET, INK),
]
# klasör, genişlik, yükseklik
STORES = [("google", 1080, 1920), ("apple-buyuk", 1320, 2868), ("apple-orta", 1206, 2622)]


def buddy_paths() -> str:
    return re.search(r"const body = '([^']+)'", (APP / "src/ui/buddy.tsx").read_text(encoding="utf-8")).group(1)


def mono(body: str) -> str:
    """Android'in tek renkli simgesi: gözleri ve ağzı oyulmuş siluet."""
    return f"""<svg viewBox="-4 -4 128 126" width="100%"><defs><mask id="m"><rect x="-10" y="-10" width="140" height="140" fill="#fff"/>
      <ellipse cx="42" cy="52" rx="8" ry="10"/><ellipse cx="78" cy="52" rx="8" ry="10"/><path d="M45 69h30q-1 18 -15 18q-14 0 -15 -18Z"/></mask></defs>
      <path d="{body}" fill="#fff" mask="url(#m)"/></svg>"""


async def main(web: Path) -> None:
    handler = functools.partial(type("Quiet", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None}), directory=str(web))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}"

    async with async_playwright() as p:
        browser = await p.chromium.launch()
        phone = await browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=3)

        async def app(screen: str, press: str | None = None) -> None:
            await phone.goto(f"{base}/?ekran={screen}")
            await phone.wait_for_timeout(1800)
            if press:
                await phone.get_by_role("button", name=press).click()
                await phone.wait_for_timeout(700)

        await app("Main")
        svg = await phone.evaluate("[...document.querySelectorAll('svg')].find(s => s.getAttribute('viewBox') === '-4 -4 128 126').outerHTML")
        svg = re.sub(r'(<svg[^>]*?) width="[^"]*" height="[^"]*"', r'\1 width="100%"', svg, count=1)
        svg = re.sub(r'(<svg[^>]*?) style="[^"]*"', r"\1", svg, count=1)

        font = f"@font-face{{font-family:Lexend;font-weight:700;src:url({base}/__font.ttf)}}"
        page = await browser.new_page()
        await page.route("**/__font.ttf", lambda r: r.fulfill(path=str(FONT), content_type="font/ttf"))
        await page.goto(f"{base}/metadata.json")

        async def draw(path: Path, w: int, h: int, body: str, bg: str = "transparent") -> None:
            path.parent.mkdir(parents=True, exist_ok=True)
            await page.set_viewport_size({"width": w, "height": h})
            await page.set_content(f"<style>{font}*{{margin:0;box-sizing:border-box}}body{{width:{w}px;height:{h}px;overflow:hidden;position:relative;font-family:Lexend;font-weight:700;background:{bg}}}</style>{body}")
            await page.evaluate("document.fonts.load('700 40px Lexend').then(() => Promise.all([...document.images].map(i => i.decode())))")
            await page.screenshot(path=str(path), omit_background=bg == "transparent")

        def centered(size: float, inner: str, dy: float = 0) -> str:
            return f'<div style="position:absolute;left:50%;top:{50 + dy}%;width:{size}%;transform:translate(-50%,-50%);line-height:0">{inner}</div>'

        glow = '<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 42%,rgba(255,255,255,.34),rgba(255,255,255,0) 58%)"></div>'
        shaded = f'<div style="filter:drop-shadow(0 2.4vw 0 rgba(12,28,140,.30))">{svg}</div>'

        # Uygulama simgeleri
        await draw(ASSETS / "icon.png", 1024, 1024, glow + centered(74, shaded, 0.5), DAY)
        await draw(ASSETS / "android-icon-background.png", 1024, 1024, glow, DAY)
        # Android simgeyi daireye kadar kırpabilir; ortadaki %61'lik daire güvenlidir.
        await draw(ASSETS / "android-icon-foreground.png", 1024, 1024, centered(50, shaded, 0.5))
        await draw(ASSETS / "android-icon-monochrome.png", 1024, 1024, centered(48, mono(buddy_paths()), 0.5))
        await draw(ASSETS / "splash-icon.png", 1024, 1024, centered(92, svg))
        await draw(ASSETS / "favicon.png", 96, 96, centered(100, svg))

        # Google Play: simge ve tanıtım görseli
        await draw(OUT / "google/simge-512.png", 512, 512, glow + centered(74, shaded, 0.5), DAY)
        await draw(OUT / "google/tanitim-1024x500.png", 1024, 500, f"""
            <div style="position:absolute;left:70px;top:50%;transform:translateY(-50%);color:#fff">
              <div style="font-size:96px;letter-spacing:-.03em;line-height:1">talksy</div>
              <div style="font-size:36px;line-height:1.3;margin-top:22px;letter-spacing:-.01em">Çarkı çevir, konuş,<br>İngilizceni geliştir</div>
            </div>
            <div style="position:absolute;right:74px;top:50%;width:350px;transform:translateY(-50%);line-height:0;filter:drop-shadow(0 9px 0 rgba(12,28,140,.30))">{svg}</div>""", DAY)

        # Ekran görüntüleri
        for name, screen, press, title, bg, color in SHOTS:
            await app(screen, press)
            shot = "data:image/png;base64," + base64.b64encode(await phone.screenshot()).decode()
            for folder, w, h in STORES:
                top = h * 0.185
                await draw(OUT / folder / f"{name}.png", w, h, f"""
                    <div style="position:absolute;left:4%;right:4%;top:0;height:{top}px;display:flex;align-items:center;justify-content:center;text-align:center;color:{color};font-size:{w * 0.072}px;line-height:1.16;letter-spacing:-.025em">{title}</div>
                    <img src="{shot}" style="position:absolute;left:50%;top:{top}px;height:{h * 0.785}px;transform:translateX(-50%);border-radius:{w * 0.055}px;box-shadow:0 {w * 0.02}px {w * 0.06}px rgba(8,12,50,.32)">""", bg)
        await browser.close()


asyncio.run(main(Path(sys.argv[1]).resolve()))
