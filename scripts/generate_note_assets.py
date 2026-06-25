from __future__ import annotations

from pathlib import Path
import math
import re

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "doc_build" / "assets"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def load_font(size: int, bold: bool = False):
    candidates = []
    if bold:
        candidates += [
            "C:/Windows/Fonts/timesbd.ttf",
            "C:/Windows/Fonts/calibrib.ttf",
            "C:/Windows/Fonts/arialbd.ttf",
        ]
    candidates += [
        "C:/Windows/Fonts/times.ttf",
        "C:/Windows/Fonts/calibri.ttf",
        "C:/Windows/Fonts/arial.ttf",
    ]
    for candidate in candidates:
        path = Path(candidate)
        if path.exists():
            return ImageFont.truetype(str(path), size=size)
    return ImageFont.load_default()


FONT_TITLE = load_font(34, bold=True)
FONT_H2 = load_font(24, bold=True)
FONT_H3 = load_font(18, bold=True)
FONT_BODY = load_font(16)
FONT_SMALL = load_font(14)


def wrap_text(text: str, font, max_width: int, draw: ImageDraw.ImageDraw) -> list[str]:
    words = text.split()
    if not words:
        return [""]
    lines: list[str] = []
    current = words[0]
    for word in words[1:]:
        trial = f"{current} {word}"
        if draw.textbbox((0, 0), trial, font=font)[2] <= max_width:
            current = trial
        else:
            lines.append(current)
            current = word
    lines.append(current)
    return lines


def draw_rounded_box(
    draw: ImageDraw.ImageDraw,
    xy,
    radius: int,
    fill: str,
    outline: str,
    width: int = 2,
):
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)


def draw_centered_text(draw, box, title: str, body: list[str], title_fill="#183B33", body_fill="#31413C"):
    x1, y1, x2, y2 = box
    width = x2 - x1
    title_box = draw.textbbox((0, 0), title, font=FONT_H3)
    title_h = title_box[3] - title_box[1]
    current_y = y1 + 14
    draw.text((x1 + (width - (title_box[2] - title_box[0])) / 2, current_y), title, font=FONT_H3, fill=title_fill)
    current_y += title_h + 10
    for line in body:
        bbox = draw.textbbox((0, 0), line, font=FONT_SMALL)
        draw.text((x1 + 16, current_y), line, font=FONT_SMALL, fill=body_fill)
        current_y += (bbox[3] - bbox[1]) + 4


def generate_er_diagram():
    width, height = 2200, 1500
    image = Image.new("RGB", (width, height), "#FBF7EF")
    draw = ImageDraw.Draw(image)

    draw.text((90, 60), "ER-схема інформаційної системи бронювання номерів", font=FONT_TITLE, fill="#182321")
    subtitle = "Основні сутності, службові таблиці та ключові зв'язки в розробленій базі даних."
    draw.text((90, 118), subtitle, font=FONT_BODY, fill="#56635E")

    boxes = {
        "countries": (90, 240, 410, 400),
        "cities": (470, 240, 790, 400),
        "users": (90, 500, 450, 740),
        "hotels": (860, 240, 1240, 460),
        "rooms": (1320, 240, 1660, 430),
        "bookings": (860, 560, 1240, 820),
        "payments": (1320, 560, 1660, 730),
        "reviews": (1320, 780, 1660, 950),
        "audit_logs": (90, 860, 450, 1060),
        "wallet_transactions": (90, 1120, 520, 1330),
    }

    box_fill = "#FFFFFF"
    box_outline = "#D6E2DC"

    contents = {
        "countries": ["country_id (PK)", "country_name"],
        "cities": ["city_id (PK)", "country_id (FK)", "city_name"],
        "users": [
            "user_id (PK)",
            "username, email, role",
            "blocked, balance",
            "auth_provider",
        ],
        "hotels": [
            "hotel_id (PK)",
            "city_id (FK)",
            "owner_id (FK -> users)",
            "hotel_name, address, stars_rating",
            "latitude, longitude, place_id",
        ],
        "rooms": [
            "room_id (PK)",
            "hotel_id (FK)",
            "room_number, room_type",
            "capacity, price_per_night",
            "is_available",
        ],
        "bookings": [
            "booking_id (PK)",
            "user_id (FK)",
            "room_id (FK)",
            "check_in_date, check_out_date",
            "status, total_price",
        ],
        "payments": [
            "payment_id (PK)",
            "booking_id (FK, 1:1)",
            "payment_method, payment_status",
            "amount, payment_date",
        ],
        "reviews": [
            "review_id (PK)",
            "booking_id (FK, 1:1)",
            "user_id, hotel_id",
            "rating, comment",
        ],
        "audit_logs": [
            "audit_log_id (PK)",
            "user_id (FK)",
            "action, entity_name",
            "created_at",
        ],
        "wallet_transactions": [
            "wallet_transaction_id (PK)",
            "user_id (FK)",
            "booking_id (FK, nullable)",
            "transaction_type, amount",
            "created_at",
        ],
    }

    for name, box in boxes.items():
        draw_rounded_box(draw, box, radius=26, fill=box_fill, outline=box_outline, width=3)
        draw_centered_text(draw, box, name, contents[name])

    def connect(start, end, label: str, offset=(0, 0)):
        sx, sy = start
        ex, ey = end
        draw.line((sx, sy, ex, ey), fill="#DE6E2C", width=4)
        mx = (sx + ex) / 2 + offset[0]
        my = (sy + ey) / 2 + offset[1]
        bbox = draw.textbbox((0, 0), label, font=FONT_SMALL)
        padding = 8
        draw.rounded_rectangle(
            (mx - padding, my - padding, mx + (bbox[2] - bbox[0]) + padding, my + (bbox[3] - bbox[1]) + padding),
            radius=14,
            fill="#FFF3E8",
            outline="#F0C8A9",
            width=2,
        )
        draw.text((mx, my), label, font=FONT_SMALL, fill="#8D4B1D")

    connect((410, 320), (470, 320), "1 : M")
    connect((790, 320), (860, 320), "1 : M")
    connect((450, 600), (860, 350), "1 : M", offset=(0, -18))
    connect((1240, 340), (1320, 340), "1 : M")
    connect((450, 640), (860, 690), "1 : M", offset=(-12, 0))
    connect((1660, 340), (1660, 640), "1 : M", offset=(24, -10))
    connect((1240, 680), (1320, 645), "1 : 1", offset=(0, -18))
    connect((1240, 760), (1320, 865), "1 : 1", offset=(0, 8))
    connect((450, 940), (860, 720), "1 : M", offset=(-10, 8))
    connect((520, 1220), (860, 740), "1 : M", offset=(10, 22))

    note = (
        "Схема відображає 10 таблиць, які реалізують довідкові дані, операційні процеси, "
        "фінансові операції та аудит дій користувачів."
    )
    note_lines = wrap_text(note, FONT_BODY, width - 180, draw)
    y = 1380
    for line in note_lines:
        draw.text((90, y), line, font=FONT_BODY, fill="#4E5E58")
        y += 24

    image.save(OUT_DIR / "er_diagram.png")


def generate_architecture_diagram():
    width, height = 1900, 1100
    image = Image.new("RGB", (width, height), "#FBF7EF")
    draw = ImageDraw.Draw(image)

    draw.text((80, 50), "Архітектура програмного рішення", font=FONT_TITLE, fill="#182321")
    draw.text(
        (80, 110),
        "Взаємодія інтерфейсу, REST-рівня, бізнес-логіки, БД та інтеграцій із сервісами Google.",
        font=FONT_BODY,
        fill="#56635E",
    )

    columns = [
        ("UI / Browser", ["index.html", "login.html", "hotel.html", "booking.html", "audit.html"]),
        ("REST Controllers", ["HotelController", "RoomController", "BookingController", "UserController", "ReportController"]),
        ("Service Layer", ["HotelServiceImpl", "RoomServiceImpl", "BookingServiceImpl", "PaymentServiceImpl", "GoogleMapsGeocodingService"]),
        ("DAO Layer", ["HotelDAOImpl", "RoomDAOImpl", "BookingDAOImpl", "ReportDAOImpl"]),
        ("Persistence / External", ["MySQL", "Procedures & Triggers", "Google Login", "Google Maps APIs"]),
    ]

    x = 80
    box_w = 300
    gap = 58
    top = 240
    box_h = 560
    centers = []
    for title, lines in columns:
        box = (x, top, x + box_w, top + box_h)
        centers.append(((box[0] + box[2]) // 2, (box[1] + box[3]) // 2))
        draw_rounded_box(draw, box, radius=28, fill="#FFFFFF", outline="#D6E2DC", width=3)
        draw.text((x + 22, top + 22), title, font=FONT_H2, fill="#1B3C35")
        current_y = top + 82
        for line in lines:
            wrapped = wrap_text(f"• {line}", FONT_BODY, box_w - 44, draw)
            for wrap_line in wrapped:
                draw.text((x + 22, current_y), wrap_line, font=FONT_BODY, fill="#334540")
                current_y += 28
            current_y += 8
        x += box_w + gap

    for i in range(len(centers) - 1):
        sx, sy = centers[i]
        ex, ey = centers[i + 1]
        draw.line((sx + 150, sy, ex - 150, ey), fill="#DE6E2C", width=6)
        arrow_x = ex - 150
        arrow_y = ey
        draw.polygon(
            [(arrow_x, arrow_y), (arrow_x - 18, arrow_y - 12), (arrow_x - 18, arrow_y + 12)],
            fill="#DE6E2C",
        )

    footer = (
        "Архітектура базується на багатошаровому підході Spring Boot: користувацький інтерфейс "
        "викликає REST-контролери, ті делегують бізнес-правила сервісам, а сервіси працюють з DAO-рівнем і MySQL."
    )
    footer_lines = wrap_text(footer, FONT_BODY, width - 160, draw)
    y = 900
    for line in footer_lines:
        draw.text((80, y), line, font=FONT_BODY, fill="#4E5E58")
        y += 26

    image.save(OUT_DIR / "architecture_diagram.png")


def inline_markup(text: str) -> str:
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"`(.+?)`", r"<code>\1</code>", text)
    text = re.sub(r"\[(.+?)\]\((.+?)\)", r"\1", text)
    return text


def markdown_to_html(markdown_text: str) -> tuple[str, list[tuple[int, str, str]]]:
    lines = markdown_text.splitlines()
    html_parts: list[str] = []
    headings: list[tuple[int, str, str]] = []
    list_mode = None
    paragraph_buffer: list[str] = []

    def flush_paragraph():
        nonlocal paragraph_buffer
        if paragraph_buffer:
            text = " ".join(part.strip() for part in paragraph_buffer).strip()
            if text:
                html_parts.append(f"<p>{inline_markup(text)}</p>")
            paragraph_buffer = []

    def close_list():
        nonlocal list_mode
        if list_mode:
            html_parts.append(f"</{list_mode}>")
            list_mode = None

    for raw_line in lines:
        line = raw_line.rstrip()
        if not line.strip():
            flush_paragraph()
            close_list()
            continue

        if set(line.strip()) == {"-"} and len(line.strip()) >= 3:
            flush_paragraph()
            close_list()
            html_parts.append('<div class="page-break"></div>')
            continue

        if line.startswith("### "):
            flush_paragraph()
            close_list()
            title = line[4:].strip()
            anchor = f"h-{len(headings)+1}"
            headings.append((3, title, anchor))
            html_parts.append(f'<h3 id="{anchor}">{inline_markup(title)}</h3>')
            continue

        if line.startswith("## "):
            flush_paragraph()
            close_list()
            title = line[3:].strip()
            anchor = f"h-{len(headings)+1}"
            headings.append((2, title, anchor))
            html_parts.append(f'<h2 id="{anchor}">{inline_markup(title)}</h2>')
            continue

        if line.startswith("# "):
            flush_paragraph()
            close_list()
            title = line[2:].strip()
            anchor = f"h-{len(headings)+1}"
            headings.append((1, title, anchor))
            html_parts.append(f'<h1 id="{anchor}">{inline_markup(title)}</h1>')
            continue

        unordered = re.match(r"^\s*-\s+(.*)$", line)
        ordered = re.match(r"^\s*\d+\.\s+(.*)$", line)
        if unordered:
            flush_paragraph()
            if list_mode != "ul":
                close_list()
                list_mode = "ul"
                html_parts.append("<ul>")
            html_parts.append(f"<li>{inline_markup(unordered.group(1).strip())}</li>")
            continue
        if ordered:
            flush_paragraph()
            if list_mode != "ol":
                close_list()
                list_mode = "ol"
                html_parts.append("<ol>")
            html_parts.append(f"<li>{inline_markup(ordered.group(1).strip())}</li>")
            continue

        paragraph_buffer.append(line)

    flush_paragraph()
    close_list()
    return "\n".join(html_parts), headings


def build_html_note():
    markdown_text = (ROOT / "POIASNUVALNA_ZAPYSKA.md").read_text(encoding="utf-8")
    start_idx = markdown_text.find("## 1. Аналіз предметної області")
    if start_idx != -1:
        markdown_text = markdown_text[start_idx:]
    body_html, headings = markdown_to_html(markdown_text)

    toc_items = []
    for level, title, anchor in headings:
        if level in {1, 2, 3}:
            css_class = {1: "toc-level-1", 2: "toc-level-2", 3: "toc-level-3"}[level]
            toc_items.append(f'<li class="{css_class}"><a href="#{anchor}">{title}</a></li>')
    toc_html = "\n".join(toc_items)

    figure_block = f"""
    <div class="figure">
      <img src="assets/er_diagram.png" alt="ER-схема"/>
      <div class="caption">Рисунок 1 – ER-схема бази даних системи бронювання номерів.</div>
    </div>
    <div class="figure">
      <img src="assets/architecture_diagram.png" alt="Архітектурна схема"/>
      <div class="caption">Рисунок 2 – Багатошарова архітектура програмного рішення.</div>
    </div>
    <div class="figure-row">
      <div class="figure half">
        <img src="assets/screenshot_index.png" alt="Головна сторінка"/>
        <div class="caption">Рисунок 3 – Головна сторінка пошуку готелів.</div>
      </div>
      <div class="figure half">
        <img src="assets/screenshot_login.png" alt="Сторінка входу"/>
        <div class="caption">Рисунок 4 – Сторінка локального входу та реєстрації.</div>
      </div>
    </div>
    <div class="figure">
      <img src="assets/screenshot_hotel.png" alt="Сторінка готелю"/>
      <div class="caption">Рисунок 5 – Сторінка конкретного готелю з переліком номерів.</div>
    </div>
    """

    body_html = body_html.replace(
        '<h2 id="h-8">2. Розробка моделей даних</h2>',
        '<h2 id="h-8">2. Розробка моделей даних</h2>\n' + figure_block,
        1,
    )

    html = f"""<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="utf-8"/>
  <title>Пояснювальна записка</title>
  <style>
    @page {{ size: A4; margin: 2cm 2cm 2cm 2.5cm; }}
    body {{
      font-family: 'Times New Roman', serif;
      font-size: 14pt;
      line-height: 1.5;
      color: #111;
      margin: 0;
    }}
    .cover {{
      text-align: center;
      padding-top: 3cm;
      page-break-after: always;
    }}
    .cover .institution {{ font-size: 14pt; line-height: 1.45; }}
    .cover .title {{ font-size: 24pt; font-weight: bold; margin-top: 5cm; text-transform: uppercase; }}
    .cover .subtitle {{ font-size: 18pt; font-weight: bold; margin-top: 1cm; }}
    .cover .meta {{ margin-top: 4cm; text-align: right; }}
    .cover .bottom {{ position: absolute; bottom: 3cm; width: 100%; text-align: center; }}
    .toc-page {{ page-break-after: always; }}
    .toc-page h1 {{ text-align: center; margin-bottom: 16pt; }}
    .toc-page ul {{ list-style: none; padding-left: 0; }}
    .toc-page li {{ margin: 4pt 0; }}
    .toc-level-2 {{ margin-left: 18pt; }}
    .toc-level-3 {{ margin-left: 36pt; font-size: 12pt; }}
    h1, h2, h3 {{ font-weight: bold; margin: 18pt 0 10pt; }}
    h1 {{ text-align: center; font-size: 18pt; }}
    h2 {{ font-size: 16pt; }}
    h3 {{ font-size: 14pt; }}
    p {{ margin: 0 0 10pt 0; text-align: justify; }}
    ul, ol {{ margin: 0 0 10pt 24pt; }}
    li {{ margin-bottom: 4pt; }}
    strong {{ font-weight: bold; }}
    code {{
      font-family: 'Consolas', monospace;
      font-size: 11pt;
      background: #f5f5f5;
      padding: 1pt 3pt;
    }}
    .page-break {{ page-break-before: always; }}
    .figure {{
      margin: 18pt 0;
      text-align: center;
      page-break-inside: avoid;
    }}
    .figure img {{
      max-width: 100%;
      border: 1pt solid #d7d7d7;
    }}
    .figure-row {{
      display: table;
      width: 100%;
      table-layout: fixed;
      border-spacing: 10pt 0;
      margin: 18pt 0;
    }}
    .half {{
      display: table-cell;
      width: 50%;
      vertical-align: top;
    }}
    .caption {{
      font-size: 11pt;
      margin-top: 6pt;
      font-style: italic;
    }}
  </style>
</head>
<body>
  <div class="cover">
    <div class="institution">
      Національний університет «Львівська політехніка»<br/>
      Інститут комп'ютерних наук та інформаційних технологій<br/>
      Кафедра програмного забезпечення
    </div>
    <div class="title">ПОЯСНЮВАЛЬНА ЗАПИСКА</div>
    <div class="subtitle">до курсової роботи з дисципліни «Бази даних»</div>
    <div style="margin-top: 1cm; font-size: 16pt;">
      на тему:<br/><strong>Інформаційна система для автоматизації бронювання номерів у готелях</strong>
    </div>
    <div class="meta">
      Виконав:<br/>
      студент групи ПЗ-34<br/>
      <strong>Матрохін Сергій Ілліч</strong><br/><br/>
      Керівник:<br/>
      <strong>Майхер Вікторія Юріївна</strong>
    </div>
    <div class="bottom">Львів – 2026</div>
  </div>
  <div class="toc-page">
    <h1>ЗМІСТ</h1>
    <ul>{toc_html}</ul>
  </div>
  {body_html}
</body>
</html>
"""

    (ROOT / "doc_build").mkdir(exist_ok=True)
    (ROOT / "doc_build" / "POIASNUVALNA_ZAPYSKA.html").write_text(html, encoding="utf-8")


def main():
    generate_er_diagram()
    generate_architecture_diagram()
    build_html_note()
    print("Generated assets in", OUT_DIR)


if __name__ == "__main__":
    main()
