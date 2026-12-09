import fs from 'fs';
import { createChunk, Chunk, IHDR, PLTE, tRNS, iTXt } from './chunks/index.js';
import { ColorType, FilterType, InterlaceMethod } from './types.js';
import { readBitsBE } from './helpers.js';
import { CHANNELS } from './constants.js';
import zlib from 'zlib';

const PNG_SIGNATURE: number[] = [137, 80, 78, 71, 13, 10, 26, 10];

class PNG {

    private buffer: Buffer;
    private currentIndex: number = 0;
    private chunks: Map<string, Chunk | Chunk[]> = new Map();

    public colorType: ColorType;
    public compressionMethod: number;
    public filterMethod: number;
    public bitDepth: number;
    public interlaceMethod: InterlaceMethod;
    public width: number;
    public height: number;

    constructor(filepath: string) {
        if (!fs.existsSync(filepath)) throw new Error(`File "${filepath}" not found`);

        this.buffer = fs.readFileSync(filepath);

        if (!this.verifySignature()) throw new Error(`"${filepath}" is not a PNG file`);

        this.parseChunks();

        if (!this.validateChunks()) throw new Error(`"${filepath}" is not a valid PNG file`);

        let IHDR = this.chunks.get('IHDR') as IHDR;

        this.width = IHDR.width;
        this.height = IHDR.height;
        this.colorType = IHDR.colorType;
        this.compressionMethod = IHDR.compressionMethod;
        this.filterMethod = IHDR.filterMethod;
        this.bitDepth = IHDR.bitDepth;
        this.interlaceMethod = IHDR.interlaceMethod;

        (this.chunks.get('iTXt') as iTXt | undefined)?.print();
    }

    /**
     * Parse the chunks in the PNG file and store them in a map.
     */
    private parseChunks() {

        for (; this.currentIndex < this.buffer.length;) {
            const chunk = createChunk(this.buffer, this.currentIndex);

            this.currentIndex += chunk.size;

            const existing = this.chunks.get(chunk.type);

            if (existing) {
                if (Array.isArray(existing)) {
                    existing.push(chunk);
                } else {
                    this.chunks.set(chunk.type, [existing, chunk]);
                }
            } else {
                this.chunks.set(chunk.type, chunk);
            }
        }
    }

    /**
     * Validate the presence of critical chunks in the PNG file.
     * @returns {boolean} True if all critical chunks are present, false otherwise.
     */
    private validateChunks(): boolean {
        // Validate Critical Chunks

        let IHDR = this.chunks.get('IHDR') as IHDR | undefined;

        if (
            !IHDR ||
            (IHDR.colorType == 3 && !this.chunks.get('PLTE')) ||
            !this.chunks.get('IDAT') ||
            !this.chunks.get('IEND')
        ) {
            return false;
        }

        return true;
    }

    /**
     * Verify the PNG signature at the beginning of the file.
     * @returns {boolean} True if the signature is valid, false otherwise.
     */
    private verifySignature(): boolean {
        for (; this.currentIndex < 8; this.currentIndex++) {
            const element = this.buffer.at(this.currentIndex);

            if (element !== PNG_SIGNATURE[this.currentIndex]) {
                return false;
            }
        }

        return true;
    }

    /**
     * Decompress the image data using the specified compression method.
     * @param {Buffer} imageData - The compressed image data.
     * @returns {Buffer} The decompressed image data.
     * @throws {Error} If the compression method is unsupported.
     */
    private decompressImageData(imageData: Buffer): Buffer {

        // PNG only supports compression method 0 (deflate/inflate compression)

        if (this.compressionMethod === 0) {
            return zlib.inflateSync(imageData);
        } else {
            throw new Error(`Unsupported compression method: ${this.compressionMethod}`);
        }
    };

    /** Bytes per unfiltered scanline (rows are padded to a byte boundary). */
    private get rowBytes(): number {
        return Math.ceil((this.width * CHANNELS[this.colorType] * this.bitDepth) / 8);
    }

    /**
     * Reverse the per-scanline filters and strip the filter-type bytes.
     * @param {Buffer} data - The inflated image data (filter byte + filtered row, per scanline).
     * @returns {Buffer} The unfiltered rows, `rowBytes` each, with no filter bytes.
     */
    private unfilter(data: Buffer): Buffer {
        if (this.interlaceMethod !== InterlaceMethod.Null) throw new Error('Interlaced PNGs are not supported');

        const bitsPerPixel = CHANNELS[this.colorType] * this.bitDepth,
            bytesPerPixel = Math.max(1, bitsPerPixel >> 3),
            rowBytes = this.rowBytes,
            out = Buffer.alloc(rowBytes * this.height);

        if (data.length < (rowBytes + 1) * this.height) throw new Error('Image data is truncated');

        for (let y = 0; y < this.height; y++) {

            const src = y * (rowBytes + 1) + 1,
                dst = y * rowBytes,
                filter = data[src - 1]!;

            for (let i = 0; i < rowBytes; i++) {
                const a = i >= bytesPerPixel ? out[dst + i - bytesPerPixel]! : 0,                  // left
                    b = y > 0 ? out[dst + i - rowBytes]! : 0,                  // up
                    c = i >= bytesPerPixel && y > 0 ? out[dst + i - rowBytes - bytesPerPixel]! : 0; // up-left

                let predictor: number;

                if (filter === FilterType.None) {
                    predictor = 0
                }
                else if (filter === FilterType.Sub) {
                    predictor = a
                }
                else if (filter === FilterType.Up) {
                    predictor = b
                }
                else if (filter === FilterType.Average) {
                    predictor = (a + b) >> 1
                }
                else if (filter === FilterType.Paeth) {
                    const p = a + b - c,
                        pa = Math.abs(p - a),
                        pb = Math.abs(p - b),
                        pc = Math.abs(p - c);

                    predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
                } else {
                    throw new Error(`Unsupported filter type: ${filter}`)
                };

                out[dst + i] = (data[src + i]! + predictor) & 0xff;
            }
        }

        return out;
    }

    /**
     * Get the raw image data from the IDAT chunks, decompress it, and return it as a Buffer.
     * @returns {Buffer} The decompressed image data.
     */
    private getImageData(): Buffer {
        const idatChunks = this.chunks.get('IDAT')!;

        let rawData: Buffer;

        if (Array.isArray(idatChunks)) {
            rawData = Buffer.concat(idatChunks.map(idatChunk => idatChunk.data));
        } else {
            rawData = idatChunks.data;
        }

        rawData = this.decompressImageData(rawData);

        rawData = this.unfilter(rawData);

        return rawData;
    }

    /**
     * Get the pixel data from the image.
     * @returns {number[][]} The pixel data.
     */
    public getPixels(): number[][] {

        const imageData = this.getImageData(),
            pixelData: number[][] = [];

        let currentIndex = 0;

        let PLTE = this.chunks.get('PLTE') as PLTE;

        const alpha = (this.chunks.get('tRNS') as tRNS | undefined)?.getAlpha(this.colorType),
            opaque = 2 ** this.bitDepth - 1;

        for (let y = 1; y <= this.height; y++) {
            // Each scanline starts on a byte boundary
            currentIndex = (y - 1) * this.rowBytes * 8;

            for (let x = 1; x <= this.width; x++) {

                let data: number[] = [];

                if (this.colorType === ColorType.Grayscale) {

                    data = [readBitsBE(imageData, currentIndex, this.bitDepth)];

                    if (alpha) {
                        //  pixels become [gray, alpha] when alpha 0 where the sample equals the tRNS key and full opaque otherwise.
                        data.push(data[0] === alpha[0] ? 0 : opaque);
                    }

                    currentIndex += this.bitDepth;

                } else if (this.colorType === ColorType.Truecolor) {

                    data = [
                        readBitsBE(imageData, currentIndex, this.bitDepth),
                        readBitsBE(imageData, currentIndex + this.bitDepth, this.bitDepth),
                        readBitsBE(imageData, currentIndex + (this.bitDepth * 2), this.bitDepth),
                    ];

                    if (alpha) {
                        // pixels become [r, g, b, alpha], transparent only when all three samples match the key.
                        data.push(data.every((sample, i) => sample === alpha[i]) ? 0 : opaque)
                    }

                    currentIndex += (this.bitDepth * 3);

                } else if (this.colorType === ColorType.IndexedColor) {

                    const index = readBitsBE(imageData, currentIndex, this.bitDepth),
                        rgb = PLTE.pallete.get(index);

                    if (!rgb) throw new Error('Invalid image data');

                    data = [...rgb];

                    if (alpha) {
                        // alpha per palette index (0–255), with indices past the end of the tRNS opaque
                        data.push(alpha[index] ?? 255);
                    }

                    currentIndex += this.bitDepth;

                } else if (this.colorType === ColorType.GrayscaleWithAlpha) {

                    data = [
                        readBitsBE(imageData, currentIndex, this.bitDepth),
                        readBitsBE(imageData, currentIndex + this.bitDepth, this.bitDepth)
                    ];

                    currentIndex += (this.bitDepth * 2);

                } else if (this.colorType === ColorType.TruecolorWithAlpha) {

                    data = [
                        readBitsBE(imageData, currentIndex, this.bitDepth),
                        readBitsBE(imageData, currentIndex + this.bitDepth, this.bitDepth),
                        readBitsBE(imageData, currentIndex + (this.bitDepth * 2), this.bitDepth),
                        readBitsBE(imageData, currentIndex + (this.bitDepth * 3), this.bitDepth),
                    ];

                    currentIndex += (this.bitDepth * 4);

                }

                pixelData.push(data);
            }
        }

        return pixelData;
    }

    public writeDataFile(filename: string) {
        const data = {
            width: this.width,
            height: this.height,
            maxValue: this.colorType === ColorType.IndexedColor ? 255 : 2 ** this.bitDepth - 1,
            pixels: this.getPixels()
        };
        fs.writeFileSync(filename, JSON.stringify(data));
    }
}

let png = new PNG('test_files/IMG_1655.PNG');

png.writeDataFile('test_files/test.json');