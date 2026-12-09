import { stringUntilNull } from "../helpers.js";
import Chunk from "./Chunk.js";

export default class iTXt extends Chunk {

    public keyword: string = "";
    public compressionFlag: number;
    public compressionMethod: number;
    public languageTag: string = "";
    public translatedKeyword: string = "";
    public text: string = "";

    constructor(buffer: Buffer) {
        super(buffer);

        let currentIndex = 0;

        let result = stringUntilNull(this.data, currentIndex);

        this.keyword = result.text;
        currentIndex = ++result.index;

        this.compressionFlag = this.data.at(currentIndex)!;
        currentIndex++;

        this.compressionMethod = this.data.at(currentIndex)!;
        currentIndex++;

        result = stringUntilNull(this.data, currentIndex);

        this.languageTag = result.text;
        currentIndex = ++result.index;

        result = stringUntilNull(this.data, currentIndex);

        this.translatedKeyword = result.text;
        currentIndex = ++result.index;

        result = stringUntilNull(this.data, currentIndex);

        this.text = result.text;
        currentIndex = result.index;
    }

    override print() {
        super.print();
        console.log(`Keyword: ${this.keyword}`);
        console.log(`Compression Flag: ${this.compressionFlag}`);
        console.log(`Compression Method: ${this.compressionMethod}`);
        console.log(`Language Tag: ${this.languageTag}`);
        console.log(`Translated Keyword: ${this.translatedKeyword}`);
        console.log(`Text: ${this.text}`);
    }
}