export const STICKER_TYPES = [
  "smile",
  "heart",
  "star",
  "bolt",
  "planet",
  "flower",
  "chat",
  "rocket",
] as const;

export const STICKER_SIZES = [56, 76, 100];

export const MAX_STICKERS = 12;

export interface Sticker {
  id: number;
  type: (typeof STICKER_TYPES)[number];
  x: number;
  y: number;
  size: number;
  rotate: number;
}

export const getStickerSrc = (type: Sticker["type"]) =>
  `/assets/2027/blueprint/stickers/${type}.svg`;
