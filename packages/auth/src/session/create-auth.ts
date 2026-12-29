// Authentication controller: sessions, password hashing, and expiry handling.
import { defaultPasswordHasher } from './default-hasher.js';
import type { Auth, AuthOptions, Session } from './session-types.js';

/**
 * Creates an authentication controller.
 *
 * Session persistence is delegated to the configured `SessionStore`; password
 * hashing is delegated to `hasher` (or a platform-neutral Web Crypto PBKDF2
 * default). Sessions whose `expiresAt` is at or before the current time are
 * rejected and destroyed on lookup. If `sessionMaxAgeSeconds` is provided,
 * sessions created through this controller also expire after that lifetime.
 */
export function createAuth(options: AuthOptions): Auth {
  const sessions = options.sessions;
  const hasher = options.hasher ?? defaultPasswordHasher;
  const issuedAt = new Map<string, number>();
  const maxAgeSeconds = options.sessionMaxAgeSeconds;
  const maxAgeMs =
    maxAgeSeconds !== undefined && Number.isFinite(maxAgeSeconds)
      ? Math.max(0, maxAgeSeconds) * 1000
      : undefined;

  const isExpired = (session: Session, now: number): boolean => {
    if (!Number.isFinite(session.expiresAt) || session.expiresAt <= now) return true;
    if (maxAgeMs === undefined) return false;
    const issued = issuedAt.get(session.id);
    return issued !== undefined && now >= issued + maxAgeMs;
  };

  return {
    async login(userId: string): Promise<Session> {
      const session = await sessions.create(userId);
      if (maxAgeMs !== undefined) {
        issuedAt.set(session.id, Date.now());
      }
      return session;
    },

    async session(sessionId: string | undefined): Promise<Session | null> {
      if (sessionId === undefined || sessionId.length === 0) return null;
      const session = await sessions.get(sessionId);
      if (session === null) return null;

      if (isExpired(session, Date.now())) {
        await sessions.destroy(session.id);
        issuedAt.delete(session.id);
        return null;
      }

      return session;
    },

    async logout(sessionId: string): Promise<void> {
      await sessions.destroy(sessionId);
      issuedAt.delete(sessionId);
    },

    async hashPassword(password: string): Promise<string> {
      return hasher.hash(password);
    },

    async verifyPassword(password: string, hash: string): Promise<boolean> {
      return hasher.verify(password, hash);
    },
  };
}
