import fs from 'fs';
import IHDR from './chunks/IHDR.js';
import Chunk from './chunks/index.js';

const PNG_SIGNATURE: number[] = [137, 80, 78, 71, 13, 10, 26, 10];

class PNG {

    private buffer: Buffer;
    private currentIndex: number = 0;
    private chunks: Map<string, Chunk> = new Map();

    constructor(filepath: string) {
        if (!fs.existsSync(filepath)) throw new Error(`File "${filepath}" not found`);

        this.buffer = fs.readFileSync(filepath);

        if (!this.verifySignature()) throw new Error(`"${filepath}" is not a PNG file`);

        this.parseChunks();
    }

    private parseChunks() {

        for (; this.currentIndex < this.buffer.length;) {
            let chunk = Chunk.from(this.buffer, this.currentIndex);

            switch (chunk.type) {
                case "IHDR":
                    chunk = IHDR.from(this.buffer, this.currentIndex);
            }

            this.currentIndex += chunk.length;
            this.chunks.set(chunk.type, chunk);
        }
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

let png = new PNG('test2.png');