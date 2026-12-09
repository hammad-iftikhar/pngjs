import { stringUntilNull } from "../helpers.js";
import { TextCompressionMethod } from '../types.js';
import ZText from './ZText.js';

export default class zTXt extends ZText {

    public keyword: string = "";
    public text: string = "";

    constructor(buffer: Buffer) {
        super(buffer);

        let currentIndex = 0;

        let result = stringUntilNull(this.data, currentIndex, 'latin1');

        this.keyword = result.text;
        currentIndex = ++result.index;

        const compressionMethod = this.data.at(currentIndex)! as TextCompressionMethod;
        currentIndex++;

        this.text = this.decompress(compressionMethod, this.data.subarray(currentIndex), 'latin1');
    }

    override print() {
        super.print();
        console.log(`Keyword: ${this.keyword}`);
        console.log(`Text: ${this.text}`);
    }
}