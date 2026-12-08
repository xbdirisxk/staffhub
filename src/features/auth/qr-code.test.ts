import { describe, expect, test } from "vitest";

import { toQrCodeImageSrc } from "./qr-code";

// What Supabase gives back: a prefix, then the raw SVG picture, with line
// breaks inside it and one at the end.
const svgPicture =
  '<?xml version="1.0"?>\n<svg width="219" height="219">\n<rect x="12" y="12" style="fill:black;stroke:none" />\n</svg>';
const fromSupabase = `data:image/svg+xml;utf-8,${svgPicture}\n`;

const IMAGE_PREFIX = "data:image/svg+xml;charset=utf-8,";

describe("toQrCodeImageSrc", () => {
  test("gives an address that starts as an SVG image", () => {
    expect(toQrCodeImageSrc(fromSupabase).startsWith(IMAGE_PREFIX)).toBe(true);
  });

  test("leaves no space or line break anywhere in the address", () => {
    expect(toQrCodeImageSrc(fromSupabase)).not.toMatch(/\s/);
  });

  test("does not end with a line break, which the Next.js image refuses", () => {
    // The same check that next/image runs on its `src`.
    expect(toQrCodeImageSrc(fromSupabase)).not.toMatch(/[\x00-\x20]$/);
  });

  test("keeps the picture itself unchanged", () => {
    const encodedPicture = toQrCodeImageSrc(fromSupabase).slice(
      IMAGE_PREFIX.length,
    );
    expect(decodeURIComponent(encodedPicture)).toBe(svgPicture);
  });

  test("also accepts a raw SVG picture with no prefix", () => {
    const encodedPicture = toQrCodeImageSrc(`${svgPicture}\n`).slice(
      IMAGE_PREFIX.length,
    );
    expect(decodeURIComponent(encodedPicture)).toBe(svgPicture);
  });

  test("encodes a # sign, which would otherwise cut the address short", () => {
    const withHash = 'data:image/svg+xml;utf-8,<svg fill="#000"></svg>';
    expect(toQrCodeImageSrc(withHash)).not.toContain("#");
  });
});
