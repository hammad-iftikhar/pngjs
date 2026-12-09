import { stringUntilNull } from "../helpers.js";
import Chunk from "./Chunk.js";

export default class tEXt extends Chunk {

    public keyword: string = "";
    public text: string = "";

    constructor(buffer: Buffer) {
        super(buffer);

        let currentIndex = 0;

        let result = stringUntilNull(this.data, currentIndex, 'latin1');

        this.keyword = result.text;
        currentIndex = ++result.index;

        result = stringUntilNull(this.data, currentIndex, 'latin1');

        this.text = result.text;
        currentIndex = result.index;
    }

    override print() {
        super.print();
        console.log(`Keyword: ${this.keyword}`);
        console.log(`Text: ${this.text}`);
    }
}