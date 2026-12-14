const encoder = new TextEncoder();

/** 32-bit FNV-1a hash of a UTF-8 string: the portable tie-break shared with the Python reference. */
export function fnv1a(text: string): number {
  let h = 0x811c9dc5;
  for (const b of encoder.encode(text)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h;
}
