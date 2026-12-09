import zlib from 'node:zlib';
import Chunk from "./Chunk.js";
import { TextCompressionMethod } from '../types.js';

export default class ZText extends Chunk {

    protected decompress(compressionMethod: TextCompressionMethod, data: Buffer, encoding: BufferEncoding = 'utf-8'): string {
        if (compressionMethod == TextCompressionMethod.Deflate) {
            return zlib.inflateSync(data).toString(encoding);
        }

        throw new Error(`${this.constructor.name}: Unsupported compression method`);
    }
}