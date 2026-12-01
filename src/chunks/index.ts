import { crc32 } from "node:zlib";

export default class Chunk {

    private buffer: Buffer;
    private type: string;
    private data: Buffer;
    public static SIZE = {
        length: 4,
        type: 4,
        crc: 4
    };

    public static calculateLength(chunkDataSize: number): number {
        return this.SIZE.length + this.SIZE.type + chunkDataSize + this.SIZE.crc;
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

    print() {
        console.log(`Chunk: `, this.buffer);
        console.log(`Chunk Type: ${this.type}`)
        console.log("Chunk Data: ", this.data);
    }
}