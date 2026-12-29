import type { FinishId } from "@/lib/pricing";

/**
 * Procedural card artwork. Both faces are drawn on 1200 × 757 canvases using
 * the Canvas 2D API and used as textures on the 3D card, so every customizer
 * keystroke or finish change is reflected instantly with zero network calls.
 *
 * The front face reserves a blank area for the real 3D NFC chip:
 *   chip centre in world units: x = -0.95, y = 0.38
 *   which maps to roughly x = 265, y = 244 on this canvas.
 */

export const CARD_WIDTH = 3.4;
export const CARD_HEIGHT = 2.145;
export const CARD_RADIUS = 0.17;
export const CARD_THICKNESS = 0.045;
export const CARD_BEVEL = 0.016;

export const CARD_CANVAS_W = 1200;
export const CARD_CANVAS_H = Math.round((CARD_CANVAS_W * CARD_HEIGHT) / CARD_WIDTH); // 757

const FONT_DISPLAY = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const FONT_SANS = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export interface CardDesign {
  finish: FinishId;
  name: string;
  title: string;
  /** Admin-managed brand name printed in the card artwork. */
  brandName?: string;
}

interface Palette {
  text: string;
  sub: string;
  accent: string;
  accentDeep: string;
  accentSoft: string;
  line: string;
  markInk: string;
}

const FRONT_PALETTES: Record<FinishId, Palette> = {
  matte: {
    text: "#111111",
    sub: "rgba(17, 17, 17, 0.62)",
    accent: "#2A9DF4",
    accentDeep: "#1B7BC7",
    accentSoft: "rgba(42, 157, 244, 0.22)",
    line: "rgba(17, 17, 17, 0.14)",
    markInk: "#FFFFFF",
  },
  metal: {
    text: "#15171B",
    sub: "rgba(21, 23, 27, 0.64)",
    accent: "#8A6A32",
    accentDeep: "#5C4620",
    accentSoft: "rgba(138, 106, 50, 0.2)",
    line: "rgba(15, 18, 22, 0.16)",
    markInk: "#F5F5F5",
  },
  bamboo: {
    text: "#2A190C",
    sub: "rgba(42, 25, 12, 0.7)",
    accent: "#5C3A1E",
    accentDeep: "#3D2413",
    accentSoft: "rgba(92, 58, 30, 0.2)",
    line: "rgba(42, 25, 12, 0.18)",
    markInk: "#F8EFE0",
  },
};

const BACK_PALETTES: Record<FinishId, Palette> = {
  matte: {
    text: "#111111",
    sub: "rgba(17, 17, 17, 0.62)",
    accent: "#2A9DF4",
    accentDeep: "#1B7BC7",
    accentSoft: "rgba(42, 157, 244, 0.22)",
    line: "rgba(17, 17, 17, 0.14)",
    markInk: "#FFFFFF",
  },
  metal: {
    text: "#F4F0E7",
    sub: "rgba(244, 240, 231, 0.62)",
    accent: "#E9C784",
    accentDeep: "#B48B49",
    accentSoft: "rgba(233, 199, 132, 0.2)",
    line: "rgba(255, 255, 255, 0.16)",
    markInk: "#15161A",
  },
  bamboo: {
    text: "#F8ECDD",
    sub: "rgba(248, 236, 221, 0.68)",
    accent: "#F0D192",
    accentDeep: "#C39A57",
    accentSoft: "rgba(240, 209, 146, 0.2)",
    line: "rgba(255, 255, 255, 0.16)",
    markInk: "#2E1B0D",
  },
};

/* ───────────────────────────── primitives ───────────────────────────── */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/** Letter-spaced text (Canvas has no widely-supported tracking control). */
function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
  align: "left" | "right" | "center" = "left",
): void {
  const chars = Array.from(text);
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + spacing * Math.max(0, chars.length - 1);
  let cursor = align === "right" ? x - total : align === "center" ? x - total / 2 : x;
  const previousAlign = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((char, index) => {
    ctx.fillText(char, cursor, y);
    cursor += widths[index] + spacing;
  });
  ctx.textAlign = previousAlign;
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  maxWidth: number,
  startSize: number,
  minSize: number,
  family: string,
): number {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

/** Contactless / NFC wave glyph: one dot with three arcs opening to the right. */
function drawContactless(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, 7 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 9 * scale;
  for (const radius of [24, 40, 56]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius * scale, -Math.PI * 0.24, Math.PI * 0.24);
    ctx.stroke();
  }
  ctx.restore();
}

/* ───────────────────────────── background paint ───────────────────────────── */

function paintBase(ctx: CanvasRenderingContext2D, finish: FinishId, side: "front" | "back"): void {
  const W = CARD_CANVAS_W;
  const H = CARD_CANVAS_H;
  ctx.clearRect(0, 0, W, H);

  if (finish === "matte") {
    const gradient = ctx.createLinearGradient(0, 0, W, H);
    if (side === "front") {
      gradient.addColorStop(0, "#FFFFFF");
      gradient.addColorStop(0.42, "#F6F6F6");
      gradient.addColorStop(1, "#EEEEEE");
    } else {
      gradient.addColorStop(0, "#F6F6F6");
      gradient.addColorStop(0.55, "#FFFFFF");
      gradient.addColorStop(1, "#EEEEEE");
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Soft blue bloom.
    const bloom = ctx.createRadialGradient(
      side === "front" ? W * 0.84 : W * 0.8,
      side === "front" ? H * 0.1 : H * 0.16,
      0,
      side === "front" ? W * 0.84 : W * 0.8,
      side === "front" ? H * 0.1 : H * 0.16,
      W * 0.68,
    );
    bloom.addColorStop(0, side === "front" ? "rgba(42, 157, 244, 0.16)" : "rgba(42, 157, 244, 0.2)");
    bloom.addColorStop(0.5, side === "front" ? "rgba(42, 157, 244, 0.05)" : "rgba(42, 157, 244, 0.06)");
    bloom.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, W, H);

    // Fine matte grain.
    const random = mulberry32(side === "front" ? 11 : 29);
    for (let i = 0; i < 1400; i += 1) {
      const x = random() * W;
      const y = random() * H;
      ctx.fillStyle = `rgba(17, 17, 17, ${0.012 + random() * 0.028})`;
      ctx.fillRect(x, y, 1.5, 1.5);
    }
    return;
  }

  if (finish === "metal") {
    const gradient = ctx.createLinearGradient(0, 0, W, H);
    if (side === "front") {
      gradient.addColorStop(0, "#ECE9E1");
      gradient.addColorStop(0.28, "#B9B6AE");
      gradient.addColorStop(0.5, "#F0EDE5");
      gradient.addColorStop(0.72, "#9C9992");
      gradient.addColorStop(1, "#CAC7BF");
    } else {
      gradient.addColorStop(0, "#3D3F44");
      gradient.addColorStop(0.45, "#1B1C1F");
      gradient.addColorStop(1, "#282A2E");
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Broad diagonal sheen.
    const sheen = ctx.createLinearGradient(0, 0, W, H);
    sheen.addColorStop(0, "rgba(255,255,255,0)");
    sheen.addColorStop(0.42, "rgba(255,255,255,0.16)");
    sheen.addColorStop(0.56, "rgba(255,255,255,0.04)");
    sheen.addColorStop(1, side === "front" ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.04)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);

    // Brushed horizontal hairlines.
    const random = mulberry32(side === "front" ? 31 : 47);
    for (let y = 0; y < H; y += 2) {
      const light = random() > 0.5;
      ctx.fillStyle = light
        ? `rgba(255, 255, 255, ${0.025 + random() * 0.085})`
        : `rgba(0, 0, 0, ${0.02 + random() * 0.05})`;
      ctx.fillRect(0, y, W, 1);
    }
    return;
  }

  // Bamboo.
  const gradient = ctx.createLinearGradient(0, 0, W, H);
  if (side === "front") {
    gradient.addColorStop(0, "#DBAF76");
    gradient.addColorStop(0.35, "#C28D52");
    gradient.addColorStop(0.62, "#D09E63");
    gradient.addColorStop(1, "#9A6736");
  } else {
    gradient.addColorStop(0, "#7D512C");
    gradient.addColorStop(0.5, "#5C381D");
    gradient.addColorStop(1, "#3D2413");
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  const random = mulberry32(side === "front" ? 53 : 71);
  for (let i = 0; i < 74; i += 1) {
    const y = random() * H;
    const amp = 4 + random() * 10;
    ctx.beginPath();
    ctx.moveTo(-20, y);
    ctx.bezierCurveTo(W * 0.3, y + amp, W * 0.65, y - amp, W + 20, y + amp * 0.4);
    ctx.strokeStyle =
      random() > 0.45
        ? `rgba(58, 33, 12, ${0.05 + random() * 0.1})`
        : `rgba(255, 225, 180, ${0.04 + random() * 0.08})`;
    ctx.lineWidth = 1 + random() * 2.6;
    ctx.stroke();
  }

  // Two subtle bamboo node bands.
  for (const nodeX of [W * 0.31, W * 0.74]) {
    const node = ctx.createLinearGradient(nodeX - 14, 0, nodeX + 14, 0);
    node.addColorStop(0, "rgba(50, 28, 10, 0)");
    node.addColorStop(0.5, side === "front" ? "rgba(50, 28, 10, 0.24)" : "rgba(20, 10, 4, 0.32)");
    node.addColorStop(1, "rgba(50, 28, 10, 0)");
    ctx.fillStyle = node;
    ctx.fillRect(nodeX - 14, 0, 28, H);
  }
}

/* ───────────────────────────── shared artwork ───────────────────────────── */

function drawBrand(ctx: CanvasRenderingContext2D, palette: Palette, brandName?: string): void {
  const x = 78;
  const y = 74;
  ctx.save();

  // Brand tile.
  const tile = ctx.createLinearGradient(x, y, x + 36, y + 36);
  tile.addColorStop(0, palette.accent);
  tile.addColorStop(1, palette.accentDeep);
  roundRectPath(ctx, x, y, 36, 36, 11);
  ctx.fillStyle = tile;
  ctx.fill();

  // Contactless mark inside the tile.
  ctx.strokeStyle = palette.markInk;
  ctx.fillStyle = palette.markInk;
  ctx.lineCap = "round";
  ctx.fillRect(x + 10, y + 21.4, 5.2, 5.2);
  ctx.lineWidth = 2.8;
  for (const radius of [8.5, 15]) {
    ctx.beginPath();
    ctx.arc(x + 12.6, y + 24, radius, -Math.PI * 0.3, Math.PI * 0.3);
    ctx.stroke();
  }

  // Wordmark (uses the current brand name; shrinks to fit long names).
  const wordmark = (brandName || "Aurum Tap").trim().slice(0, 26).toUpperCase() || "AURUM TAP";
  const wordmarkSize = fitFontSize(ctx, wordmark, 800, 292, 27, 13, FONT_DISPLAY);
  ctx.fillStyle = palette.text;
  ctx.font = `800 ${wordmarkSize}px ${FONT_DISPLAY}`;
  ctx.textBaseline = "middle";
  drawSpacedText(ctx, wordmark, x + 50, y + 19, wordmarkSize > 21 ? 4.2 : 2.2, "left");
  ctx.restore();
}

function drawLogoOrEmblem(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  logo: HTMLImageElement | null,
): void {
  const cx = 984;
  const cy = 144;

  if (logo && (logo.naturalWidth > 0 || logo.width > 0)) {
    const maxW = 268;
    const maxH = 148;
    const naturalW = logo.naturalWidth || logo.width || 300;
    const naturalH = logo.naturalHeight || logo.height || 150;
    const scale = Math.min(maxW / naturalW, maxH / naturalH, 1.6);
    const w = naturalW * scale;
    const h = naturalH * scale;
    ctx.save();
    roundRectPath(ctx, cx - w / 2, cy - h / 2, w, h, Math.min(16, w / 4, h / 4));
    ctx.clip();
    ctx.drawImage(logo, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
    return;
  }

  // Default NFC monogram emblem.
  ctx.save();
  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = palette.accentSoft;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.stroke();

  drawContactless(ctx, cx - 28, cy, 0.9, palette.accent);
  ctx.restore();
}

function paintFrontDecor(ctx: CanvasRenderingContext2D, finish: FinishId): void {
  const W = CARD_CANVAS_W;
  const H = CARD_CANVAS_H;

  if (finish === "matte") {
    // Blue orbit arcs anchored off the bottom-right corner.
    ctx.save();
    const arcs: Array<[number, number]> = [
      [300, 0.3],
      [396, 0.18],
      [492, 0.1],
    ];
    for (const [radius, alpha] of arcs) {
      ctx.beginPath();
      ctx.arc(1090, 590, radius, Math.PI * 1.02, Math.PI * 1.5);
      ctx.strokeStyle = `rgba(42, 157, 244, ${alpha})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    const sweep = ctx.createLinearGradient(820, 0, W, 300);
    sweep.addColorStop(0, "rgba(42, 157, 244, 0)");
    sweep.addColorStop(1, "rgba(42, 157, 244, 0.35)");
    ctx.strokeStyle = sweep;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(820, 0);
    ctx.lineTo(W, 300);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (finish === "metal") {
    // Dark wedge + gold hairline, top-right.
    ctx.save();
    const wedge = ctx.createLinearGradient(1140, 0, W, 320);
    wedge.addColorStop(0, "rgba(20, 20, 20, 0)");
    wedge.addColorStop(1, "rgba(20, 20, 20, 0.42)");
    ctx.fillStyle = wedge;
    ctx.beginPath();
    ctx.moveTo(W, 0);
    ctx.lineTo(W, 352);
    ctx.lineTo(1010, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(216, 178, 110, 0.72)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1020, 0);
    ctx.lineTo(W, 322);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Bamboo: engraved dark grain arcs.
  ctx.save();
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(920 + i * 38, -10);
    ctx.quadraticCurveTo(770 + i * 42, 180, 1000 + i * 28, 420);
    ctx.strokeStyle = `rgba(60, 36, 16, ${0.24 - i * 0.04})`;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
}

/* ───────────────────────────── front face ───────────────────────────── */

export function paintFront(
  ctx: CanvasRenderingContext2D,
  design: CardDesign,
  logo: HTMLImageElement | null,
): void {
  const palette = FRONT_PALETTES[design.finish];
  paintBase(ctx, design.finish, "front");
  paintFrontDecor(ctx, design.finish);
  drawBrand(ctx, palette, design.brandName);
  drawLogoOrEmblem(ctx, palette, logo);

  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Small accent rule above the name.
  ctx.fillStyle = palette.accent;
  roundRectPath(ctx, 80, 540, 58, 5, 2.5);
  ctx.fill();

  const name = (design.name || "Your Name").trim();
  const nameSize = fitFontSize(ctx, name, 800, 880, 86, 40, FONT_DISPLAY);
  ctx.font = `800 ${nameSize}px ${FONT_DISPLAY}`;
  ctx.fillStyle = palette.text;
  ctx.fillText(name, 78, 626);

  const title = (design.title || "Your Title").trim();
  const titleSize = fitFontSize(ctx, title, 500, 840, 34, 21, FONT_SANS);
  ctx.font = `500 ${titleSize}px ${FONT_SANS}`;
  ctx.fillStyle = palette.sub;
  ctx.fillText(title, 81, 676);

  // Contactless hint at the lower right.
  drawContactless(ctx, 1052, 592, 0.74, palette.accent);
  ctx.restore();
}

/* ───────────────────────────── back face ───────────────────────────── */

export function paintBack(
  ctx: CanvasRenderingContext2D,
  design: CardDesign,
  logo: HTMLImageElement | null,
): void {
  const palette = BACK_PALETTES[design.finish];
  paintBase(ctx, design.finish, "back");

  // Ambient blue orbit rings on the matte back add depth behind the wave glyph.
  if (design.finish === "matte") {
    ctx.save();
    for (const [radius, alpha] of [
      [170, 0.28],
      [245, 0.18],
      [320, 0.1],
    ] as Array<[number, number]>) {
      ctx.beginPath();
      ctx.arc(920, 392, radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(42, 157, 244, ${alpha})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawBrand(ctx, palette, design.brandName);
  drawLogoOrEmblem(ctx, palette, logo);

  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  const lines: Array<{ text: string; accent: boolean }> = [
    { text: "Tap.", accent: true },
    { text: "Connect.", accent: false },
    { text: "Grow.", accent: true },
  ];
  ctx.font = `800 72px ${FONT_DISPLAY}`;
  lines.forEach((line, index) => {
    ctx.fillStyle = line.accent ? palette.accent : palette.text;
    ctx.fillText(line.text, 78, 326 + index * 80);
  });

  // Large contactless glyph, right side.
  drawContactless(ctx, 904, 396, 1.72, palette.accent);

  // Divider.
  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(80, 584);
  ctx.lineTo(1120, 584);
  ctx.stroke();

  ctx.fillStyle = palette.text;
  ctx.font = `600 27px ${FONT_DISPLAY}`;
  ctx.fillText("Hold your phone near the card.", 80, 634);

  ctx.fillStyle = palette.sub;
  ctx.font = `500 22px ${FONT_SANS}`;
  ctx.fillText("No app needed. Updates are free for life.", 80, 674);
  ctx.restore();
}
