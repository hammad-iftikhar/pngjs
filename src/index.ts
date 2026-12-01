import fs from 'fs';
import Chunk from './chunks/index.js';

const PNG_SIGNATURE: number[] = [137, 80, 78, 71, 13, 10, 26, 10];

class PNG {

    private buffer: Buffer;
    private currentIndex: number = 0;

    constructor(filepath: string) {
        if (!fs.existsSync(filepath)) throw new Error(`File "${filepath}" not found`);

        this.buffer = fs.readFileSync(filepath);

        if (!this.verifySignature()) throw new Error(`"${filepath}" is not a PNG file`);

        let chunkDataSize = this.buffer.readInt32BE(this.currentIndex);

        let chunkLength = Chunk.calculateLength(chunkDataSize);

        let chunk = new Chunk(this.buffer.subarray(this.currentIndex, this.currentIndex + chunkLength));

        this.currentIndex += chunkLength;

        chunk.print();

        console.log(this.currentIndex);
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