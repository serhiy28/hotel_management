import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");
process.chdir(repoRoot);
const outputDir = path.join(repoRoot, "doc_build", "presentation_output");
const previewDir = path.join(outputDir, "previews");
const pptxPath = path.join(repoRoot, "HOTEL_MANAGEMENT_PRESENTATION.pptx");

const artifactToolModule =
  "file:///C:/Users/Serhiy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";

const {
  Presentation,
  PresentationFile,
  FileBlob,
  row,
  column,
  grid,
  panel,
  text,
  image,
  rule,
  fill,
  hug,
  fixed,
  wrap,
  fr,
  auto,
} = await import(artifactToolModule);

const W = 1920;
const H = 1080;
const TOTAL_SLIDES = 20;

const COLORS = {
  bg: "#FBF5EA",
  canvas: "#FFFDF9",
  card: "#FFFFFF",
  cardAlt: "#F5FAF7",
  cardWarm: "#FFF4EA",
  ink: "#1F2B26",
  heading: "#1F2B26",
  body: "#5D6C68",
  accent: "#D96F35",
  accentDark: "#B65520",
  green: "#1F6B57",
  greenSoft: "#E8F2EC",
  muted: "#8A9A95",
};

const FRAME = { left: 0, top: 0, width: W, height: H };
const BASE_UNIT = 8;

const assetPath = (...segments) => path.join("doc_build", "assets", ...segments).replace(/\\/g, "/");

async function loadAsset(...segments) {
  const relPath = assetPath(...segments);
  const absPath = path.join(repoRoot, relPath);
  const ext = path.extname(absPath).toLowerCase();
  const mime =
    ext === ".png"
      ? "image/png"
      : ext === ".jpg" || ext === ".jpeg"
        ? "image/jpeg"
        : "application/octet-stream";
  const bytes = await fs.readFile(absPath);
  const source = new FileBlob(new Uint8Array(bytes), mime);
  return {
    path: relPath,
    source,
    contentType: mime,
  };
}

const assets = {
  architecture: await loadAsset("architecture_diagram.png"),
  er: await loadAsset("er_diagram.png"),
  useCase: await loadAsset("use_case_diagram.png"),
  bookingFlow: await loadAsset("booking_activity_diagram.png"),
  indexHero: await loadAsset("derived", "screenshot_index_crop.png"),
  hotelPage: await loadAsset("derived", "screenshot_hotel_crop.png"),
  hotelRoomCatalog: await loadAsset("derived", "screenshot_room_catalog_crop.png"),
  loginPage: await loadAsset("derived", "screenshot_login_crop.png"),
  mapMarkers: await loadAsset("derived", "screenshot_map_markers_tight.png"),
};

const presentation = Presentation.create({
  slideSize: { width: W, height: H },
});

let slideNo = 0;

await fs.mkdir(outputDir, { recursive: true });
await fs.mkdir(previewDir, { recursive: true });

function bodyText(value, extra = {}) {
  return text(value, {
    width: fill,
    height: hug,
    style: {
      fontSize: 24,
      color: COLORS.body,
      ...extra,
    },
  });
}

function titleText(value, size = 52) {
  return text(value, {
    width: fill,
    height: hug,
    style: {
      fontSize: size,
      bold: true,
      color: COLORS.heading,
    },
  });
}

function eyebrowText(value) {
  return text(value.toUpperCase(), {
    width: fill,
    height: hug,
    style: {
      fontSize: 16,
      bold: true,
      color: COLORS.green,
      letterSpacing: 2,
    },
  });
}

function bulletList(items, { fontSize = 24, gap = 12 } = {}) {
  return column(
    { width: fill, height: hug, gap },
    items.map((item, index) =>
      row({ width: fill, height: hug, gap: 12, align: "start" }, [
        text("•", {
          width: fixed(22),
          height: hug,
          style: {
            fontSize,
            bold: true,
            color: index % 2 === 0 ? COLORS.accent : COLORS.green,
          },
        }),
        text(item, {
          width: fill,
          height: hug,
          style: {
            fontSize,
            color: COLORS.body,
          },
        }),
      ]),
    ),
  );
}

function pill(value, fillColor = COLORS.greenSoft, textColor = COLORS.green) {
  return panel(
    {
      width: hug,
      height: hug,
      fill: fillColor,
      borderRadius: "rounded-full",
      padding: { x: 16, y: 10 },
    },
    text(value, {
      width: hug,
      height: hug,
      style: {
        fontSize: 18,
        bold: true,
        color: textColor,
      },
    }),
  );
}

function infoCard(title, lines, { fillColor = COLORS.card, accent = COLORS.accent } = {}) {
  return panel(
    {
      width: fill,
      height: fill,
      fill: fillColor,
      padding: 26,
    },
    column({ width: fill, height: fill, gap: 12 }, [
      text(title, {
        width: fill,
        height: hug,
        style: {
          fontSize: 26,
          bold: true,
          color: COLORS.heading,
        },
      }),
      rule({ width: fixed(120), stroke: accent, weight: 4 }),
      ...(Array.isArray(lines)
        ? lines.map((line) =>
            text(line, {
              width: fill,
              height: hug,
              style: {
                fontSize: 21,
                color: COLORS.body,
              },
            }),
          )
        : [
            text(lines, {
              width: fill,
              height: hug,
              style: {
                fontSize: 21,
                color: COLORS.body,
              },
            }),
          ]),
    ]),
  );
}

function metricCard(value, label, note, fillColor = COLORS.cardWarm) {
  return panel(
    {
      width: fill,
      height: fill,
      fill: fillColor,
      padding: 24,
    },
    column({ width: fill, height: fill, gap: 10 }, [
      text(value, {
        width: fill,
        height: hug,
        style: {
          fontSize: 42,
          bold: true,
          color: COLORS.accentDark,
        },
      }),
      text(label, {
        width: fill,
        height: hug,
        style: {
          fontSize: 22,
          bold: true,
          color: COLORS.heading,
        },
      }),
      text(note, {
        width: fill,
        height: hug,
        style: {
          fontSize: 18,
          color: COLORS.body,
        },
      }),
    ]),
  );
}

function imagePanel(imageAsset, { caption = null, fit = "contain", fillColor = COLORS.card, padding = 18 } = {}) {
  return panel(
    {
      width: fill,
      height: fill,
      fill: fillColor,
      padding,
    },
    column({ width: fill, height: fill, gap: caption ? 12 : 0 }, [
      image({
        source: imageAsset.source,
        contentType: imageAsset.contentType,
        width: fill,
        height: fill,
        fit,
        alt: caption ?? path.basename(imageAsset.path),
      }),
      ...(caption
        ? [
            text(caption, {
              width: fill,
              height: hug,
              style: {
                fontSize: 16,
                color: COLORS.muted,
              },
            }),
          ]
        : []),
    ]),
  );
}

function footer(slideNumber) {
  return grid(
    {
      width: fill,
      height: hug,
      columns: [fr(1), auto],
      columnGap: 20,
    },
    [
      text("Інформаційна система бронювання номерів у готелях", {
        width: fill,
        height: hug,
        style: {
          fontSize: 15,
          color: COLORS.muted,
        },
      }),
      text(`${slideNumber} / ${TOTAL_SLIDES}`, {
        width: hug,
        height: hug,
        style: {
          fontSize: 15,
          color: COLORS.muted,
          bold: true,
        },
      }),
    ],
  );
}

function titleBlock(eyebrow, title, subtitle = null) {
  return column({ width: fill, height: hug, gap: 12 }, [
    eyebrowText(eyebrow),
    titleText(title),
    ...(subtitle
      ? [
          text(subtitle, {
            width: wrap(1500),
            height: hug,
            style: {
              fontSize: 23,
              color: COLORS.body,
            },
          }),
        ]
      : []),
    rule({ width: fixed(180), stroke: COLORS.accent, weight: 4 }),
  ]);
}

function addStandardSlide({ eyebrow, title, subtitle, body }) {
  slideNo += 1;
  const slide = presentation.slides.add();
  slide.compose(
    panel(
      {
        width: fill,
        height: fill,
        fill: COLORS.bg,
        padding: { x: 76, y: 58 },
      },
      grid(
        {
          width: fill,
          height: fill,
          columns: [fr(1)],
          rows: [auto, fr(1), auto],
          rowGap: 24,
        },
        [titleBlock(eyebrow, title, subtitle), body, footer(slideNo)],
      ),
    ),
    { frame: FRAME, baseUnit: BASE_UNIT },
  );
  return slide;
}

function addCoverSlide() {
  slideNo += 1;
  const slide = presentation.slides.add();
  slide.compose(
    panel(
      {
        width: fill,
        height: fill,
        fill: COLORS.bg,
        padding: { x: 76, y: 58 },
      },
      grid(
        {
          width: fill,
          height: fill,
          columns: [fr(0.95), fr(1.05)],
          rows: [fr(1), auto],
          columnGap: 34,
          rowGap: 24,
        },
        [
          column({ width: fill, height: fill, gap: 24 }, [
            eyebrowText("Курсова робота"),
            text("Інформаційна система бронювання номерів у готелях", {
              width: fill,
              height: hug,
              style: {
                fontSize: 68,
                bold: true,
                color: COLORS.heading,
              },
            }),
            text(
              "Презентація до програмного продукту та пояснювальної записки. У фокусі: архітектура, модель даних, бізнес-логіка, інтерфейси та інтеграції.",
              {
                width: wrap(760),
                height: hug,
                style: {
                  fontSize: 28,
                  color: COLORS.body,
                },
              },
            ),
            row({ width: fill, height: hug, gap: 14 }, [
              pill("Spring Boot + MySQL"),
              pill("Google Login / Maps", COLORS.cardWarm, COLORS.accentDark),
              pill("REST + role-based access"),
            ]),
            grid(
              {
                width: fill,
                height: hug,
                columns: [fr(1), fr(1)],
                rows: [auto, auto],
                columnGap: 18,
                rowGap: 18,
              },
              [
                metricCard("10", "таблиць БД", "довідкові, операційні, фінансові та службові дані", COLORS.card),
                metricCard("3", "ролі користувачів", "клієнт, менеджер готелю, адміністратор", COLORS.greenSoft),
                metricCard("1150+", "ініціалізаційних записів", "великий набір стартових даних для методичних вимог", COLORS.cardWarm),
                metricCard("1000", "кімнат із CSV", "файловий імпорт із валідацією та захистом від дублікатів", COLORS.card),
              ],
            ),
          ]),
          imagePanel(assets.indexHero, {
            fit: "contain",
            caption: "Головна сторінка системи: пошук готелів, доступ до ролей, навігація між сценаріями.",
          }),
          footer(slideNo),
        ],
      ),
    ),
    { frame: FRAME, baseUnit: BASE_UNIT },
  );
}

addCoverSlide();

addStandardSlide({
  eyebrow: "Актуальність",
  title: "Чому тема є практично важливою",
  subtitle:
    "Сучасний готельний бізнес потребує не лише онлайн-каталогу, а повної системи управління пошуком, бронюванням, оплатою та звітністю.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(1.15), fr(0.85)],
      rows: [fr(1)],
      columnGap: 28,
    },
    [
      panel(
        { width: fill, height: fill, fill: COLORS.card, padding: 30 },
        column({ width: fill, height: fill, gap: 18 }, [
          text("Ключові виклики предметної області", {
            width: fill,
            height: hug,
            style: { fontSize: 28, bold: true, color: COLORS.heading },
          }),
          bulletList([
            "інформація про готелі, номери, клієнтів і бронювання часто зберігається розрізнено;",
            "без централізованої БД складно контролювати актуальність вільних номерів на конкретні дати;",
            "окремої уваги потребують права доступу для клієнта, менеджера готелю та адміністратора;",
            "управлінські рішення потребують звітів за бронюваннями, оплатами, рейтингом і завантаженням номерного фонду;",
          ]),
          panel(
            {
              width: fill,
              height: hug,
              fill: COLORS.greenSoft,
              padding: 22,
            },
            text(
              "Розроблена система об’єднує основні процеси в одному робочому середовищі та усуває розрив між каталогом, операційною роботою й аналітикою.",
              {
                width: fill,
                height: hug,
                style: { fontSize: 22, color: COLORS.heading, bold: true },
              },
            ),
          ),
        ]),
      ),
      column({ width: fill, height: fill, gap: 18 }, [
        infoCard("Фрагментовані дані", [
          "Окремі списки готелів, номерів і бронювань ускладнюють підтримку актуального стану системи.",
        ]),
        infoCard("Ризик помилок у бронюванні", [
          "Без контролю інтервалів дат легко допустити конфлікти за номером або помилки в розрахунках.",
        ], { fillColor: COLORS.cardWarm }),
        infoCard("Недостатня аналітика", [
          "Потрібні підсумки за періодами, оплатами, рейтингами та ефективністю готелів.",
        ], { fillColor: COLORS.cardAlt }),
      ]),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Мета і завдання",
  title: "Мета курсової роботи",
  subtitle:
    "Створити інформаційну систему, що автоматизує пошук готелів і номерів, бронювання, оплату, відгуки, рольове керування й звітність.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(0.9), fr(1.1)],
      rows: [fr(1)],
      columnGap: 28,
    },
    [
      panel(
        { width: fill, height: fill, fill: COLORS.card, padding: 30 },
        column({ width: fill, height: fill, gap: 18 }, [
          text("Фокус реалізації", {
            width: fill,
            height: hug,
            style: { fontSize: 28, bold: true, color: COLORS.heading },
          }),
          bodyText(
            "Система розглядається як єдине середовище, у якому пов’язані довідкові дані про готелі та номери, транзакційні записи про бронювання й оплату, історія фінансових операцій, аудит дій користувачів та управлінська аналітика.",
            { fontSize: 23 },
          ),
          bodyText(
            "Окрема увага приділена захисту цілісності даних на рівні бази, інтеграції з сервісами Google та завантаженню великих масивів стартових даних і кімнат з файлу.",
            { fontSize: 23 },
          ),
        ]),
      ),
      grid(
        {
          width: fill,
          height: fill,
          columns: [fr(1), fr(1)],
          rows: [fr(1), fr(1)],
          columnGap: 18,
          rowGap: 18,
        },
        [
          infoCard("1. Спроєктувати БД", [
            "виділити сутності, зв’язки та ключі;",
            "реалізувати довідкові, транзакційні й службові таблиці;",
          ], { fillColor: COLORS.cardAlt }),
          infoCard("2. Реалізувати веб-застосунок", [
            "створити ролі користувачів;",
            "забезпечити керування готелями, номерами й бронюваннями;",
          ], { fillColor: COLORS.card }),
          infoCard("3. Додати бізнес-логіку", [
            "контроль доступності номерів за датами;",
            "оплати, баланс, відгуки, аудит і безпеку доступу;",
          ], { fillColor: COLORS.cardWarm }),
          infoCard("4. Забезпечити імпорт і аналітику", [
            "ініціалізація великими наборами даних;",
            "звіти через SQL-процедури та інтеграції з Google;",
          ], { fillColor: COLORS.card }),
        ],
      ),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Предметна область",
  title: "Ролі користувачів і варіанти використання",
  subtitle:
    "Система розділяє функції між трьома ролями, щоб кожен учасник бізнес-процесу працював лише зі своїм набором дій.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(0.85), fr(1.15)],
      rows: [fr(1)],
      columnGap: 28,
    },
    [
      column({ width: fill, height: fill, gap: 18 }, [
        infoCard("Клієнт", [
          "шукає готелі та номери;",
          "створює бронювання, оплачує його та переглядає історію операцій;",
          "після проживання може залишити відгук;",
        ]),
        infoCard("Менеджер готелю", [
          "працює лише з призначеними йому готелями;",
          "керує номерами, підтверджує та скасовує бронювання;",
          "переглядає звіти по своїх об’єктах;",
        ], { fillColor: COLORS.cardAlt }),
        infoCard("Адміністратор", [
          "керує користувачами й ролями;",
          "створює готелі, призначає та перепризначає менеджерів;",
          "запускає імпорт даних і формує загальну аналітику;",
        ], { fillColor: COLORS.cardWarm }),
      ]),
      imagePanel(assets.useCase, {
        fit: "contain",
        caption: "Use-case діаграма показує ключові сценарії клієнта, менеджера готелю та адміністратора.",
      }),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Функціональність",
  title: "Основні можливості системи",
  subtitle:
    "Програмний продукт охоплює повний цикл роботи: від пошуку готелю до звітності та адміністративного супроводу системи.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(1), fr(1), fr(1)],
      rows: [fr(1), fr(1)],
      columnGap: 18,
      rowGap: 18,
    },
    [
      infoCard("Пошук готелів", [
        "фільтри за країною, містом, рейтингом і назвою;",
        "окремий сценарій вибору готелю на карті;",
      ]),
      infoCard("Каталог номерів", [
        "фільтрація за типом номера, місткістю, ціною та датами проживання;",
        "окрема сторінка готелю з карткою номерів;",
      ], { fillColor: COLORS.cardAlt }),
      infoCard("Бронювання", [
        "контроль перетину дат через таблицю bookings;",
        "статуси PENDING / CONFIRMED / CANCELLED;",
      ], { fillColor: COLORS.cardWarm }),
      infoCard("Оплата і баланс", [
        "внутрішній баланс користувача;",
        "історія платежів і окремо історія wallet-операцій;",
      ], { fillColor: COLORS.card }),
      infoCard("Зворотний зв’язок", [
        "відгук після завершення проживання;",
        "оцінка готелю та текстовий коментар;",
      ], { fillColor: COLORS.cardAlt }),
      infoCard("Аналітика й сервісні функції", [
        "SQL-звіти для адміністратора й менеджера;",
        "Google Login, Google Maps, імпорт кімнат із CSV, аудит дій;",
      ], { fillColor: COLORS.card }),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Технології",
  title: "Технологічний стек проєкту",
  subtitle:
    "Архітектура побудована навколо Spring Boot, реляційної БД MySQL та легкого веб-інтерфейсу на статичних ресурсах.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(1), fr(1)],
      rows: [fr(1), fr(1)],
      columnGap: 18,
      rowGap: 18,
    },
    [
      infoCard("Backend", [
        "Java 19",
        "Spring Boot, Spring Web, Spring Security",
        "JPA / Hibernate для моделі даних",
      ], { fillColor: COLORS.card }),
      infoCard("Data layer", [
        "MySQL 8",
        "DAO-реалізації з native SQL і JPA",
        "stored procedures, triggers, indexes",
      ], { fillColor: COLORS.cardAlt }),
      infoCard("Frontend", [
        "HTML, CSS, JavaScript",
        "окремі сторінки index, hotel, booking, login, audit",
        "адаптовані карткові сценарії та інтеграція карти",
      ], { fillColor: COLORS.cardWarm }),
      infoCard("Інтеграції", [
        "Google OAuth2 Login",
        "Google Maps JavaScript / Geocoding / Embed",
        "імпорт 1000 номерів із CSV-файлу",
      ], { fillColor: COLORS.card }),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Архітектура",
  title: "Багатошарова побудова програмного рішення",
  subtitle:
    "Інтерфейс звертається до REST-контролерів, ті делегують бізнес-операції сервісам, а сервіси працюють з DAO-рівнем та MySQL.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(1)],
      rows: [fr(1), auto],
      rowGap: 18,
    },
    [
      imagePanel(assets.architecture, {
        fit: "contain",
        caption: "Архітектура відображає маршрут запиту від сторінки користувача до БД і зовнішніх інтеграцій.",
      }),
      grid(
        {
          width: fill,
          height: hug,
          columns: [fr(1), fr(1), fr(1)],
          columnGap: 18,
        },
        [
          infoCard("UI та сценарії", [
            "окремі сторінки для пошуку, готелю, бронювання, входу та журналу аудиту;",
          ], { fillColor: COLORS.cardAlt }),
          infoCard("Бізнес-логіка", [
            "сервіси перевіряють ролі, конфлікти дат, достатність балансу та правила домену;",
          ], { fillColor: COLORS.card }),
          infoCard("Стійкість рішення", [
            "розділення на шари спрощує підтримку, тестування та подальше розширення функціоналу;",
          ], { fillColor: COLORS.cardWarm }),
        ],
      ),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Модель даних",
  title: "Структура бази даних",
  subtitle:
    "У системі використовується 10 таблиць, які поділяються на довідкові, операційні, фінансові та службові.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(0.95), fr(1.05)],
      rows: [fr(1)],
      columnGap: 24,
    },
    [
      panel(
        { width: fill, height: fill, fill: COLORS.card, padding: 30 },
        column({ width: fill, height: fill, gap: 16 }, [
          text("Групи таблиць", {
            width: fill,
            height: hug,
            style: { fontSize: 28, bold: true, color: COLORS.heading },
          }),
          bulletList([
            "довідкові: countries, cities, hotels, rooms, users;",
            "операційні: bookings, reviews;",
            "фінансові: payments, wallet_transactions;",
            "службові: audit_logs;",
          ]),
          bodyText(
            "Таке розділення зменшує дублювання даних, спрощує контроль зв’язків і дозволяє окремо масштабувати транзакційну та довідкову інформацію.",
            { fontSize: 22 },
          ),
        ]),
      ),
      grid(
        {
          width: fill,
          height: fill,
          columns: [fr(1), fr(1)],
          rows: [fr(1), fr(1)],
          columnGap: 18,
          rowGap: 18,
        },
        [
          metricCard("10", "таблиць", "реалізують предметну область і підтримуючі процеси", COLORS.card),
          metricCard("4", "категорії даних", "довідкові, операційні, фінансові, службові", COLORS.greenSoft),
          metricCard("3", "stored procedures", "узагальнені звіти за бронюваннями й ефективністю", COLORS.cardWarm),
          metricCard("2", "SQL triggers", "валидація коректності інтервалів дат у бронюванні", COLORS.card),
        ],
      ),
    ],
  ),
});

addStandardSlide({
  eyebrow: "ER-модель",
  title: "ER-схема інформаційної системи",
  subtitle:
    "ER-схема відображає ключові сутності, зовнішні ключі та зв’язки, на яких базуються бізнес-процеси бронювання.",
  body: imagePanel(assets.er, {
    fit: "contain",
    caption:
      "Основні зв’язки: country -> city -> hotel -> room -> booking, а також payment, review, wallet_transaction і audit_log.",
  }),
});

addStandardSlide({
  eyebrow: "SQL-логіка",
  title: "Індекси, тригери та процедури",
  subtitle:
    "Частина логіки винесена на рівень MySQL, щоб забезпечити продуктивність, цілісність даних і централізоване формування звітності.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(1), fr(1), fr(1)],
      rows: [fr(1)],
      columnGap: 18,
    },
    [
      infoCard("Індекси", [
        "прискорюють фільтрацію готелів за містом і країною;",
        "підтримують перевірки бронювань за room_id та діапазонами дат;",
        "допомагають історії оплат, аудитів і відгуків;",
      ]),
      infoCard("Тригери", [
        "забороняють некоректні інтервали: check_in >= check_out;",
        "працюють як додатковий рівень захисту незалежно від UI та backend;",
      ], { fillColor: COLORS.cardAlt }),
      infoCard("Збережені процедури", [
        "sp_admin_booking_summary",
        "sp_owner_booking_summary",
        "sp_owner_hotel_performance",
        "застосовуються через CALL для побудови звітів;",
      ], { fillColor: COLORS.cardWarm }),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Безпека доступу",
  title: "Автентифікація та авторизація",
  subtitle:
    "Система підтримує локальний вхід за username/password, окремий вхід через Google та рольове розмежування доступу.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(1.05), fr(0.95)],
      rows: [fr(1)],
      columnGap: 24,
    },
    [
      imagePanel(assets.loginPage, {
        fit: "contain",
        caption: "Сторінка входу поєднує локальний сценарій, Google Login і локальну реєстрацію.",
      }),
      column({ width: fill, height: fill, gap: 18 }, [
        infoCard("Локальна модель", [
          "реєстрація через username, пароль і профільні дані;",
          "email для локального акаунта необов’язковий на старті;",
        ]),
        infoCard("Google Login", [
          "успішний OAuth2-вхід автоматично створює або прив’язує акаунт;",
          "для Google-користувача можна згодом встановити локальний пароль;",
        ], { fillColor: COLORS.cardAlt }),
        infoCard("Ролі та обмеження", [
          "CLIENT працює зі своїми бронюваннями;",
          "HOTEL_OWNER бачить лише закріплені готелі;",
          "ADMIN має повний доступ до адміністрування та звітів;",
        ], { fillColor: COLORS.cardWarm }),
      ]),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Каталог готелів",
  title: "Пошук готелів і фільтрація каталогу",
  subtitle:
    "Пошук починається з фільтрів по країні, місту, рейтингу та назві готелю, а результат подається у вигляді карток.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(0.82), fr(1.18)],
      rows: [fr(1)],
      columnGap: 24,
    },
    [
      panel(
        { width: fill, height: fill, fill: COLORS.card, padding: 28 },
        column({ width: fill, height: fill, gap: 16 }, [
          text("Що відбувається в каталозі", {
            width: fill,
            height: hug,
            style: { fontSize: 28, bold: true, color: COLORS.heading },
          }),
          bulletList([
            "користувач відбирає готелі за базовими географічними й довідковими критеріями;",
            "кожна картка показує назву, адресу, місто, рейтинг, кількість номерів і мінімальну ціну;",
            "з картки можна перейти на окрему сторінку готелю з деталями та списком номерів;",
          ]),
          panel(
            {
              width: fill,
              height: hug,
              fill: COLORS.cardWarm,
              padding: 20,
            },
            text(
              "Каталог і карта працюють лише з готелями, які є в базі даних системи, а не з зовнішніми оферами Google.",
              {
                width: fill,
                height: hug,
                style: { fontSize: 21, color: COLORS.heading, bold: true },
              },
            ),
          ),
        ]),
      ),
      imagePanel(assets.indexHero, {
        fit: "contain",
        caption: "Головна сторінка поєднує каталог, навігацію за ролями та доступ до мапного сценарію.",
      }),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Google Maps",
  title: "Пошук готелю на карті",
  subtitle:
    "Карта показує лише готелі з локальної БД, а натискання на маркер відкриває сторінку відповідного готелю з його номерами.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(0.9), fr(1.1)],
      rows: [fr(1)],
      columnGap: 24,
    },
    [
      column({ width: fill, height: fill, gap: 18 }, [
        infoCard("Логіка відображення", [
          "червоні маркери будуються тільки для записів із таблиці hotels;",
          "геокодування адрес дозволяє прив’язати навіть згенеровані записи до координат;",
        ]),
        infoCard("Клік по маркеру", [
          "відкриває /hotel.html?hotelId=...,",
          "тобто відразу переводить користувача до номерів конкретного готелю;",
        ], { fillColor: COLORS.cardAlt }),
        infoCard("Чому це важливо", [
          "карта використовується як просторовий інструмент навігації;",
          "ціни й доступність залишаються даними саме нашої системи, а не зовнішніх сервісів;",
        ], { fillColor: COLORS.cardWarm }),
      ]),
      imagePanel(assets.mapMarkers, {
        fit: "contain",
        caption: "Приклад мапного полотна з локальними маркерами готелів із бази даних.",
      }),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Сторінка готелю",
  title: "Вибір номера для конкретного готелю",
  subtitle:
    "Після переходу на сторінку готелю користувач бачить повну інформацію про об’єкт, фільтри номерів і доступність на обрані дати.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(0.84), fr(1.16)],
      rows: [fr(1)],
      columnGap: 24,
    },
    [
      panel(
        { width: fill, height: fill, fill: COLORS.card, padding: 28 },
        column({ width: fill, height: fill, gap: 16 }, [
          text("Функції сторінки готелю", {
            width: fill,
            height: hug,
            style: { fontSize: 28, bold: true, color: COLORS.heading },
          }),
          bulletList([
            "повна картка готелю: адреса, місто, рейтинг, менеджер, міні-карта;",
            "окремий пошук номерів за типом, місткістю, ціною та датами проживання;",
            "картки номерів із показом доступності, вартості за ніч і дії бронювання;",
          ]),
          panel(
            {
              width: fill,
              height: hug,
              fill: COLORS.greenSoft,
              padding: 20,
            },
            text(
              "Логіка доступності ґрунтується не на статичних датах у таблиці rooms, а на перевірці перетинів у таблиці bookings.",
              {
                width: fill,
                height: hug,
                style: { fontSize: 21, color: COLORS.heading, bold: true },
              },
            ),
          ),
        ]),
      ),
      imagePanel(assets.hotelPage, {
        fit: "contain",
        caption: "На сторінці готелю доступні і загальні відомості, і номерний каталог з фільтрацією.",
      }),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Бізнес-процес",
  title: "Процес бронювання номера",
  subtitle:
    "Бронювання реалізовано як послідовність пов’язаних кроків: пошук готелю, вибір номера, перевірка доступності, оплата та завершення проживання.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(0.78), fr(1.22)],
      rows: [fr(1)],
      columnGap: 24,
    },
    [
      column({ width: fill, height: fill, gap: 18 }, [
        infoCard("Пошук і вибір", [
          "користувач обирає готель, а вже всередині нього підбирає потрібний номер;",
        ]),
        infoCard("Перевірка доступності", [
          "номер вільний, якщо жодне існуюче бронювання не перетинає вибраний інтервал дат;",
        ], { fillColor: COLORS.cardAlt }),
        infoCard("Створення й супровід бронювання", [
          "після створення бронювання оплачується, підтверджується менеджером і може завершитися відгуком;",
        ], { fillColor: COLORS.cardWarm }),
      ]),
      imagePanel(assets.bookingFlow, {
        fit: "contain",
        caption: "Activity-діаграма показує наскрізний сценарій від пошуку до відгуку після проживання.",
      }),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Фінансовий контур",
  title: "Оплати, внутрішній баланс і відгуки",
  subtitle:
    "Окрім таблиці payments, система веде окрему історію руху коштів користувача через wallet_transactions.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(1), fr(1), fr(1)],
      rows: [fr(1)],
      columnGap: 18,
    },
    [
      infoCard("Оплата бронювання", [
        "для бронювання зберігаються сума, метод, дата й статус платежу;",
        "backend реально списує кошти з внутрішнього балансу користувача;",
      ]),
      infoCard("Wallet history", [
        "окремо фіксуються TOP_UP, BOOKING_PAYMENT і BOOKING_REFUND;",
        "це дає повну історію фінансових операцій, а не лише оплат бронювань;",
      ], { fillColor: COLORS.cardAlt }),
      infoCard("Відгуки", [
        "після завершення проживання користувач може оцінити готель і залишити коментар;",
        "відгук пов’язується з booking і бере участь у звітах по рейтингу;",
      ], { fillColor: COLORS.cardWarm }),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Аналітика",
  title: "Звіти та аналітичне представлення даних",
  subtitle:
    "Звітність орієнтована на агреговані показники і будується через збережені процедури MySQL, які викликає backend.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(1), fr(1), fr(1)],
      rows: [fr(1)],
      columnGap: 18,
    },
    [
      infoCard("Адміністративний звіт", [
        "загальна кількість бронювань за період;",
        "фінансові підсумки й ключові зведення по системі;",
        "процедура: sp_admin_booking_summary;",
      ]),
      infoCard("Звіт менеджера", [
        "бронювання й завантаження лише по його готелях;",
        "підсумки за доходом і активністю;",
        "процедура: sp_owner_booking_summary;",
      ], { fillColor: COLORS.cardAlt }),
      infoCard("Оцінка ефективності готелю", [
        "порівняння завантаження, виручки та середнього рейтингу;",
        "процедура: sp_owner_hotel_performance;",
      ], { fillColor: COLORS.cardWarm }),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Ролі управління",
  title: "Можливості менеджера та адміністратора",
  subtitle:
    "Система відокремлює операційну роботу менеджера від повного системного контролю, який належить адміністратору.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(1), fr(1)],
      rows: [fr(1)],
      columnGap: 22,
    },
    [
      panel(
        { width: fill, height: fill, fill: COLORS.cardAlt, padding: 30 },
        column({ width: fill, height: fill, gap: 18 }, [
          text("Менеджер готелю", {
            width: fill,
            height: hug,
            style: { fontSize: 32, bold: true, color: COLORS.heading },
          }),
          bulletList([
            "бачить лише власні готелі, призначені адміністратором;",
            "додає та редагує номери саме для своїх готелів;",
            "підтверджує або скасовує бронювання в межах власного номерного фонду;",
            "отримує звіти лише по підпорядкованих об’єктах;",
          ]),
        ]),
      ),
      panel(
        { width: fill, height: fill, fill: COLORS.cardWarm, padding: 30 },
        column({ width: fill, height: fill, gap: 18 }, [
          text("Адміністратор", {
            width: fill,
            height: hug,
            style: { fontSize: 32, bold: true, color: COLORS.heading },
          }),
          bulletList([
            "створює готелі та призначає їм менеджерів;",
            "може перепризначати вже існуючий готель іншому менеджеру;",
            "працює з ролями, користувачами, аудитом і звітами всієї системи;",
            "запускає імпорт 1000 кімнат із CSV-файлу;",
          ]),
        ]),
      ),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Ініціалізація даних",
  title: "Великі стартові набори та імпорт 1000 кімнат із файлу",
  subtitle:
    "Методичні вимоги покрито двома сценаріями: великим набором seed-даних і окремим файлом CSV для завантаження номерів у таблицю rooms.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(0.95), fr(1.05)],
      rows: [fr(1)],
      columnGap: 24,
    },
    [
      grid(
        {
          width: fill,
          height: fill,
          columns: [fr(1), fr(1)],
          rows: [fr(1), fr(1)],
          columnGap: 18,
          rowGap: 18,
        },
        [
          metricCard("25", "країн", "довідкова ініціалізація для методичного набору", COLORS.card),
          metricCard("125", "міст", "просторовий каркас для каталогу готелів", COLORS.greenSoft),
          metricCard("125", "готелів", "розширений набір об’єктів для пошуку й карти", COLORS.cardWarm),
          metricCard("1000", "кімнат із CSV", "зчитування з файлу та запис у SQL-таблицю rooms", COLORS.card),
        ],
      ),
      column({ width: fill, height: fill, gap: 18 }, [
        infoCard("Сценарій імпорту", [
          "CSV-файл читається при старті або через окремий адміністративний endpoint;",
          "для кожного запису виконується пошук готелю, перевірка коректності та контроль дублікатів;",
        ]),
        infoCard("Результат", [
          "дані не перезаписують уже існуючі кімнати з тим самим hotel_id + room_number;",
          "імпорт можна повторно запускати без руйнування раніше створеного набору;",
        ], { fillColor: COLORS.cardAlt }),
        infoCard("Практична користь", [
          "цей механізм показує, що система працює не лише з ручним введенням, а й з масовим завантаженням зовнішніх даних;",
        ], { fillColor: COLORS.cardWarm }),
      ]),
    ],
  ),
});

addStandardSlide({
  eyebrow: "Підсумок",
  title: "Результати роботи та висновки",
  subtitle:
    "У межах курсового проєкту реалізовано не просто CRUD-застосунок, а цілісну систему зі своєю моделлю даних, бізнес-правилами, інтеграціями та аналітикою.",
  body: grid(
    {
      width: fill,
      height: fill,
      columns: [fr(1), fr(1)],
      rows: [fr(1)],
      columnGap: 24,
    },
    [
      panel(
        { width: fill, height: fill, fill: COLORS.card, padding: 30 },
        column({ width: fill, height: fill, gap: 18 }, [
          text("Що вдалося реалізувати", {
            width: fill,
            height: hug,
            style: { fontSize: 30, bold: true, color: COLORS.heading },
          }),
          bulletList([
            "повну реляційну модель предметної області на MySQL;",
            "пошук готелів і номерів, бронювання, оплати, wallet history та відгуки;",
            "рольовий доступ для клієнта, менеджера та адміністратора;",
            "Google Login, карти, файл-імпорт і звітність через stored procedures;",
          ]),
          panel(
            {
              width: fill,
              height: hug,
              fill: COLORS.greenSoft,
              padding: 20,
            },
            text("Практичний результат: система готова до демонстрації повного бізнес-сценарію від пошуку до звіту.", {
              width: fill,
              height: hug,
              style: { fontSize: 22, color: COLORS.heading, bold: true },
            }),
          ),
        ]),
      ),
      panel(
        { width: fill, height: fill, fill: COLORS.cardWarm, padding: 30 },
        column({ width: fill, height: fill, gap: 18 }, [
          text("Напрями подальшого розвитку", {
            width: fill,
            height: hug,
            style: { fontSize: 30, bold: true, color: COLORS.heading },
          }),
          bulletList([
            "поглиблення тестового покриття та уніфікація клієнтської логіки пагінації;",
            "розширення графічної аналітики та порівняльних дашбордів;",
            "інтеграція з реальними платіжними сервісами та email-підтвердженнями;",
            "подальша оптимізація мапних сценаріїв і продуктивності каталогу;",
          ]),
          text("Дякую за увагу!", {
            width: fill,
            height: hug,
            style: { fontSize: 40, bold: true, color: COLORS.accentDark },
          }),
        ]),
      ),
    ],
  ),
});

const pptx = await PresentationFile.exportPptx(presentation);
await pptx.save(pptxPath);

for (let i = 0; i < presentation.slides.count; i += 1) {
  const slide = presentation.slides.items[i];
  const blob = await slide.export({ format: "png" });
  const arrayBuffer = await blob.arrayBuffer();
  const filePath = path.join(previewDir, `slide-${String(i + 1).padStart(2, "0")}.png`);
  await fs.writeFile(filePath, Buffer.from(arrayBuffer));
}

console.log(`Saved PPTX: ${pptxPath}`);
console.log(`Saved previews: ${previewDir}`);
