import Chunk from "./index.js";

export default class IHDR extends Chunk {
    constructor(buffer: Buffer) {
        super(buffer);
    }
}