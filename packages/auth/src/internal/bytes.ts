// Platform-neutral byte/encoding helpers used by the auth primitives.

interface CryptoProvider {
  getRandomValues?: (array: Uint8Array) => Uint8Array;
}

export function getCryptoProvider(): CryptoProvider | undefined {
  const globalObject = globalThis as unknown as { crypto?: CryptoProvider };
  return globalObject.crypto;
}

export function encodeUtf8(value: string): Uint8Array {
  const bytes: number[] = [];
  for (let index = 0; index < value.length; index += 1) {
    let codePoint = value.charCodeAt(index);
    if (codePoint >= 0xd800 && codePoint <= 0xdbff && index + 1 < value.length) {
      const next = value.charCodeAt(index + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        codePoint = 0x10000 + ((codePoint - 0xd800) << 10) + (next - 0xdc00);
        index += 1;
      }
    }
    if (codePoint >= 0xd800 && codePoint <= 0xdfff) {
      codePoint = 0xfffd;
    }
    if (codePoint < 0x80) {
      bytes.push(codePoint);
    } else if (codePoint < 0x800) {
      bytes.push(0xc0 | (codePoint >> 6), 0x80 | (codePoint & 0x3f));
    } else if (codePoint < 0x10000) {
      bytes.push(
        0xe0 | (codePoint >> 12),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f),
      );
    } else {
      bytes.push(
        0xf0 | (codePoint >> 18),
        0x80 | ((codePoint >> 12) & 0x3f),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f),
      );
    }
  }
  return new Uint8Array(bytes);
}

const HEX_ALPHABET = '0123456789abcdef';

export function toHex(bytes: Uint8Array): string {
  let output = '';
  for (let index = 0; index < bytes.length; index += 1) {
    const byte = bytes[index] ?? 0;
    output += HEX_ALPHABET.charAt(byte >>> 4) + HEX_ALPHABET.charAt(byte & 0x0f);
  }
  return output;
}

function hexDigit(code: number): number {
  if (code >= 48 && code <= 57) return code - 48;
  if (code >= 97 && code <= 102) return code - 87;
  if (code >= 65 && code <= 70) return code - 55;
  return -1;
}

export function fromHex(value: string): Uint8Array | null {
  if (value.length % 2 !== 0) return null;
  const output = new Uint8Array(value.length / 2);
  for (let index = 0; index < output.length; index += 1) {
    const high = hexDigit(value.charCodeAt(index * 2));
    const low = hexDigit(value.charCodeAt(index * 2 + 1));
    if (high < 0 || low < 0) return null;
    output[index] = (high << 4) | low;
  }
  return output;
}

const BASE64URL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function base64UrlEncode(bytes: Uint8Array): string {
  let output = '';
  for (let index = 0; index < bytes.length; index += 3) {
    const first = bytes[index] ?? 0;
    const second = bytes[index + 1];
    const third = bytes[index + 2];
    output += BASE64URL_ALPHABET.charAt(first >>> 2);
    output += BASE64URL_ALPHABET.charAt(((first & 0x03) << 4) | ((second ?? 0) >>> 4));
    if (second !== undefined) {
      output += BASE64URL_ALPHABET.charAt(((second & 0x0f) << 2) | ((third ?? 0) >>> 6));
    }
    if (third !== undefined) {
      output += BASE64URL_ALPHABET.charAt(third & 0x3f);
    }
  }
  return output;
}

export function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(Math.max(0, Math.trunc(length)));
  const cryptoProvider = getCryptoProvider();
  if (cryptoProvider !== undefined && typeof cryptoProvider.getRandomValues === 'function') {
    cryptoProvider.getRandomValues(bytes);
    return bytes;
  }
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Math.floor(Math.random() * 256);
  }
  return bytes;
}
