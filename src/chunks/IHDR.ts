import Chunk from "./Chunk.js";

export default class IHDR extends Chunk {

    public width: number;
    public height: number;
    public bitDepth: number;
    public colorType: number;
    public compressionMethod: number;
    public filterMethod: number;
    public interlaceMethod: number;

    constructor(buffer: Buffer) {
        super(buffer);

        let index = 0;

        this.width = this.data.readUInt32BE(index);
        index += 4;
        this.height = this.data.readUInt32BE(index);
        index += 4;
        this.bitDepth = this.data.readInt8(index);
        index += 1;
        this.colorType = this.data.readInt8(index);
        index += 1;
        this.compressionMethod = this.data.readInt8(index);
        index += 1;
        this.filterMethod = this.data.readInt8(index);
        index += 1;
        this.interlaceMethod = this.data.readInt8(index);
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
        console.log(`Width: `, this.width);
        console.log(`Height: `, this.height);
        console.log(`Bit Depth: `, this.bitDepth);
        console.log(`Color Type: `, this.colorType);
        console.log(`Compression Method: `, this.compressionMethod);
        console.log(`Filter Method: `, this.filterMethod);
        console.log(`Interlace Method: `, this.interlaceMethod);
        super.print();
    }
}