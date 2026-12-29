// PKCE (RFC 7636) verifier and S256 challenge helpers.
import { base64UrlEncode, encodeUtf8, randomBytes } from '../internal/bytes.js';
import { sha256 } from '../internal/sha256.js';

/** Creates a 43-character base64url code verifier from 32 random bytes. */
export function createCodeVerifier(): string {
  return base64UrlEncode(randomBytes(32));
}

/** Creates the S256 code challenge for a verifier. */
export function createCodeChallenge(verifier: string): string {
  return base64UrlEncode(sha256(encodeUtf8(verifier)));
}
