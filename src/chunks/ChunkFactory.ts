import IHDR from "./IHDR.js";
import type Chunk from "./Chunk.js";
import PLTE from "./PLTE.js";

interface ChunkFactory {
    from(buffer: Buffer, index: number): Chunk;
}

const registry = {
    IHDR: IHDR,
    PLTE: PLTE,
} satisfies Record<string, ChunkFactory>;

export default function createChunk(name: string, buffer: Buffer, index: number): Chunk {
    const cls = registry[name as keyof typeof registry];
    if (!cls) throw new Error(`Unknown type: ${name}`);
    return cls.from(buffer, index);
}