import fs from 'fs';
import { createChunk, Chunk, IHDR } from './chunks/index.js';
import { ColorType } from './types.js';

const PNG_SIGNATURE: number[] = [137, 80, 78, 71, 13, 10, 26, 10];

class PNG {

    private buffer: Buffer;
    private currentIndex: number = 0;
    private chunks: Map<string, Chunk | Chunk[]> = new Map();

    constructor(filepath: string) {
        if (!fs.existsSync(filepath)) throw new Error(`File "${filepath}" not found`);

        this.buffer = fs.readFileSync(filepath);

        if (!this.verifySignature()) throw new Error(`"${filepath}" is not a PNG file`);

        this.parseChunks();

        if (!this.validateChunks()) throw new Error(`"${filepath}" is not a valid PNG file`)
    }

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

    private validateChunks() {
        //   Validate Critical Chunks

        let IHDR = this.chunks.get('IHDR') as IHDR | undefined;

        if (
            !IHDR ||
            (IHDR.colorType == 3 && !this.chunks.get('PLTE')) ||
            !this.chunks.get('IDAT') ||
            !this.chunks.get('IEND')
        ) {
            return false;
        }

        console.log((this.chunks.get('IHDR') as IHDR));
        console.log((this.chunks.get('IDAT') as Chunk[])[0]?.dataSize);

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

let png = new PNG('multi_idat.png');