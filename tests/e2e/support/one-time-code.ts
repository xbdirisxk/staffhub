import { createHmac } from "node:crypto";

// Works out the 6-digit code an authenticator app would show for a key, the
// same way the app does (the TOTP standard, RFC 6238: a new code every 30
// seconds). The tests use it in place of a phone.

const BASE32_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const STEP_SECONDS = 30;

export function oneTimeCode(key: string, atMs: number = Date.now()): string {
  const counter = Math.floor(atMs / 1000 / STEP_SECONDS);
  const counterBytes = Buffer.alloc(8);
  counterBytes.writeBigUInt64BE(BigInt(counter));

  const hash = createHmac("sha1", decodeBase32(key))
    .update(counterBytes)
    .digest();

  // The standard picks four bytes of the hash, starting at a place the last
  // byte names, and keeps the last six digits.
  const start = hash[hash.length - 1] & 0x0f;
  const number = hash.readUInt32BE(start) & 0x7fffffff;
  return String(number % 1_000_000).padStart(6, "0");
}

// How long until the current code changes.
export function msUntilNextCode(atMs: number = Date.now()): number {
  const stepMs = STEP_SECONDS * 1000;
  return stepMs - (atMs % stepMs);
}

function decodeBase32(text: string): Buffer {
  const letters = text.toUpperCase().replace(/[^A-Z2-7]/g, "");
  const bytes: number[] = [];
  let bits = 0;
  let value = 0;

  for (const letter of letters) {
    value = (value << 5) | BASE32_LETTERS.indexOf(letter);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((value >> bits) & 0xff);
    }
  }

  return Buffer.from(bytes);
}
