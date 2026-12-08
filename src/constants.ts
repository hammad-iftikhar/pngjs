import { ColorType } from "./types.js";

export const ALLOWED_BITDEPTHS: Record<ColorType, number[]> = {
    [ColorType.Grayscale]: [1, 2, 4, 8, 16],
    [ColorType.Truecolor]: [8, 16],
    [ColorType.IndexedColor]: [1, 2, 4, 8],
    [ColorType.GrayscaleWithAlpha]: [8, 16],
    [ColorType.TruecolorWithAlpha]: [8, 16]
};

export const CHANNELS: Record<ColorType, number> = {
    [ColorType.Grayscale]: 1,
    [ColorType.Truecolor]: 3,
    [ColorType.IndexedColor]: 1,
    [ColorType.GrayscaleWithAlpha]: 2,
    [ColorType.TruecolorWithAlpha]: 4
};