import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const AREAS = {
  "src/assets/backgrounds": "background",
  "src/assets/portraits/outfits": "portrait",
  "src/assets/portraits/faces": "expression",
  "src/assets/cg": "cg",
  "src/assets/ui": "ui",
  "src/assets/portraits": "portrait"
};
const hex64 = /^[0-9a-f]{64}$/;
const dimension = (value) => Number.isSafeInteger(value) && value > 0;

// Dimensions in a WebP container's VP8X canvas, VP8 lossy frame, or VP8L
// lossless frame. The source and rendered dimensions remain distinct fields.
function webpDimensions(data) {
  if (data.length < 30 || data.toString("ascii", 0, 4) !== "RIFF" ||
      data.toString("ascii", 8, 12) !== "WEBP") throw new Error("not a WebP file");
  const chunk = data.toString("ascii", 12, 16);
  if (chunk === "VP8X") return { width: data.readUIntLE(24, 3) + 1, height: data.readUIntLE(27, 3) + 1 };
  if (chunk === "VP8 " && data.subarray(23, 26).equals(Buffer.from([0x9d, 0x01, 0x2a]))) {
    return { width: data.readUInt16LE(26) & 0x3fff, height: data.readUInt16LE(28) & 0x3fff };
  }
  if (chunk === "VP8L" && data[20] === 0x2f) {
    const bits = data.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  throw new Error(`unsupported WebP header: ${chunk}`);
}

function jpegDimensions(data) {
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) throw new Error("not a JPEG file");
  const frames = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
  let offset = 2;
  while (offset + 9 < data.length) {
    if (data[offset] !== 0xff) { offset += 1; continue; }
    const marker = data[offset + 1];
    const length = data.readUInt16BE(offset + 2);
    if (frames.has(marker)) return { height: data.readUInt16BE(offset + 5), width: data.readUInt16BE(offset + 7) };
    if (length < 2) break;
    offset += length + 2;
  }
  throw new Error("JPEG dimensions not found");
}

export async function validateRuntimeAssets({ root = DEFAULT_ROOT, manifest } = {}) {
  const errors = [];
  if (!manifest) manifest = JSON.parse(await readFile(path.join(root, "assets/runtime_manifest.json"), "utf8"));
  if (manifest.version !== 1 || !Array.isArray(manifest.assets)) return ["runtime manifest must have version 1 and an assets array"];
  const ids = new Set(), paths = new Set();
  for (const asset of manifest.assets) {
    const name = asset?.id || "<missing id>";
    if (typeof asset?.id !== "string" || !asset.id || ids.has(asset.id)) errors.push(`${name}: missing or duplicate id`);
    ids.add(asset?.id);
    const file = asset?.path;
    const area = typeof file === "string" ? Object.keys(AREAS).find((base) => file.startsWith(base + "/")) : null;
    const extension = typeof file === "string" ? path.extname(file).toLowerCase() : "";
    const supportedFormat = extension === ".webp" || (area === "src/assets/cg" && extension === ".jpg");
    if (!area || file.includes("..") || !supportedFormat || file.includes("\\")) {
      errors.push(`${name}: invalid runtime path`);
      continue;
    }
    if (paths.has(file)) errors.push(`${name}: duplicate runtime path ${file}`);
    paths.add(file);
    if (asset.type !== AREAS[area]) errors.push(`${name}: type does not match path`);
    if (asset.use_decision !== "user_requested") errors.push(`${name}: user use decision is missing`);
    if (!asset.usage || !asset.processing) errors.push(`${name}: usage or processing is missing`);
    if (!["pending", "verified"].includes(asset.rights_status)) errors.push(`${name}: invalid rights status`);
    if (!["not_verified", "verified"].includes(asset.review_status)) errors.push(`${name}: invalid review status`);
    if (asset.rights_status === "verified" && !asset.rights_evidence) errors.push(`${name}: verified rights require evidence`);
    if (asset.review_status === "verified" && !asset.review_evidence) errors.push(`${name}: verified review requires evidence`);
    const source = asset.source || {};
    if (!source.tool || !source.description || !source.file || !hex64.test(source.sha256 || "")) errors.push(`${name}: incomplete source provenance`);
    for (const [label, size] of [["native", source.native_dimensions], ["output", asset.output_dimensions]]) {
      if (!dimension(size?.width) || !dimension(size?.height)) errors.push(`${name}: invalid ${label} dimensions`);
    }
    if (!hex64.test(asset.output_sha256 || "")) errors.push(`${name}: invalid output hash`);
    try {
      const bytes = await readFile(path.join(root, file));
      const actual = extension === ".webp" ? webpDimensions(bytes) : jpegDimensions(bytes);
      if (actual.width !== asset.output_dimensions?.width || actual.height !== asset.output_dimensions?.height) errors.push(`${name}: output dimensions do not match file`);
      if (createHash("sha256").update(bytes).digest("hex") !== asset.output_sha256) errors.push(`${name}: output hash does not match file`);
    } catch (error) {
      errors.push(`${name}: cannot read or inspect ${file}: ${error.message}`);
    }
  }

  // Discover packaged image files instead of requiring a fixed count. This
  // catches a newly added CG or portrait that lacks its provenance record.
  for (const area of Object.keys(AREAS)) {
    for (const entry of await readdir(path.join(root, area), { withFileTypes: true })) {
      const supportedFormat = entry.name.endsWith(".webp") || (area === "src/assets/cg" && entry.name.endsWith(".jpg"));
      if (!entry.isFile() || !supportedFormat) continue;
      const file = `${area}/${entry.name}`;
      if (!paths.has(file)) errors.push(`packaged file missing from runtime manifest: ${file}`);
    }
  }
  const requireReference = (relative, context) => {
    if (typeof relative !== "string" || !relative.startsWith("./assets/")) { errors.push(`${context}: invalid image reference ${relative}`); return; }
    const file = "src/" + relative.slice(2);
    if (!paths.has(file)) errors.push(`${context}: image reference missing from runtime manifest: ${file}`);
  };
  for (const sheet of ["src/background-art.css", "src/styles.css", "src/ui-theme.css"]) {
    const css = await readFile(path.join(root, sheet), "utf8");
    for (const match of css.matchAll(/url\(["']?(\.\/assets\/(?:backgrounds|ui)\/[^"')]+)["']?\)/g)) requireReference(match[1], `${sheet} image CSS`);
  }
  const html = await readFile(path.join(root, "src/index.html"), "utf8");
  for (const match of html.matchAll(/\bsrc=["'](\.\/assets\/portraits\/[^"']+\.webp)["']/g)) requireReference(match[1], "page portrait");
  const { CG_ASSETS } = await import(pathToFileURL(path.join(root, "src/cg-assets.js")).href);
  for (const [id, entries] of Object.entries(CG_ASSETS)) {
    for (const entry of entries) requireReference(entry.src || "", `CG ${id}`);
  }
  const { STORY } = await import(pathToFileURL(path.join(root, "src/story.js")).href);
  const { portraitForNode } = await import(pathToFileURL(path.join(root, "src/portrait.js")).href);
  for (const chapter of STORY) for (const [index] of chapter.nodes.entries()) {
    const look = portraitForNode(chapter, index);
    if (!look) continue;
    requireReference(look.bodySrc, `portrait ${chapter.id}`);
    if (!(look.standalone === true && look.faceSrc === null)) requireReference(look.faceSrc, `expression ${chapter.id}`);
  }
  return [...new Set(errors)];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = await validateRuntimeAssets();
  if (errors.length) { process.stderr.write(errors.join("\n") + "\n"); process.exitCode = 1; }
  else process.stdout.write("Runtime image provenance, dimensions and references are consistent.\n");
}
