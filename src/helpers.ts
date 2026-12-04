export function readBitsBE(buffer: Buffer, bitOffset: number, bitLength: number) {
    if (bitLength < 1 || bitLength > 32) {
        throw new RangeError('bitLength must be between 1 and 32');
    }

    let result = 0;

    for (let i = 0; i < bitLength; i++) {
        const currentBit = bitOffset + i;
        const byteIndex = currentBit >> 3;        // Equivalent to Math.floor(currentBit / 8)
        const bitInByte = 7 - (currentBit & 7);   // MSB is bit 7, LSB is bit 0

        if (byteIndex >= buffer.length) {
            throw new RangeError('Out of bounds');
        }

        // Extract the single bit and shift it into the result
        const bit = (buffer[byteIndex]! >> bitInByte) & 1;
        result = (result << 1) | bit;
    }

    return result;
}

interface Index {
    x: number
    y: number
}

export class Indexer {

    private maxY: number;

    constructor(maxY: number) {
        this.maxY = maxY;
    }

    pack(x: number, y: number): number {
        return x * (this.maxY + 1) + y
    }

    unpack(index: number): Index {
        return {
            x: Math.floor(index / (this.maxY + 1)),
            y: index % (this.maxY + 1)
        }
    }
}