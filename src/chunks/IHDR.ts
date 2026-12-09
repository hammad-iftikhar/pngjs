import { ColorType, InterlaceMethod } from "../types.js";
import Chunk from "./Chunk.js";

export default class IHDR extends Chunk {

    public width: number;
    public height: number;
    public bitDepth: number;
    public colorType: ColorType;
    public compressionMethod: number;
    public filterMethod: number;
    public interlaceMethod: InterlaceMethod;

    constructor(buffer: Buffer) {
        super(buffer);

        let index = 0;

        this.width = this.data.readUInt32BE(index);
        index += 4;

        this.height = this.data.readUInt32BE(index);
        index += 4;

        this.bitDepth = this.data.readUInt8(index);
        index += 1;

        const colorType = this.data.readUInt8(index);
        if (!(colorType in ColorType)) throw new Error(`Invalid color type: ${colorType}`);
        this.colorType = colorType;
        index += 1;

        this.compressionMethod = this.data.readUInt8(index);
        index += 1;

        this.filterMethod = this.data.readUInt8(index);
        index += 1;

        const interlaceMethod = this.data.readUInt8(index);
        if (!(interlaceMethod in InterlaceMethod)) throw new Error(`Invalid interlace method: ${interlaceMethod}`);
        this.interlaceMethod = interlaceMethod;
        index += 1;

        if (!this.validate()) throw new Error("Invalid IHDR chunk");
    }

    private validate() {
        if (this.width <= 0 || this.height <= 0) {
            return false;
        }

        return true;
    }

    override print() {
        super.print();
        console.log(`Width: `, this.width);
        console.log(`Height: `, this.height);
        console.log(`Bit Depth: `, this.bitDepth);
        console.log(`Color Type: `, this.colorType);
        console.log(`Compression Method: `, this.compressionMethod);
        console.log(`Filter Method: `, this.filterMethod);
        console.log(`Interlace Method: `, this.interlaceMethod);
    }
}