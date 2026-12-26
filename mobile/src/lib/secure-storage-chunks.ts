/**
 * SecureStore limits individual values on some Android/iOS releases. Supabase
 * sessions normally fit, but provider/user metadata can push one over the
 * platform limit. Store the session as bounded UTF-8-safe chunks and publish
 * the manifest last so readers never accept a half-written session.
 */
export const SECURE_VALUE_CHUNK_BYTES = 1_800;
export const SECURE_VALUE_MAX_CHUNKS = 128;

function utf8Bytes(character: string): number {
  const point = character.codePointAt(0) ?? 0;
  if (point <= 0x7f) return 1;
  if (point <= 0x7ff) return 2;
  if (point <= 0xffff) return 3;
  return 4;
}

export function splitSecureValue(
  value: string,
  maxBytes = SECURE_VALUE_CHUNK_BYTES,
): string[] {
  if (!Number.isInteger(maxBytes) || maxBytes < 4) {
    throw new RangeError('SecureStore chunk size must be an integer of at least four bytes.');
  }

  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;

  for (const character of value) {
    const bytes = utf8Bytes(character);
    if (currentBytes + bytes > maxBytes && current.length > 0) {
      chunks.push(current);
      current = '';
      currentBytes = 0;
    }
    current += character;
    currentBytes += bytes;
  }

  if (current.length > 0 || chunks.length === 0) chunks.push(current);
  if (chunks.length > SECURE_VALUE_MAX_CHUNKS) {
    throw new RangeError('The authentication session is too large for secure local storage.');
  }
  return chunks;
}

export function secureValueManifest(count: number): string {
  if (!Number.isInteger(count) || count < 1 || count > SECURE_VALUE_MAX_CHUNKS) {
    throw new RangeError('SecureStore chunk count is outside the supported range.');
  }
  return `ayahspring-v1:${count}`;
}

export function parseSecureValueManifest(value: string | null): number | null {
  if (!value) return null;
  const match = /^ayahspring-v1:(\d{1,3})$/u.exec(value);
  if (!match) return null;
  const count = Number(match[1]);
  return Number.isInteger(count) && count >= 1 && count <= SECURE_VALUE_MAX_CHUNKS
    ? count
    : null;
}
