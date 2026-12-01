import fs from 'fs';

class PNG {

    private buffer: Buffer;
    private PNGSignature: number[] = [137, 80, 78, 71, 13, 10, 26, 10];

    constructor(filepath: string) {
        if (!fs.existsSync(filepath)) throw new Error(`File "${filepath}" not found`);

        this.buffer = fs.readFileSync(filepath);

        if (!this.verifySignature()) throw new Error(`"${filepath}" is not a PNG file`);
    }

    private verifySignature() {
        for (let i = 0; i < 8; i++) {
            const element = this.buffer.at(i);

            if (element !== this.PNGSignature[i]) {
                return false;
            }
        }

        return true;
    }
}

let png = new PNG('test.png');