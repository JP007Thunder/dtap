/**
 * Strict logo upload rules, shared by the browser (instant feedback) and the
 * server (/api/upload is the real gate). Only PNG, JPG and safe SVG files up to
 * 5 MB are accepted. The server also checks file signatures (magic bytes).
 */

export const MAX_LOGO_BYTES = 5 * 1024 * 1024;
export const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/svg+xml"] as const;
export type AllowedLogoType = (typeof ALLOWED_LOGO_TYPES)[number];

const MIME_EXTENSIONS: Record<AllowedLogoType, readonly string[]> = {
  "image/png": ["png"],
  "image/jpeg": ["jpg", "jpeg"],
  "image/svg+xml": ["svg"],
};

export function getAllowedExtensions(mime: string): readonly string[] {
  return MIME_EXTENSIONS[mime as AllowedLogoType] ?? [];
}

/** Basic checks that need no file contents: type, extension, size. */
export function validateLogoBasics(file: { name: string; type: string; size: number }): string | null {
  if (!file.name || !file.name.trim()) return "Choose a logo file to upload.";
  if (file.size <= 0) return "The selected file is empty.";
  if (file.size > MAX_LOGO_BYTES) return "Logo must be 5 MB or smaller.";
  if (!ALLOWED_LOGO_TYPES.includes(file.type as AllowedLogoType)) {
    return "Only PNG, JPG or SVG files are allowed.";
  }
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!getAllowedExtensions(file.type).includes(ext)) {
    return "The file extension does not match its type. Use .png, .jpg, .jpeg or .svg.";
  }
  return null;
}

/** PNG signature: 89 50 4E 47 0D 0A 1A 0A */
export function hasPngSignature(bytes: Uint8Array): boolean {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  return bytes.length >= sig.length && sig.every((b, i) => bytes[i] === b);
}

/** JPEG signature: FF D8 FF */
export function hasJpegSignature(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

/**
 * Reject active or external content inside SVG markup. The upload is stored
 * privately and never served from a public URL, but we still refuse scripts,
 * event handlers, foreignObject, external references, CSS imports and
 * anything that is not a simple vector shape / gradient.
 */
const SVG_ALLOWED_TAGS = new Set([
  "svg",
  "g",
  "path",
  "circle",
  "rect",
  "line",
  "polyline",
  "polygon",
  "ellipse",
  "defs",
  "lineargradient",
  "radialgradient",
  "stop",
  "clippath",
  "mask",
  "pattern",
  "title",
  "desc",
  "style",
  "text",
  "tspan",
  "filter",
  "fegaussianblur",
  "feoffset",
  "fecomposite",
  "feflood",
  "feblend",
  "fecolormatrix",
]);

export function validateSvgMarkup(markup: string): string | null {
  if (markup.length === 0 || markup.length > 2_500_000) {
    return "The SVG file is empty or too large to process safely.";
  }
  const lower = markup.toLowerCase();
  if (!/<svg[\s>]/.test(lower)) {
    return "The SVG file does not contain a valid <svg> root element.";
  }

  // Dangerous constructs — reject immediately.
  const forbidden: Array<[RegExp, string]> = [
    [/<!doctype/i, "DOCTYPE declarations are not allowed in SVG."],
    [/<!entity/i, "XML entities are not allowed in SVG."],
    [/<\?php/i, "Server-side code is not allowed."],
    [/<script\b/i, "Scripts are not allowed in SVG."],
    [/<foreignobject\b/i, "foreignObject is not allowed in SVG."],
    [/<iframe\b/i, "Frames are not allowed in SVG."],
    [/<object\b/i, "Objects are not allowed in SVG."],
    [/<embed\b/i, "Embedded content is not allowed in SVG."],
    [/<link\b/i, "External links are not allowed in SVG."],
    [/<meta\b/i, "Meta tags are not allowed in SVG."],
    [/<base\b/i, "Base tags are not allowed in SVG."],
    [/<audio\b|<video\b/i, "Media elements are not allowed in SVG."],
    [/<image\b/i, "Embedded raster images are not allowed inside SVG. Upload a PNG or JPG instead."],
    [/<use\b/i, "<use> references are not allowed in SVG."],
    [/<animate\b|<set\b|<handler\b/i, "Animation elements are not allowed in SVG."],
    [/\son[a-z]+\s*=/i, "Event handler attributes are not allowed in SVG."],
    [/javascript\s*:/i, "JavaScript URLs are not allowed in SVG."],
    [/vbscript\s*:/i, "VBScript URLs are not allowed in SVG."],
    [/data\s*:\s*text\/html/i, "HTML data URLs are not allowed in SVG."],
    [/@import/i, "CSS @import is not allowed in SVG."],
    [/expression\s*\(/i, "CSS expressions are not allowed in SVG."],
    [/behavior\s*:/i, "CSS behaviors are not allowed in SVG."],
    [/url\s*\(\s*['"]?\s*(?!#)/i, "Only local #id paint references are allowed in SVG."],
    [/\b(?:xlink:)?href\s*=\s*["']\s*(?!#)/i, "External or embedded href values are not allowed in SVG."],
  ];
  for (const [pattern, message] of forbidden) {
    if (pattern.test(markup)) return message;
  }

  // Every element must be on the simple vector allowlist.
  const tagPattern = /<\/?\s*([a-zA-Z][\w:.-]*)/g;
  let match: RegExpExecArray | null;
  while ((match = tagPattern.exec(markup)) !== null) {
    const tag = match[1].toLowerCase();
    if (!SVG_ALLOWED_TAGS.has(tag)) {
      return `The SVG contains an unsupported element (<${tag}>). Upload a flat PNG or JPG instead.`;
    }
  }
  return null;
}

/**
 * Browser-side validation: rules + real file signature + SVG markup scan.
 * Returns null when the file is safe to preview and upload.
 */
export async function validateLogoFile(file: File): Promise<string | null> {
  const basic = validateLogoBasics(file);
  if (basic) return basic;

  if (file.type === "image/png") {
    const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    return hasPngSignature(bytes) ? null : "This file is not a real PNG image.";
  }
  if (file.type === "image/jpeg") {
    const bytes = new Uint8Array(await file.slice(0, 3).arrayBuffer());
    return hasJpegSignature(bytes) ? null : "This file is not a real JPG image.";
  }
  if (file.type === "image/svg+xml") {
    const markup = await file.text();
    return validateSvgMarkup(markup);
  }
  return "Only PNG, JPG or SVG files are allowed.";
}
