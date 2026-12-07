import fs from "node:fs";
import path from "node:path";

export interface StickerItem {
  id: string;
  label: string;
  url: string;
}

const DEFAULT_LABELS: Record<string, string> = {
  "hi.gif": "Привет",
  "what.gif": "Что?!",
  "yes.gif": "Да!",
  "chill.gif": "На чилле",
  "love.gif": "Любовь",
  "cute-envelope.svg": "Конверт",
  "heart-bounce.svg": "Сердечко",
  "dancing-star.svg": "Звёздочка",
  "happy-cat.svg": "Котик",
  "sparkle-cup.svg": "Кофе",
};

const PREFERRED_ORDER = [
  "hi.gif",
  "what.gif",
  "yes.gif",
  "chill.gif",
  "love.gif",
  "cute-envelope.svg",
  "heart-bounce.svg",
  "dancing-star.svg",
  "happy-cat.svg",
  "sparkle-cup.svg",
];

const SUPPORTED_EXT = /\.(gif|webp|svg|png)$/i;

function formatLabel(filename: string): string {
  if (DEFAULT_LABELS[filename]) {
    return DEFAULT_LABELS[filename];
  }
  const base = filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : "Стикер";
}

export function getAvailableStickers(): StickerItem[] {
  const dir = path.join(process.cwd(), "public", "stickers");
  if (!fs.existsSync(dir)) return [];

  const files = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && SUPPORTED_EXT.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => {
      const ia = PREFERRED_ORDER.indexOf(a);
      const ib = PREFERRED_ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });

  return files.map((file) => ({
    id: file,
    label: formatLabel(file),
    url: `/stickers/${encodeURIComponent(file)}`,
  }));
}
