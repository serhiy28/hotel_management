import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");
process.chdir(repoRoot);

const artifactToolModule =
  "file:///C:/Users/Serhiy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";

const { Presentation, PresentationFile, column, text, image, fill, fixed } =
  await import(artifactToolModule);

const assetAbs = path.join(repoRoot, "doc_build", "assets", "architecture_diagram.png");
const assetFwd = assetAbs.replace(/\\/g, "/");
const assetRel = "doc_build/assets/architecture_diagram.png";
const assetUrl = new URL(`file:///${assetFwd}`).href;

const variants = [
  { label: "absolute-backslash", pathValue: assetAbs },
  { label: "absolute-forward", pathValue: assetFwd },
  { label: "relative-forward", pathValue: assetRel },
  { label: "file-url", pathValue: assetUrl },
];

const presentation = Presentation.create({
  slideSize: { width: 1280, height: 720 },
});

for (const variant of variants) {
  presentation.addSlide((slide) => {
    slide.add(
      column({ width: fill, height: fill, padding: 32, gap: 16 }, [
        text(variant.label, {
          width: fill,
          height: fixed(40),
          style: { fontSize: 28, bold: true },
        }),
        text(variant.pathValue, {
          width: fill,
          height: fixed(50),
          style: { fontSize: 12, color: "#555555" },
        }),
        image({
          path: variant.pathValue,
          width: fill,
          height: fill,
          fit: "contain",
          alt: variant.label,
        }),
      ]),
    );
  });
}

const outDir = path.join(repoRoot, "doc_build", "presentation_output", "path_tests");
await fs.mkdir(outDir, { recursive: true });
const file = await PresentationFile.exportPptx(presentation);
await file.save(path.join(outDir, "test_image_paths.pptx"));

let idx = 1;
for (const slide of presentation.slides.items) {
  const blob = await slide.export({ format: "png" });
  const bytes = new Uint8Array(await blob.arrayBuffer());
  await fs.writeFile(path.join(outDir, `variant-${String(idx).padStart(2, "0")}.png`), bytes);
  idx += 1;
}

console.log(outDir);
