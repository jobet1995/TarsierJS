// Platform-neutral default password hasher backed by Web Crypto PBKDF2.
import { encodeUtf8, fromHex, randomBytes, toHex } from '../internal/bytes.js';
import type { PasswordHasher } from './session-types.js';

interface SubtleCryptoLike {
  importKey(
    format: 'raw',
    keyData: Uint8Array,
    algorithm: { readonly name: string },
    extractable: boolean,
    keyUsages: readonly string[],
  ): Promise<unknown>;
  deriveBits(
    algorithm: {
      readonly name: string;
      readonly salt: Uint8Array;
      readonly iterations: number;
      readonly hash: string;
    },
    baseKey: unknown,
    length: number,
  ): Promise<ArrayBuffer>;
}

function getSubtleCrypto(): SubtleCryptoLike | undefined {
  const globalObject = globalThis as unknown as {
    crypto?: { readonly subtle?: SubtleCryptoLike };
  };
  return globalObject.crypto?.subtle;
}

const HASH_PREFIX = 'pbkdf2-sha256';
const ITERATIONS = 100_000;
const SALT_BYTES = 16;
const DERIVED_KEY_BYTES = 32;

async function deriveBits(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> {
  const subtle = getSubtleCrypto();
  if (subtle === undefined) {
    throw new Error(
      '@tarsierjs/auth: the default password hasher requires Web Crypto (crypto.subtle).',
    );
  }
  const key = await subtle.importKey('raw', encodeUtf8(password), { name: 'PBKDF2' }, false, [
    'deriveBits',
  ]);
  const bits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    key,
    DERIVED_KEY_BYTES * 8,
  );
  return new Uint8Array(bits);
}

function constantTimeEqual(first: Uint8Array, second: Uint8Array): boolean {
  if (first.length !== second.length) return false;
  let difference = 0;
  for (let index = 0; index < first.length; index += 1) {
    difference |= (first[index] ?? 0) ^ (second[index] ?? 0);
  }
  return difference === 0;
}

/** Default password hasher used when `AuthOptions.hasher` is omitted. */
export const defaultPasswordHasher: PasswordHasher = {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(SALT_BYTES);
    const derived = await deriveBits(password, salt, ITERATIONS);
    return `${HASH_PREFIX}$${ITERATIONS}$${toHex(salt)}$${toHex(derived)}`;
  },

  async verify(password: string, hash: string): Promise<boolean> {
    const parts = hash.split('$');
    if (parts.length !== 4) return false;
    const [prefix, iterationsRaw, saltHex, expectedHex] = parts;
    if (
      prefix !== HASH_PREFIX ||
      iterationsRaw === undefined ||
      saltHex === undefined ||
      expectedHex === undefined
    ) {
      return false;
    }
    const iterations = Number(iterationsRaw);
    if (!Number.isInteger(iterations) || iterations <= 0 || iterations > 10_000_000) {
      return false;
    }
    const salt = fromHex(saltHex);
    const expected = fromHex(expectedHex);
    if (salt === null || expected === null || salt.length === 0 || expected.length === 0) {
      return false;
    }
    try {
      const actual = await deriveBits(password, salt, iterations);
      return constantTimeEqual(actual, expected);
    } catch {
      return false;
    }
  },
};
