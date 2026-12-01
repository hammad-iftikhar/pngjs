import fs from 'fs';

let buffer = fs.readFileSync('test.png');

for (let i = 0; i < 8; i++) {
    const element = buffer.readInt8(i);
    console.log(element);
}