import Chunk from "./Chunk.js";
import IHDR from "./IHDR.js";
import PLTE from "./PLTE.js";
import iTXt from "./iTXt.js";
import pHYs from "./pHYs.js";
import tRNS from "./tRNS.js";
import zTXt from "./zTXt.js";
import tEXt from "./tEXt.js";

const registry: Record<string, new (buffer: Buffer) => Chunk> = { IHDR, PLTE, iTXt, pHYs, tRNS, zTXt, tEXt };

export default function createChunk(buffer: Buffer, index: number): Chunk {
    const { length, type, crc } = Chunk.SIZE;
    const dataSize = buffer.readUInt32BE(index);
    const name = buffer.toString("utf8", index + length, index + length + type);
    const Cls = registry[name] ?? Chunk;
    return new Cls(buffer.subarray(index, index + length + type + dataSize + crc));
}
