import fs from 'fs';
import { createChunk, Chunk, IHDR } from './chunks/index.js';
import { ColorType, InterlaceMethod } from './types.js';
import { Indexer, readBitsBE } from './helpers.js';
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

        return rawData;
    }


    public getPixels(): Map<number, number[]> {

        const imageData = this.getImageData(),
            pixelData = new Map<number, number[]>();

        let currentIndex = 0;

        const indexer = new Indexer(this.height);

        for (let y = 1; y <= this.width; y++) {
            for (let x = 1; x <= this.height; x++) {

                let data: number[] = [];

                if (this.colorType === ColorType.Grayscale) {
                    data = [readBitsBE(imageData, currentIndex, this.bitDepth)];
                    currentIndex += this.bitDepth;
                } else if (this.colorType === ColorType.Truecolor) {
                    data = [
                        readBitsBE(imageData, currentIndex, this.bitDepth),
                        readBitsBE(imageData, currentIndex + this.bitDepth, this.bitDepth),
                        readBitsBE(imageData, currentIndex + (this.bitDepth * 2), this.bitDepth),
                    ];
                    currentIndex += (this.bitDepth * 3);
                } else if (this.colorType === ColorType.IndexedColor) {
                    // Unimplemented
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

                pixelData.set(indexer.pack(x, y), data);
            }
        }

        return pixelData;
    }
}

let png = new PNG('multi_idat.png');

console.log(png.getPixels().size);