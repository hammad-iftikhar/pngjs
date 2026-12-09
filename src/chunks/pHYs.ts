import Chunk from "./Chunk.js";

export default class pHYs extends Chunk {

    public pixelPerUnitX: number;
    public pixelPerUnitY: number;
    public unitType: number;

    constructor(buffer: Buffer) {
        super(buffer);

        let currentIndex = 0;

        this.pixelPerUnitX = this.data.readUint32BE(currentIndex);
        currentIndex += 4;

        this.pixelPerUnitY = this.data.readUint32BE(currentIndex);
        currentIndex += 4;

        this.unitType = this.data.readUint8(currentIndex);
        currentIndex += 1;
    }

    override print() {
        super.print();
        console.log(`Width: `, this.pixelPerUnitX);
        console.log(`Height: `, this.pixelPerUnitY);
        console.log(`Unit Type: `, this.unitType);
    }
}