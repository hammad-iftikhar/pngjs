import Chunk from "./Chunk.js";

export default class iTXt extends Chunk {

    public content: string;

    constructor(buffer: Buffer) {
        super(buffer);

        this.content = this.data.toString('utf-8');
    }

    override print() {
        super.print();
        console.log(`Content: `, this.content);
    }
}