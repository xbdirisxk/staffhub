// Supabase returns the QR code as raw SVG text behind a "data:" prefix, with
// line breaks inside it and one at the end. The Next.js <Image> refuses an
// address that ends with a line break, and a raw "#" would cut the address
// short. This turns it into a clean address that any <img> accepts.

const SUPABASE_PREFIX = "data:image/svg+xml;utf-8,";
const IMAGE_PREFIX = "data:image/svg+xml;charset=utf-8,";

export function toQrCodeImageSrc(qrCode: string): string {
  let svgPicture = qrCode;
  if (svgPicture.startsWith(SUPABASE_PREFIX)) {
    svgPicture = svgPicture.slice(SUPABASE_PREFIX.length);
  }

  // encodeURIComponent swaps every unsafe character, such as a space, a line
  // break, "<" or "#", for a safe code.
  return IMAGE_PREFIX + encodeURIComponent(svgPicture.trim());
}
