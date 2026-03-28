# Drop-In Real Product Sequence

Place your licensed prerendered sequence frames here to override generated SVG frames.

Expected naming pattern:

- `airpods-0001.webp`
- `airpods-0002.webp`
- ...
- `airpods-0090.webp`

Supported extensions by fallback order:

1. `.webp`
2. `.png`
3. `.jpg`
4. `.jpeg`
5. `.avif`

If a frame is missing, the app falls back to `/public/sequence/airpods-####.svg`.
