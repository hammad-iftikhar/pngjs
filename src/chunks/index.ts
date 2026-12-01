import { crc32 } from "node:zlib";

export default class Chunk {

    protected buffer: Buffer;
    protected type: string;
    protected data: Buffer;
    public static SIZE = {
        length: 4,
        type: 4,
        crc: 4
    };

    private static calculateLength(chunkDataSize: number): number {
        return this.SIZE.length + this.SIZE.type + chunkDataSize + this.SIZE.crc;
    }

    public static from<T extends typeof Chunk>(this: T, buffer: Buffer, index: number): InstanceType<T> {
        let chunkDataSize = buffer.readInt32BE(index);

        let chunkLength = this.calculateLength(chunkDataSize);

        return new this(buffer.subarray(index, index + chunkLength)) as InstanceType<T>;
    }

    private checkCRC32() {
        const calculated = crc32(this.buffer.subarray(Chunk.SIZE.length, -Chunk.SIZE.crc));
        const found = this.buffer.subarray(-Chunk.SIZE.crc).readUInt32BE();

        if (calculated !== found) throw new Error("Invalid chunk");
    }

    constructor(buffer: Buffer) {

        this.buffer = buffer;

        this.checkCRC32();

        let currentIndex = Chunk.SIZE.length;

        this.type = buffer.subarray(currentIndex, currentIndex + Chunk.SIZE.type).toString();

        currentIndex += Chunk.SIZE.type;

        this.data = buffer.subarray(currentIndex, buffer.length - Chunk.SIZE.crc);
    }

    get length(): number {
        return Chunk.calculateLength(this.data.length);
    }

    print(): void {
        console.log(`Chunk: `, this.buffer);
        console.log(`Chunk Type: ${this.type}`)
        console.log("Chunk Data: ", this.data);
    }
}