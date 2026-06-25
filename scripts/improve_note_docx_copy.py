from __future__ import annotations

from copy import deepcopy
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import re
import xml.etree.ElementTree as ET

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
SOURCE_DOCX = ROOT / "POIASNUVALNA_ZAPYSKA.docx"
TARGET_DOCX = ROOT / "POIASNUVALNA_ZAPYSKA_IMPROVED.docx"
ASSETS_DIR = ROOT / "doc_build" / "assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)

NS = {
    "w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "pr": "http://schemas.openxmlformats.org/package/2006/relationships",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "pic": "http://schemas.openxmlformats.org/drawingml/2006/picture",
    "wp": "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing",
}

ET.register_namespace("w", NS["w"])
ET.register_namespace("r", NS["r"])
ET.register_namespace("a", NS["a"])
ET.register_namespace("pic", NS["pic"])
ET.register_namespace("wp", NS["wp"])
ET.register_namespace("pr", NS["pr"])


def qn(prefix: str, tag: str) -> str:
    return f"{{{NS[prefix]}}}{tag}"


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


FONT_TITLE = load_font(32, bold=True)
FONT_BODY = load_font(18)
FONT_BOLD = load_font(18, bold=True)


def draw_wrapped_text(draw: ImageDraw.ImageDraw, text: str, xy: tuple[int, int], font, fill: str, width: int, line_gap: int = 6):
    x, y = xy
    words = text.split()
    lines = []
    current = words[0] if words else ""
    for word in words[1:]:
        trial = f"{current} {word}"
        if draw.textbbox((0, 0), trial, font=font)[2] - draw.textbbox((0, 0), trial, font=font)[0] <= width:
            current = trial
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    for line in lines:
        draw.text((x, y), line, font=font, fill=fill)
        bbox = draw.textbbox((0, 0), line, font=font)
        y += (bbox[3] - bbox[1]) + line_gap
    return y


def generate_use_case_diagram() -> Path:
    path = ASSETS_DIR / "use_case_diagram.png"
    if path.exists():
        return path

    width, height = 1800, 1150
    image = Image.new("RGB", (width, height), "#FBF7EF")
    draw = ImageDraw.Draw(image)
    draw.text((70, 45), "Діаграма варіантів використання системи", font=FONT_TITLE, fill="#182321")

    # system boundary
    boundary = (380, 150, 1460, 1040)
    draw.rounded_rectangle(boundary, radius=32, outline="#D7E2DD", width=4, fill="#FFFFFF")
    draw.text((boundary[0] + 30, boundary[1] + 20), "Інформаційна система бронювання номерів", font=FONT_BOLD, fill="#1B3C35")

    def actor(cx: int, cy: int, label: str):
        draw.ellipse((cx - 35, cy - 110, cx + 35, cy - 40), outline="#274F45", width=4)
        draw.line((cx, cy - 40, cx, cy + 40), fill="#274F45", width=4)
        draw.line((cx - 55, cy - 5, cx + 55, cy - 5), fill="#274F45", width=4)
        draw.line((cx, cy + 40, cx - 45, cy + 105), fill="#274F45", width=4)
        draw.line((cx, cy + 40, cx + 45, cy + 105), fill="#274F45", width=4)
        draw.text((cx - 70, cy + 125), label, font=FONT_BOLD, fill="#20312D")

    def use_case(box: tuple[int, int, int, int], label: str):
        draw.ellipse(box, outline="#DE6E2C", width=4, fill="#FFF3E8")
        text_w = box[2] - box[0] - 30
        draw_wrapped_text(draw, label, (box[0] + 18, box[1] + 22), FONT_BODY, "#78401A", text_w, line_gap=2)

    actor(160, 350, "Клієнт")
    actor(160, 760, "Менеджер готелю")
    actor(1650, 560, "Адміністратор")

    use_cases = {
        "Пошук готелів і номерів": (540, 220, 900, 330),
        "Створення бронювання": (540, 360, 900, 470),
        "Оплата та перегляд операцій": (540, 500, 900, 610),
        "Залишення відгуку": (540, 640, 900, 750),
        "Керування власними номерами": (970, 300, 1360, 410),
        "Підтвердження та скасування бронювань": (970, 460, 1360, 590),
        "Створення готелів": (970, 650, 1360, 760),
        "Призначення менеджерів": (970, 800, 1360, 910),
        "Управління користувачами і ролями": (970, 960, 1360, 1070),
    }

    for label, box in use_cases.items():
        use_case(box, label)

    def connect(x1, y1, x2, y2):
        draw.line((x1, y1, x2, y2), fill="#5E746D", width=3)

    connect(215, 350, 540, 275)
    connect(215, 350, 540, 415)
    connect(215, 350, 540, 555)
    connect(215, 350, 540, 695)

    connect(215, 760, 970, 355)
    connect(215, 760, 970, 525)

    connect(1610, 560, 1360, 705)
    connect(1610, 560, 1360, 855)
    connect(1610, 560, 1360, 1015)

    image.save(path)
    return path


def generate_activity_diagram() -> Path:
    path = ASSETS_DIR / "booking_activity_diagram.png"
    if path.exists():
        return path

    width, height = 1400, 1500
    image = Image.new("RGB", (width, height), "#FBF7EF")
    draw = ImageDraw.Draw(image)
    draw.text((70, 45), "Діаграма процесу бронювання номера", font=FONT_TITLE, fill="#182321")

    steps = [
        "Початок роботи користувача",
        "Вибір країни, міста та готелю",
        "Перегляд номерів готелю",
        "Вибір номера і дат проживання",
        "Перевірка доступності номера",
        "Створення бронювання",
        "Оплата з балансу або через сценарій оплати",
        "Підтвердження бронювання менеджером",
        "Завершення проживання та відгук",
    ]

    x1, x2 = 300, 1100
    box_h = 95
    start_y = 150
    gap = 48

    def rounded(box, fill="#FFFFFF", outline="#D6E2DC"):
        draw.rounded_rectangle(box, radius=26, fill=fill, outline=outline, width=4)

    def arrow(cx, y1, y2):
        draw.line((cx, y1, cx, y2), fill="#DE6E2C", width=5)
        draw.polygon([(cx, y2), (cx - 12, y2 - 18), (cx + 12, y2 - 18)], fill="#DE6E2C")

    draw.ellipse((650 - 28, start_y - 60, 650 + 28, start_y - 4), fill="#24483F")
    current_top = start_y
    for idx, step in enumerate(steps):
        box = (x1, current_top, x2, current_top + box_h)
        fill = "#FFF3E8" if idx in {4, 6} else "#FFFFFF"
        rounded(box, fill=fill)
        draw_wrapped_text(draw, step, (x1 + 26, current_top + 26), FONT_BODY, "#24322D", x2 - x1 - 52, line_gap=2)
        if idx < len(steps) - 1:
            arrow(700, current_top + box_h, current_top + box_h + gap - 8)
        current_top += box_h + gap
    draw.ellipse((700 - 28, current_top + 8, 700 + 28, current_top + 64), fill="#24483F")

    note = (
        "Діаграма показує наскрізний сценарій від пошуку готелю до фіналізації бронювання, "
        "оплати та можливості залишити відгук після завершення проживання."
    )
    draw_wrapped_text(draw, note, (90, 1360), FONT_BODY, "#4E5E58", 1200)
    image.save(path)
    return path


def paragraph_text(p: ET.Element) -> str:
    return "".join((t.text or "") for t in p.findall(".//w:t", NS)).strip()


def make_paragraph(text: str, align: str | None = None, bold: bool = False, italic: bool = False) -> ET.Element:
    p = ET.Element(qn("w", "p"))
    ppr = ET.SubElement(p, qn("w", "pPr"))
    spacing = ET.SubElement(ppr, qn("w", "spacing"))
    spacing.set(qn("w", "before"), "0")
    spacing.set(qn("w", "after"), "180")
    spacing.set(qn("w", "line"), "360")
    spacing.set(qn("w", "lineRule"), "auto")
    if align:
        jc = ET.SubElement(ppr, qn("w", "jc"))
        jc.set(qn("w", "val"), align)
    r = ET.SubElement(p, qn("w", "r"))
    rpr = ET.SubElement(r, qn("w", "rPr"))
    if bold:
        ET.SubElement(rpr, qn("w", "b"))
    if italic:
        ET.SubElement(rpr, qn("w", "i"))
    sz = ET.SubElement(rpr, qn("w", "sz"))
    sz.set(qn("w", "val"), "28")
    t = ET.SubElement(r, qn("w", "t"))
    t.set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
    t.text = text
    return p


def make_caption(text: str) -> ET.Element:
    return make_paragraph(text, align="center", italic=True)


def make_table(headers: list[str], rows: list[list[str]], widths: list[int] | None = None) -> ET.Element:
    cols = len(headers)
    if widths is None:
        widths = [9000 // cols] * cols

    tbl = ET.Element(qn("w", "tbl"))
    tbl_pr = ET.SubElement(tbl, qn("w", "tblPr"))
    tbl_style = ET.SubElement(tbl_pr, qn("w", "tblStyle"))
    tbl_style.set(qn("w", "val"), "TableGrid")
    tbl_w = ET.SubElement(tbl_pr, qn("w", "tblW"))
    tbl_w.set(qn("w", "w"), "0")
    tbl_w.set(qn("w", "type"), "auto")
    tbl_look = ET.SubElement(tbl_pr, qn("w", "tblLook"))
    tbl_look.set(qn("w", "val"), "04A0")
    tbl_look.set(qn("w", "firstRow"), "1")
    tbl_look.set(qn("w", "lastRow"), "0")
    tbl_look.set(qn("w", "firstColumn"), "1")
    tbl_look.set(qn("w", "lastColumn"), "0")
    tbl_look.set(qn("w", "noHBand"), "0")
    tbl_look.set(qn("w", "noVBand"), "1")

    grid = ET.SubElement(tbl, qn("w", "tblGrid"))
    for w in widths:
        gc = ET.SubElement(grid, qn("w", "gridCol"))
        gc.set(qn("w", "w"), str(w))

    def make_row(values: list[str], header: bool = False):
        tr = ET.SubElement(tbl, qn("w", "tr"))
        for value, width in zip(values, widths):
            tc = ET.SubElement(tr, qn("w", "tc"))
            tc_pr = ET.SubElement(tc, qn("w", "tcPr"))
            tc_w = ET.SubElement(tc_pr, qn("w", "tcW"))
            tc_w.set(qn("w", "w"), str(width))
            tc_w.set(qn("w", "type"), "dxa")
            if header:
                shd = ET.SubElement(tc_pr, qn("w", "shd"))
                shd.set(qn("w", "fill"), "E8F0EC")
            p = ET.SubElement(tc, qn("w", "p"))
            ppr = ET.SubElement(p, qn("w", "pPr"))
            spacing = ET.SubElement(ppr, qn("w", "spacing"))
            spacing.set(qn("w", "before"), "40")
            spacing.set(qn("w", "after"), "40")
            r = ET.SubElement(p, qn("w", "r"))
            rpr = ET.SubElement(r, qn("w", "rPr"))
            if header:
                ET.SubElement(rpr, qn("w", "b"))
            sz = ET.SubElement(rpr, qn("w", "sz"))
            sz.set(qn("w", "val"), "24")
            t = ET.SubElement(r, qn("w", "t"))
            t.set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
            t.text = value

    make_row(headers, header=True)
    for row in rows:
        make_row(row, header=False)
    return tbl


def next_rel_id(rels_root: ET.Element) -> str:
    used = set()
    for rel in rels_root.findall("{http://schemas.openxmlformats.org/package/2006/relationships}Relationship"):
        rid = rel.get("Id", "")
        m = re.match(r"rId(\d+)$", rid)
        if m:
            used.add(int(m.group(1)))
    candidate = 1
    while candidate in used:
        candidate += 1
    return f"rId{candidate}"


def make_image_paragraph(rel_id: str, image_path: Path, docpr_id: int, max_width_px: int = 820) -> ET.Element:
    with Image.open(image_path) as img:
        w_px, h_px = img.size
    scale = min(1.0, max_width_px / w_px)
    cx = int(w_px * scale * 9525)
    cy = int(h_px * scale * 9525)

    p = ET.Element(qn("w", "p"))
    ppr = ET.SubElement(p, qn("w", "pPr"))
    jc = ET.SubElement(ppr, qn("w", "jc"))
    jc.set(qn("w", "val"), "center")
    r = ET.SubElement(p, qn("w", "r"))
    drawing = ET.SubElement(r, qn("w", "drawing"))
    inline = ET.SubElement(drawing, qn("wp", "inline"))
    inline.set("distT", "0")
    inline.set("distB", "0")
    inline.set("distL", "0")
    inline.set("distR", "0")
    extent = ET.SubElement(inline, qn("wp", "extent"))
    extent.set("cx", str(cx))
    extent.set("cy", str(cy))
    effect_extent = ET.SubElement(inline, qn("wp", "effectExtent"))
    effect_extent.set("l", "0")
    effect_extent.set("t", "0")
    effect_extent.set("r", "0")
    effect_extent.set("b", "0")
    doc_pr = ET.SubElement(inline, qn("wp", "docPr"))
    doc_pr.set("id", str(docpr_id))
    doc_pr.set("name", image_path.name)
    c_nv_graphic = ET.SubElement(inline, qn("wp", "cNvGraphicFramePr"))
    locks = ET.SubElement(c_nv_graphic, qn("a", "graphicFrameLocks"))
    locks.set("noChangeAspect", "1")
    graphic = ET.SubElement(inline, qn("a", "graphic"))
    graphic_data = ET.SubElement(graphic, qn("a", "graphicData"))
    graphic_data.set("uri", "http://schemas.openxmlformats.org/drawingml/2006/picture")
    pic = ET.SubElement(graphic_data, qn("pic", "pic"))
    nv = ET.SubElement(pic, qn("pic", "nvPicPr"))
    c_nv = ET.SubElement(nv, qn("pic", "cNvPr"))
    c_nv.set("id", "0")
    c_nv.set("name", image_path.name)
    ET.SubElement(nv, qn("pic", "cNvPicPr"))
    blip_fill = ET.SubElement(pic, qn("pic", "blipFill"))
    blip = ET.SubElement(blip_fill, qn("a", "blip"))
    blip.set(qn("r", "embed"), rel_id)
    stretch = ET.SubElement(blip_fill, qn("a", "stretch"))
    ET.SubElement(stretch, qn("a", "fillRect"))
    sppr = ET.SubElement(pic, qn("pic", "spPr"))
    xfrm = ET.SubElement(sppr, qn("a", "xfrm"))
    off = ET.SubElement(xfrm, qn("a", "off"))
    off.set("x", "0")
    off.set("y", "0")
    ext = ET.SubElement(xfrm, qn("a", "ext"))
    ext.set("cx", str(cx))
    ext.set("cy", str(cy))
    geom = ET.SubElement(sppr, qn("a", "prstGeom"))
    geom.set("prst", "rect")
    ET.SubElement(geom, qn("a", "avLst"))
    return p


INSERTIONS = {
    "1.3. Постановка завдання": {
        "paragraphs": [
            "Досягнення поставленої мети передбачає не лише створення окремих програмних модулів, а й побудову цілісної інформаційної системи, у межах якої всі процеси, пов’язані з бронюванням номерів у готелях, виконуються узгоджено та на основі єдиної бази даних. Такий підхід дає змогу забезпечити структуроване зберігання довідкової та операційної інформації, контроль прав доступу для різних категорій користувачів, перевірку коректності бізнес-операцій і формування звітності для аналізу діяльності системи. Отже, постановка завдання охоплює як проєктування самої бази даних, так і реалізацію прикладного програмного забезпечення, що забезпечує взаємодію користувача з цією базою в межах основних бізнес-процесів."
        ],
        "tables": [
            (
                "Таблиця 1 – Ролі користувачів та їх основні функції в системі.",
                ["Роль", "Основні функції", "Результат роботи в системі"],
                [
                    ["Клієнт", "Пошук готелів, бронювання, оплата, відгуки, керування профілем", "Оформлює проживання та працює з власними операціями"],
                    ["Менеджер готелю", "Керування номерами, підтвердження і скасування бронювань, перегляд звітів", "Підтримує актуальний стан номерного фонду свого готелю"],
                    ["Адміністратор", "Створення готелів, призначення менеджерів, керування користувачами, аудит, імпорт і звіти", "Здійснює централізоване адміністрування системи"],
                ],
                [1800, 3800, 3400],
            )
        ],
        "images": [
            ("Рисунок 12 – Діаграма варіантів використання системи для трьох основних ролей.", generate_use_case_diagram()),
        ],
    },
    "2.1. Концептуальне проєктування": {
        "paragraphs": [
            "Виділені сутності відображають як довідковий, так і операційний рівень предметної області. Довідкові сутності забезпечують формалізований опис місця розташування готелів, користувачів та номерного фонду, тоді як операційні сутності фіксують життєвий цикл бронювання, факт оплати, формування відгуків і накопичення історії дій у системі. Така концептуальна модель дає змогу покрити весь ключовий сценарій роботи застосунку: від пошуку готелю та номера до завершення бронювання, проведення оплати, залишення відгуку та формування аналітичної інформації для адміністратора і менеджера готелю."
        ]
    },
    "2.3. Логічне проєктування бази даних": {
        "paragraphs": [
            "На логічному рівні структура бази даних була побудована за принципом розділення довідкових, транзакційних і службових даних. Таке розмежування дозволяє зменшити дублювання інформації, спростити підтримку цілісності зв’язків між об’єктами та забезпечити коректне виконання основних операцій системи. Довідкові таблиці використовуються для опису стабільних сутностей, транзакційні таблиці фіксують події й факти взаємодії користувачів із системою, а службові таблиці підтримують аудит і фінансову історію. У сукупності це формує структуру, достатню як для щоденної роботи користувачів, так і для подальшого аналітичного опрацювання накопичених даних."
        ],
        "tables": [
            (
                "Таблиця 2 – Узагальнена характеристика таблиць бази даних.",
                ["Таблиця", "Ключові поля", "Основне призначення"],
                [
                    ["countries", "country_id, country_name", "Зберігання переліку країн"],
                    ["cities", "city_id, country_id, city_name", "Зберігання міст із прив’язкою до країн"],
                    ["users", "user_id, username, role, balance", "Облікові записи, ролі та баланс користувачів"],
                    ["hotels", "hotel_id, city_id, owner_id", "Дані про готелі та закріплених менеджерів"],
                    ["rooms", "room_id, hotel_id, room_number", "Номерний фонд готелів"],
                    ["bookings", "booking_id, user_id, room_id", "Бронювання номерів на вибраний період"],
                    ["payments", "payment_id, booking_id", "Оплати та їх статуси"],
                    ["wallet_transactions", "wallet_transaction_id, user_id", "Історія фінансових операцій користувача"],
                    ["reviews", "review_id, booking_id, rating", "Відгуки після проживання"],
                    ["audit_logs", "audit_log_id, user_id, action", "Журнал подій у системі"],
                ],
                [1700, 3200, 4300],
            )
        ],
    },
    "3.2. Структурна модель інформаційної системи": {
        "paragraphs": [
            "Структурна модель розробленої інформаційної системи базується на багатошаровому підході, який забезпечує розподіл відповідальності між компонентами та спрощує підтримку програмного коду. Користувач взаємодіє з веб-інтерфейсом, який формує HTTP-запити до контролерів прикладного рівня. Контролери приймають запити, виконують первинну маршрутизацію та передають їх до сервісного шару, де реалізовано основні бізнес-правила системи. Далі сервісний рівень звертається до DAO-компонентів для виконання операцій читання та запису в базу даних, а результат у зворотному напрямку повертається до інтерфейсу у зручній для користувача формі. Така схема підвищує керованість проєкту та дозволяє окремо розвивати інтерфейс, бізнес-логіку й механізми доступу до даних."
        ]
    },
    "3.4. Реалізація функцій системи": {
        "tables": [],
        "images": [
            ("Рисунок 13 – Діаграма діяльності процесу бронювання номера в системі.", generate_activity_diagram()),
        ],
    },
    "4.1. Характеристика первинного джерела даних": {
        "tables": [
            (
                "Таблиця 3 – Основні джерела даних, використані в проєкті.",
                ["Джерело", "Формат", "Призначення", "Орієнтовний обсяг"],
                [
                    ["schema.sql", "SQL", "Створення структури бази даних", "10 таблиць"],
                    ["seed.sql", "SQL", "Малий демонстраційний набір початкових даних", "Десятки записів"],
                    ["methodology_seed.sql", "SQL", "Великий набір ініціалізаційних даних для методички", "1150+ записів"],
                    ["rooms_bulk_1000.csv", "CSV", "Імпорт зовнішніх записів у таблицю rooms", "1000 записів"],
                    ["Операційні дані користувачів", "REST/DB", "Бронювання, оплати, відгуки, аудит", "Змінний обсяг"],
                ],
                [2200, 1200, 3800, 1800],
            )
        ]
    },
    "4.2. Алгоритм трансформації даних при завантаженні": {
        "paragraphs": [
            "Процес трансформації даних при завантаженні з файлу реалізовано таким чином, щоб забезпечити коректне зіставлення зовнішніх записів із внутрішньою структурою бази даних. Основна ідея полягає в тому, що кожен запис із CSV-файлу спочатку проходить етап синтаксичної перевірки, після чого виконується логічна перевірка відповідності наявним у системі готелям і відсутності дублюючих номерів. Лише після цього дані можуть бути інтерпретовані як новий запис таблиці rooms. Такий підхід дає змогу не лише наповнювати систему великим масивом інформації, а й автоматично відсівати помилкові або надлишкові записи."
        ],
        "tables": [
            (
                "Таблиця 4 – Відповідність полів CSV-файлу та таблиці rooms.",
                ["Поле CSV", "Поле таблиці rooms", "Перевірка", "Примітка"],
                [
                    ["hotel_name", "hotel_id (через пошук готелю)", "Готель повинен існувати", "Назва зіставляється з записами hotels"],
                    ["room_number", "room_number", "Не допускається дубль в межах hotel_id", "Разом із hotel_id формує унікальність"],
                    ["room_type", "room_type", "Не порожнє значення", "Тип номера зберігається як текстова характеристика"],
                    ["capacity", "capacity", "Ціле число > 0", "Використовується у фільтрах пошуку"],
                    ["price_per_night", "price_per_night", "Додатне десяткове число", "Визначає вартість проживання за ніч"],
                    ["is_available", "is_available", "Логічне значення", "Відображає технічний стан номера в системі"],
                ],
                [1600, 2200, 2200, 2500],
            )
        ]
    },
    "4.3. Алгоритм генерації тестових даних": {
        "paragraphs": [
            "Для перевірки працездатності системи було використано два рівні тестових даних, які відрізняються за призначенням і масштабом. Перший рівень становить компактний демонстраційний набір, що дозволяє швидко перевіряти основні сценарії роботи застосунку під час розробки та налагодження. Другий рівень орієнтований на виконання вимог методичних вказівок щодо ініціалізації бази даних великим масивом записів. Саме тому в проєкті поєднано невеликий стартовий набір для повсякденної роботи та розширений набір даних, який моделює більш реалістичне інформаційне навантаження на систему."
        ]
    },
    "5.1. Інтерфейси управління даними": {
        "paragraphs": [
            "Інтерфейсна частина системи побудована так, щоб кожна роль користувача працювала лише з тими функціями, які відповідають її предметній області та рівню доступу. Гість може ознайомлюватися з каталогом готелів, виконувати пошук і переходити до сторінок авторизації та реєстрації. Клієнт після входу отримує доступ до власних бронювань, оплат, відгуків і профілю. Менеджер готелю працює з готелями та номерами, що закріплені за ним, а адміністратор має розширені засоби для керування користувачами, призначення менеджерів, імпорту даних і перегляду звітності. Такий розподіл інтерфейсів дозволяє зменшити складність роботи з системою та зробити її логічно зрозумілою для кожної категорії користувачів."
        ]
    },
    "5.2. Панель показників бізнес-процесу": {
        "paragraphs": [
            "Візуальні показники, що відображаються в системі, виконують не лише інформаційну, а й управлінську функцію. Вони дозволяють швидко оцінити стан основних процесів без необхідності переходу до детальних таблиць або журналів подій. Для клієнта такі показники спрощують контроль за власними бронюваннями, оплатами та історією операцій. Для менеджера і адміністратора вони формують узагальнену картину щодо активності користувачів, стану номерного фонду, фінансових операцій і поточних результатів роботи готелів. Завдяки цьому інтерфейс стає не лише засобом введення даних, а й інструментом оперативного аналізу."
        ]
    },
    "5.3. Засоби аналітичного представлення даних": {
        "paragraphs": [
            "Аналітичні можливості системи орієнтовані на формування зведеної інформації за визначений період часу та подання її у вигляді показників, зрозумілих для прийняття управлінських рішень. Особливістю реалізації є те, що звітна логіка винесена не лише в прикладний код, а й на рівень збережених процедур бази даних. Це дозволяє централізувати обчислення агрегованих показників і забезпечити однаковий підхід до формування звітів для адміністратора та менеджера готелю. У результаті система надає не окремі сирі записи, а вже підготовлену аналітичну інформацію про бронювання, оплату, рейтинг і результативність роботи готельних об’єктів."
        ],
        "tables": [
            (
                "Таблиця 5 – Звіти, реалізовані в системі.",
                ["Звіт", "SQL-процедура", "Основні показники", "Хто використовує"],
                [
                    ["Загальний звіт адміністратора", "sp_admin_booking_summary", "Кількість бронювань, стани, оплати, унікальні клієнти, середній рейтинг", "Адміністратор"],
                    ["Звіт менеджера за бронюваннями", "sp_owner_booking_summary", "Показники бронювань і оплат по менеджеру", "Менеджер готелю"],
                    ["Звіт ефективності готелів", "sp_owner_hotel_performance", "Результативність окремих готелів менеджера", "Менеджер готелю"],
                ],
                [2500, 2000, 3200, 1300],
            )
        ]
    },
    "5.4. Додаткові реалізовані функції": {
        "paragraphs": [
            "Окрім базових функцій управління готелями, номерами та бронюваннями, у системі реалізовано низку додаткових можливостей, які розширюють її практичну цінність і наближають до реального прикладного рішення. До таких функцій належать інтеграція з Google Login для спрощеної автентифікації користувачів, інтеграція з Google Maps для відображення розташування готелів, ведення журналу аудиту дій користувачів, підтримка внутрішнього балансу та історії фінансових операцій, а також імпорт даних з зовнішнього CSV-файлу. Саме ці функції демонструють, що система виходить за межі простого CRUD-застосунку і реалізує більш повний набір засобів для підтримки життєвого циклу інформаційної системи."
        ]
    },
    "6. Висновки": {
        "paragraphs": [
            "У результаті виконання курсової роботи було розроблено повноцінну інформаційну систему для автоматизації бронювання номерів у готелях, яка охоплює основні бізнес-процеси предметної області та спирається на реляційну базу даних, багатошарову програмну архітектуру і рольову модель доступу. У межах роботи спроєктовано структуру бази даних, реалізовано SQL-об’єкти підтримки бізнес-логіки, побудовано користувацький інтерфейс для різних категорій користувачів, а також впроваджено додаткові інтеграційні функції, пов’язані з сервісами Google та імпортом зовнішніх даних. Отримана система дозволяє виконувати пошук готелів і номерів, оформляти бронювання, проводити оплату, формувати відгуки, вести аудит подій і отримувати аналітичні звіти.",
            "Перспективою подальшого розвитку розробленого рішення може бути розширення функціональності в частині продуктивності пошуку, уніфікації механізмів пагінації, глибшої візуалізації аналітичних даних, а також інтеграції з реальними зовнішніми сервісами оплати та поштового підтвердження. Таким чином, виконана робота не лише задовольняє навчальні вимоги дисципліни, а й формує основу для подальшого розширення системи до рівня більш завершеного прикладного веб-рішення.",
        ]
    },
}


def insert_content_after(body: ET.Element, anchor: ET.Element, nodes: list[ET.Element]):
    children = list(body)
    idx = children.index(anchor)
    insert_at = idx + 1
    for node in nodes:
        body.insert(insert_at, node)
        insert_at += 1


def find_heading_occurrence(body: ET.Element, heading_text: str, occurrence: int = 2) -> ET.Element | None:
    count = 0
    for child in list(body):
        if child.tag == qn("w", "p") and paragraph_text(child) == heading_text:
            count += 1
            if count == occurrence:
                return child
    return None


def improve_docx():
    if not SOURCE_DOCX.exists():
        raise FileNotFoundError(SOURCE_DOCX)

    with ZipFile(SOURCE_DOCX, "r") as zin:
        files = {name: zin.read(name) for name in zin.namelist()}

    document = ET.fromstring(files["word/document.xml"])
    body = document.find("w:body", NS)
    if body is None:
        raise RuntimeError("word/document.xml has no body")

    rels_path = "word/_rels/document.xml.rels"
    rels_root = ET.fromstring(files[rels_path])
    content_types_root = ET.fromstring(files["[Content_Types].xml"])

    image_rel_entries: list[tuple[str, Path]] = []
    next_docpr_id = 100

    for heading_text, spec in INSERTIONS.items():
        anchor = find_heading_occurrence(body, heading_text, occurrence=2)
        if anchor is None:
            continue
        nodes: list[ET.Element] = []
        for text in spec.get("paragraphs", []):
            nodes.append(make_paragraph(text))
        for caption, headers, rows, widths in spec.get("tables", []):
            nodes.append(make_caption(caption))
            nodes.append(make_table(headers, rows, widths))
            nodes.append(make_paragraph(""))
        for caption, image_path in spec.get("images", []):
            rid = next_rel_id(rels_root)
            rel = ET.SubElement(rels_root, "{http://schemas.openxmlformats.org/package/2006/relationships}Relationship")
            rel.set("Id", rid)
            rel.set("Type", "http://schemas.openxmlformats.org/officeDocument/2006/relationships/image")
            rel.set("Target", f"media/{image_path.name}")
            image_rel_entries.append((rid, image_path))
            nodes.append(make_caption(caption))
            nodes.append(make_image_paragraph(rid, image_path, next_docpr_id))
            nodes.append(make_paragraph(""))
            next_docpr_id += 1
        insert_content_after(body, anchor, nodes)

    # Ensure png content type exists
    has_png = any(
        child.tag.endswith("Default") and child.get("Extension") == "png"
        for child in content_types_root
    )
    if not has_png:
        default = ET.SubElement(content_types_root, "{http://schemas.openxmlformats.org/package/2006/content-types}Default")
        default.set("Extension", "png")
        default.set("ContentType", "image/png")

    files["word/document.xml"] = ET.tostring(document, encoding="utf-8", xml_declaration=True)
    files[rels_path] = ET.tostring(rels_root, encoding="utf-8", xml_declaration=True)
    files["[Content_Types].xml"] = ET.tostring(content_types_root, encoding="utf-8", xml_declaration=True)

    with ZipFile(TARGET_DOCX, "w", ZIP_DEFLATED) as zout:
        for name, content in files.items():
            zout.writestr(name, content)
        for _, path in image_rel_entries:
            zout.write(path, f"word/media/{path.name}")

    print(TARGET_DOCX)


if __name__ == "__main__":
    improve_docx()
