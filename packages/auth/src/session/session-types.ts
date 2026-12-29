// Public session and authentication types.

/** An authenticated user session. */
export interface Session {
  readonly id: string;
  readonly userId: string;
  /** Expiry as a Unix timestamp in milliseconds. */
  readonly expiresAt: number;
}

/** Storage for sessions (database, Redis, signed cookies, ...). */
export interface SessionStore {
  get(id: string): Promise<Session | null>;
  create(userId: string): Promise<Session>;
  destroy(id: string): Promise<void>;
}

/** Password hashing implementation (scrypt, argon2, bcrypt, ...). */
export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(password: string, hash: string): Promise<boolean>;
}

/** Options for `createAuth`. */
export interface AuthOptions {
  readonly sessions: SessionStore;
  /** Defaults to a platform-neutral scrypt-based hasher once implemented. */
  readonly hasher?: PasswordHasher;
  /** Session lifetime in seconds. */
  readonly sessionMaxAgeSeconds?: number;
}

/** Authentication controller bound to one or more session stores. */
export interface Auth {
  /** Starts a session for `userId`. */
  login(userId: string): Promise<Session>;
  /** Returns the active session for `sessionId`, or `null`. */
  session(sessionId: string | undefined): Promise<Session | null>;
  /** Ends a session. */
  logout(sessionId: string): Promise<void>;
  hashPassword(password: string): Promise<string>;
  verifyPassword(password: string, hash: string): Promise<boolean>;
}
