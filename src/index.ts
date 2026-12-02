import fs from 'fs';
import { createChunk, IHDR, PLTE, Chunk, TYPES } from './chunks/index.js';

const PNG_SIGNATURE: number[] = [137, 80, 78, 71, 13, 10, 26, 10];

class PNG {

    private buffer: Buffer;
    private currentIndex: number = 0;
    private chunks: Map<string, Chunk | IHDR> = new Map();

    constructor(filepath: string) {
        if (!fs.existsSync(filepath)) throw new Error(`File "${filepath}" not found`);

        this.buffer = fs.readFileSync(filepath);

        if (!this.verifySignature()) throw new Error(`"${filepath}" is not a PNG file`);

        this.parseChunks();

        if (!this.validateChunks()) throw new Error(`"${filepath}" is not a valid PNG file`)
    }

    private parseChunks() {

        for (; this.currentIndex < this.buffer.length;) {
            let chunk = Chunk.from(this.buffer, this.currentIndex);

            if (TYPES.includes(chunk.type)) {
                chunk = createChunk(chunk.type, this.buffer, this.currentIndex);
            }

            this.currentIndex += chunk.length;
            this.chunks.set(chunk.type, chunk);
        }
    }

    private validateChunks() {
        //   Validate Critical Chunks

        let IHDR = this.chunks.get('IHDR') as IHDR | undefined;

        if (
            !IHDR ||
            (IHDR.colorType == 3 && !this.chunks.get('PLTE')) ||
            (IHDR.width <= 0 || IHDR.height <= 0) ||
            !this.chunks.get('IDAT') ||
            !this.chunks.get('IEND')
        ) {
            return false;
        }

        console.log((this.chunks.get('PLTE')?.length || 0) / 3);
        console.log(IHDR.bitDepth);

        return true;
    }

    private verifySignature() {
        for (; this.currentIndex < 8; this.currentIndex++) {
            const element = this.buffer.at(this.currentIndex);

            if (element !== PNG_SIGNATURE[this.currentIndex]) {
                return false;
            }
        }

        return true;
    }
}

let png = new PNG('test.png');