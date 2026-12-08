import Chunk from "./Chunk.js";

export default class PLTE extends Chunk {

    public pallete: Map<number, number[]> = new Map();

    constructor(buffer: Buffer) {
        super(buffer);

        if (!this.validate()) throw new Error("Invalid PLTE chunk");

        this.createPallete();
    }

    private validate() {
        if (this.dataSize % 3 !== 0) return false;

        return true;
    }

    private createPallete() {
        let currentIndex = 0,
            i = 0;

        for (; currentIndex < this.data.length; currentIndex += 3) {
            this.pallete.set(i, [
                this.data.readUInt8(currentIndex),
                this.data.readUint8(currentIndex + 1),
                this.data.readUint8(currentIndex + 2)
            ]);
            i++;
        }
    }
}