// Markdown <-> URL-safe string: UTF-8 → raw DEFLATE → base64url (no padding).

const FORMAT: CompressionFormat = 'deflate-raw';
/** Upper bound on decompressed size, guards against decompression bombs. */
const MAX_DECODED_BYTES = 16 * 1024 * 1024;

async function pipe(bytes: Uint8Array, transform: TransformStream<BufferSource, Uint8Array>, limit = Infinity): Promise<Uint8Array> {
  const reader = new Blob([bytes as BlobPart]).stream().pipeThrough(transform).getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      throw new Error('Document exceeds maximum size');
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    bin += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]*$/.test(s)) throw new Error('Invalid characters in encoded document');
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/** Compresses Markdown into a URL-safe string. */
export async function encode(md: string): Promise<string> {
  const compressed = await pipe(new TextEncoder().encode(md), new CompressionStream(FORMAT));
  return toBase64Url(compressed);
}

/** Inverse of {@link encode}. Throws on malformed input. */
export async function decode(s: string): Promise<string> {
  const raw = await pipe(fromBase64Url(s), new DecompressionStream(FORMAT), MAX_DECODED_BYTES);
  return new TextDecoder('utf-8', { fatal: true }).decode(raw);
}
