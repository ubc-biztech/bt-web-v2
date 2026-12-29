import type { Sticker } from "../stickers";
import { useSaveStored, useStored } from "./storage";

const STICKERS_KEY = "stickers";

export const useStickers = () => useStored<Sticker[]>(STICKERS_KEY, []);

export const useSaveStickers = () => useSaveStored<Sticker[]>(STICKERS_KEY);
