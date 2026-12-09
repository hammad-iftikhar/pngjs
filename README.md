# pngjs

A PNG parser written from scratch in TypeScript, with no dependencies.

## Why

I've been leaning on AI a lot, and my brain got rusty. This project is my way of de-rusting it: reading the [PNG spec](https://www.w3.org/TR/png/) and working through the bytes myself.

It is a learning project, not a library you should use.

## Status

- [x] Verify the PNG signature
- [x] Parse chunks and check their CRC
- [x] IHDR (dimensions, bit depth, color type, interlace method)
- [x] PLTE (palette lookup for indexed color)
- [x] IDAT (concatenate multiple chunks, inflate, unfilter all five filter types)
- [x] Read pixels for every color type and bit depth via `getPixels()`
- [x] Check that the critical chunks (IHDR, IDAT, IEND, and PLTE for indexed color) are present
- [ ] Adam7 interlacing (interlaced files throw)
- [ ] Validate bit depth against color type
- [ ] Ancillary chunks (tRNS, gAMA, ...) are read but not interpreted

## How it works

`src/index.ts` holds the `PNG` class. Its constructor reads the file, verifies the signature, splits it into chunks and copies the IHDR fields onto the instance.

`getPixels()` joins the IDAT chunks, inflates them with Node's `zlib`, reverses the scanline filters, and returns a `Map` from a packed `(x, y)` index to the pixel's samples. Indexed-color pixels come back as the RGB triple from the palette.

```
src/
  index.ts       PNG class: signature, chunks, inflate, unfilter, getPixels
  chunks/        Chunk (length, type, data, CRC) plus IHDR and PLTE subclasses
  helpers.ts     readBitsBE for sub-byte samples, Indexer for packing (x, y)
  types.ts       ColorType, InterlaceMethod, FilterType enums
  constants.ts   channels and allowed bit depths per color type
```

## Run

```sh
npm install
npm run run
```

This compiles with `tsc` and parses `test2.png` in the project root. It prints nothing on success; a bad file throws. To try another image, change the path at the bottom of `src/index.ts`.

There are no tests yet.
