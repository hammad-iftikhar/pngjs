# pngjs

A PNG parser written from scratch in TypeScript, with no dependencies.

## Why

I've been leaning on AI a lot, and my brain got rusty. This project is my way of de-rusting it: reading the [PNG spec](https://www.w3.org/TR/png/) and working through the bytes myself.

It is a learning project, not a library you should use.

## Status

- [x] Verify the PNG signature
- [x] Parse chunks and check their CRC
- [x] IHDR
- [ ] PLTE
- [ ] IDAT (decompress, unfilter)
- [ ] IEND and ancillary chunks

## Run

```sh
npm install
npm run run
```

This parses `test.png` in the project root.
