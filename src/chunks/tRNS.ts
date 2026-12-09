import { ColorType } from "../types.js";
import Chunk from "./Chunk.js";

export default class tRNS extends Chunk {

    public getAlpha(colorType: ColorType): false | number[] {

        if (colorType === ColorType.IndexedColor) {

            return [...this.data];
        } else if (colorType === ColorType.Truecolor) {
            return [
                this.data.readUint16BE(0),
                this.data.readUint16BE(2),
                this.data.readUint16BE(4)
            ];
        } else if (colorType === ColorType.Grayscale) {
            return [this.data.readUint16BE(0)];
        } else {
            return false;
        }
    }
}