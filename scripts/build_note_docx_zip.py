from __future__ import annotations

from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from xml.sax.saxutils import escape
from PIL import Image
import re


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "doc_build" / "assets"
DOCX_PATH = ROOT / "POIASNUVALNA_ZAPYSKA.docx"
MARKDOWN_PATH = ROOT / "POIASNUVALNA_ZAPYSKA.md"

EMU_PER_PX = 9525
MAX_IMAGE_WIDTH_PX = 880
MAX_HALF_IMAGE_WIDTH_PX = 420


def paragraph(
    text: str = "",
    style: str | None = None,
    align: str | None = None,
    bold: bool = False,
    italic: bool = False,
    page_break_before: bool = False,
) -> str:
    ppr = []
    if style:
        ppr.append(f'<w:pStyle w:val="{style}"/>')
    if align:
        ppr.append(f'<w:jc w:val="{align}"/>')
    if page_break_before:
        ppr.append("<w:pageBreakBefore/>")
    ppr_xml = f"<w:pPr>{''.join(ppr)}</w:pPr>" if ppr else ""

    rpr = []
    if bold:
        rpr.append("<w:b/>")
    if italic:
        rpr.append("<w:i/>")
    rpr_xml = f"<w:rPr>{''.join(rpr)}</w:rPr>" if rpr else ""

    if not text:
        return f"<w:p>{ppr_xml}</w:p>"

    safe = escape(text)
    return f'<w:p>{ppr_xml}<w:r>{rpr_xml}<w:t xml:space="preserve">{safe}</w:t></w:r></w:p>'


def page_break() -> str:
    return "<w:p><w:r><w:br w:type=\"page\"/></w:r></w:p>"


def image_paragraph(rel_id: str, image_path: Path, docpr_id: int, width_px: int = MAX_IMAGE_WIDTH_PX) -> str:
    with Image.open(image_path) as img:
        img_w, img_h = img.size
    scale = min(1.0, width_px / img_w)
    cx = int(img_w * scale * EMU_PER_PX)
    cy = int(img_h * scale * EMU_PER_PX)
    name = escape(image_path.name)
    return f"""
<w:p>
  <w:pPr><w:jc w:val="center"/></w:pPr>
  <w:r>
    <w:drawing>
      <wp:inline distT="0" distB="0" distL="0" distR="0"
        xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
        <wp:extent cx="{cx}" cy="{cy}"/>
        <wp:docPr id="{docpr_id}" name="{name}"/>
        <a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
          <a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
            <pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
              <pic:nvPicPr>
                <pic:cNvPr id="0" name="{name}"/>
                <pic:cNvPicPr/>
              </pic:nvPicPr>
              <pic:blipFill>
                <a:blip r:embed="{rel_id}"/>
                <a:stretch><a:fillRect/></a:stretch>
              </pic:blipFill>
              <pic:spPr>
                <a:xfrm>
                  <a:off x="0" y="0"/>
                  <a:ext cx="{cx}" cy="{cy}"/>
                </a:xfrm>
                <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
              </pic:spPr>
            </pic:pic>
          </a:graphicData>
        </a:graphic>
      </wp:inline>
    </w:drawing>
  </w:r>
</w:p>
""".strip()


def sanitize_markdown_text(text: str) -> str:
    text = re.sub(r"\[(.+?)\]\((.+?)\)", r"\1", text)
    text = text.replace("**", "")
    text = text.replace("`", "")
    return text.strip()


def read_markdown_body() -> str:
    text = MARKDOWN_PATH.read_text(encoding="utf-8")
    marker = "## 1. Аналіз предметної області"
    start = text.find(marker)
    return text[start:] if start != -1 else text


def extract_toc(body_text: str) -> list[tuple[int, str]]:
    toc: list[tuple[int, str]] = []
    for line in body_text.splitlines():
        if line.startswith("## "):
            toc.append((1, sanitize_markdown_text(line[3:])))
        elif line.startswith("### "):
            toc.append((2, sanitize_markdown_text(line[4:])))
    return toc


def build_body_elements(body_text: str) -> list[dict]:
    elements: list[dict] = []
    lines = body_text.splitlines()
    paragraph_buffer: list[str] = []

    def flush_paragraph():
        nonlocal paragraph_buffer
        if paragraph_buffer:
            text = sanitize_markdown_text(" ".join(part.strip() for part in paragraph_buffer))
            if text:
                elements.append({"type": "paragraph", "text": text})
            paragraph_buffer = []

    for raw_line in lines:
        line = raw_line.rstrip()
        if not line.strip():
            flush_paragraph()
            continue

        if set(line.strip()) == {"-"} and len(line.strip()) >= 3:
            flush_paragraph()
            elements.append({"type": "page_break"})
            continue

        if line.startswith("## "):
            flush_paragraph()
            title = sanitize_markdown_text(line[3:])
            elements.append({"type": "heading1", "text": title})
            if title.startswith("2. Розробка моделей даних"):
                elements.append({"type": "image", "path": ASSETS / "er_diagram.png", "caption": "Рисунок 1 – ER-схема бази даних системи бронювання номерів."})
            if title.startswith("3. Розробка програмного коду"):
                elements.append({"type": "image", "path": ASSETS / "architecture_diagram.png", "caption": "Рисунок 2 – Багатошарова архітектура програмного рішення."})
            if title.startswith("5. Функціональні можливості системи"):
                elements.append({"type": "image", "path": ASSETS / "screenshot_index.png", "caption": "Рисунок 3 – Головна сторінка пошуку готелів."})
                elements.append({"type": "image", "path": ASSETS / "screenshot_login.png", "caption": "Рисунок 4 – Сторінка локального входу та реєстрації."})
                elements.append({"type": "image", "path": ASSETS / "screenshot_hotel.png", "caption": "Рисунок 5 – Сторінка конкретного готелю з переліком номерів."})
            continue

        if line.startswith("### "):
            flush_paragraph()
            elements.append({"type": "heading2", "text": sanitize_markdown_text(line[4:])})
            continue

        unordered = re.match(r"^\s*-\s+(.*)$", line)
        ordered = re.match(r"^\s*\d+\.\s+(.*)$", line)
        if unordered:
            flush_paragraph()
            elements.append({"type": "bullet", "text": sanitize_markdown_text(unordered.group(1))})
            continue
        if ordered:
            flush_paragraph()
            num_text = sanitize_markdown_text(line.strip())
            elements.append({"type": "number", "text": num_text})
            continue

        paragraph_buffer.append(line)

    flush_paragraph()
    return elements


def build_document_xml(elements: list[dict]) -> tuple[str, list[tuple[str, Path]]]:
    body_parts: list[str] = []
    images: list[tuple[str, Path]] = []
    image_index = 1
    docpr_id = 1

    body_parts.append(paragraph("ПОЯСНЮВАЛЬНА ЗАПИСКА", style="Title", align="center"))
    body_parts.append(paragraph("до курсової роботи з дисципліни «Бази даних»", style="SubtitleCustom", align="center"))
    body_parts.append(paragraph("на тему:", style="NormalCustom", align="center"))
    body_parts.append(paragraph("Інформаційна система для автоматизації бронювання номерів у готелях", style="Heading1Custom", align="center"))
    body_parts.append(paragraph(""))
    body_parts.append(paragraph("Виконав: студент групи ПЗ-34 Матрохін Сергій Ілліч", style="NormalCustom", align="right"))
    body_parts.append(paragraph("Керівник: Майхер Вікторія Юріївна", style="NormalCustom", align="right"))
    body_parts.append(paragraph(""))
    body_parts.append(paragraph("Львів – 2026", style="NormalCustom", align="center"))
    body_parts.append(page_break())

    toc = extract_toc(read_markdown_body())
    body_parts.append(paragraph("ЗМІСТ", style="Heading1Custom", align="center"))
    for level, text in toc:
        style = "TocLevel2" if level == 2 else "NormalCustom"
        prefix = "    " if level == 2 else ""
        body_parts.append(paragraph(prefix + text, style=style))
    body_parts.append(page_break())

    for item in elements:
        if item["type"] == "page_break":
            body_parts.append(page_break())
        elif item["type"] == "heading1":
            body_parts.append(paragraph(item["text"], style="Heading1Custom"))
        elif item["type"] == "heading2":
            body_parts.append(paragraph(item["text"], style="Heading2Custom"))
        elif item["type"] == "paragraph":
            body_parts.append(paragraph(item["text"], style="NormalCustom"))
        elif item["type"] == "bullet":
            body_parts.append(paragraph("• " + item["text"], style="NormalCustom"))
        elif item["type"] == "number":
            body_parts.append(paragraph(item["text"], style="NormalCustom"))
        elif item["type"] == "image":
            rel_id = f"rIdImg{image_index}"
            images.append((rel_id, item["path"]))
            body_parts.append(image_paragraph(rel_id, item["path"], docpr_id))
            body_parts.append(paragraph(item["caption"], style="CaptionCustom", align="center", italic=True))
            image_index += 1
            docpr_id += 1

    sect_pr = """
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1417" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
    """
    xml = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
            xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
            xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
  <w:body>
    {''.join(body_parts)}
    {sect_pr}
  </w:body>
</w:document>
"""
    return xml, images


def styles_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
        <w:sz w:val="28"/>
        <w:szCs w:val="28"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
  </w:style>
  <w:style w:type="paragraph" w:styleId="NormalCustom">
    <w:name w:val="NormalCustom"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr>
      <w:spacing w:before="0" w:after="160" w:line="360" w:lineRule="auto"/>
      <w:jc w:val="both"/>
    </w:pPr>
    <w:rPr>
      <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
      <w:sz w:val="28"/>
    </w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:spacing w:after="200"/><w:jc w:val="center"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="36"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="SubtitleCustom">
    <w:name w:val="SubtitleCustom"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:spacing w:after="160"/><w:jc w:val="center"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="30"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1Custom">
    <w:name w:val="Heading1Custom"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:spacing w:before="240" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="32"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2Custom">
    <w:name w:val="Heading2Custom"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:spacing w:before="180" w:after="120"/><w:outlineLvl w:val="1"/></w:pPr>
    <w:rPr><w:b/><w:sz w:val="28"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="CaptionCustom">
    <w:name w:val="CaptionCustom"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:spacing w:before="80" w:after="160"/><w:jc w:val="center"/></w:pPr>
    <w:rPr><w:i/><w:sz w:val="22"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="TocLevel2">
    <w:name w:val="TocLevel2"/>
    <w:basedOn w:val="Normal"/>
    <w:pPr><w:ind w:left="360"/><w:spacing w:after="80" w:line="300" w:lineRule="auto"/></w:pPr>
    <w:rPr><w:sz w:val="24"/></w:rPr>
  </w:style>
</w:styles>
"""


def document_rels_xml(images: list[tuple[str, Path]]) -> str:
    rels = []
    for idx, (rel_id, path) in enumerate(images, start=1):
        rels.append(
            f'<Relationship Id="{rel_id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/{path.name}"/>'
        )
    rels_xml = "".join(rels)
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  {rels_xml}
</Relationships>
"""


def content_types_xml(images: list[tuple[str, Path]]) -> str:
    extra = '<Default Extension="png" ContentType="image/png"/>'
    return f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  {extra}
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>
"""


def root_rels_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>
"""


def core_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"
                   xmlns:dc="http://purl.org/dc/elements/1.1/"
                   xmlns:dcterms="http://purl.org/dc/terms/"
                   xmlns:dcmitype="http://purl.org/dc/dcmitype/"
                   xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>Пояснювальна записка до курсової роботи</dc:title>
  <dc:creator>OpenAI Codex</dc:creator>
  <cp:lastModifiedBy>OpenAI Codex</cp:lastModifiedBy>
</cp:coreProperties>
"""


def app_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"
            xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>Microsoft Office Word</Application>
</Properties>
"""


def settings_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:zoom w:percent="100"/>
</w:settings>
"""


def build_docx():
    body = read_markdown_body()
    elements = build_body_elements(body)
    document_xml, images = build_document_xml(elements)

    with ZipFile(DOCX_PATH, "w", ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types_xml(images))
        zf.writestr("_rels/.rels", root_rels_xml())
        zf.writestr("docProps/core.xml", core_xml())
        zf.writestr("docProps/app.xml", app_xml())
        zf.writestr("word/document.xml", document_xml)
        zf.writestr("word/styles.xml", styles_xml())
        zf.writestr("word/settings.xml", settings_xml())
        zf.writestr("word/_rels/document.xml.rels", document_rels_xml(images))
        for _, path in images:
            zf.write(path, f"word/media/{path.name}")

    print(DOCX_PATH)


if __name__ == "__main__":
    build_docx()
