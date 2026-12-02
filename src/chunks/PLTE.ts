import Chunk from "./Chunk.js";

export default class PLTE extends Chunk {

    constructor(buffer: Buffer) {
        super(buffer);

        if (!this.validate()) throw new Error("Invalid PLTE chunk");
    }

    private validate() {
        if (this.dataSize % 3 !== 0) return false;

        return true;
    }
}