import { stringUntilNull } from "../helpers.js";
import ZText from "./ZText.js";

export default class iTXt extends ZText {

    public keyword: string = "";
    public languageTag: string = "";
    public translatedKeyword: string = "";
    public text: string = "";

    constructor(buffer: Buffer) {
        super(buffer);

        let currentIndex = 0;

        let result = stringUntilNull(this.data, currentIndex, 'latin1');

        this.keyword = result.text;
        currentIndex = ++result.index;

        const compressionFlag = this.data.at(currentIndex)!;
        currentIndex++;

        const compressionMethod = this.data.at(currentIndex)!;
        currentIndex++;

        result = stringUntilNull(this.data, currentIndex);

        this.languageTag = result.text;
        currentIndex = ++result.index;

        result = stringUntilNull(this.data, currentIndex);

        this.translatedKeyword = result.text;
        currentIndex = ++result.index;

        if (compressionFlag == 1) {
            this.text = this.decompress(compressionMethod, this.data.subarray(currentIndex));
        } else {
            result = stringUntilNull(this.data, currentIndex);
            this.text = result.text;
        }
    }

    override print() {
        super.print();
        console.log(`Keyword: ${this.keyword}`);
        console.log(`Language Tag: ${this.languageTag}`);
        console.log(`Translated Keyword: ${this.translatedKeyword}`);
        console.log(`Text: ${this.text}`);
    }
}