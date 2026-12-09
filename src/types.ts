// https://www.w3.org/TR/png/#6Colour-values
export enum ColorType {
    Grayscale = 0,
    Truecolor = 2,
    IndexedColor = 3,
    GrayscaleWithAlpha = 4,
    TruecolorWithAlpha = 6
};

// https://www.w3.org/TR/png/#8InterlaceMethods
export enum InterlaceMethod {
    Null = 0,
    Adam7 = 1
};

// https://www.w3.org/TR/png/#9Filter-types
export enum FilterType {
    None = 0,
    Sub = 1,
    Up = 2,
    Average = 3,
    Paeth = 4
};

export enum TextCompressionMethod {
    Deflate = 0
}