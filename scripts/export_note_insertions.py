from __future__ import annotations

import json
import sys
from pathlib import Path

from improve_note_docx_copy import INSERTIONS, generate_activity_diagram, generate_use_case_diagram


def main() -> int:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: py -3 export_note_insertions.py <output-json-path>")

    output_path = Path(sys.argv[1]).resolve()
    output_path.parent.mkdir(parents=True, exist_ok=True)

    # Ensure diagrams exist and update any lazy paths before export.
    generate_use_case_diagram()
    generate_activity_diagram()

    sections = []
    for heading, spec in INSERTIONS.items():
        section = {
            "heading": heading,
            "occurrence": 2,
            "paragraphs": list(spec.get("paragraphs", [])),
            "tables": [],
            "images": [],
        }

        for caption, headers, rows, _widths in spec.get("tables", []):
            section["tables"].append(
                {
                    "caption": caption,
                    "headers": list(headers),
                    "rows": [list(row) for row in rows],
                }
            )

        for caption, image_path in spec.get("images", []):
            section["images"].append(
                {
                    "caption": caption,
                    "path": str(Path(image_path).resolve()),
                    "width_cm": 15.5 if "варіантів використання" in caption else 14.0,
                }
            )

        sections.append(section)

    payload = {"sections": sections}
    output_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(output_path)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
