import {
  createHmac,
  randomBytes,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import type { AuthClaims, UserRole } from './auth.types.js';

const SCRYPT_PREFIX = 'scrypt';

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${SCRYPT_PREFIX}:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== SCRYPT_PREFIX) {
    return false;
  }
  const [, salt, hexDigest] = parts;
  if (!salt || !hexDigest) return false;
  try {
    const derived = scryptSync(password, salt, 64);
    const expected = Buffer.from(hexDigest, 'hex');
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function fromBase64Url(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

export function signJwt(
  params: {
    sub: string;
    role: UserRole;
    type: 'access' | 'refresh';
    jti?: string;
    ttlSeconds: number;
  },
  secret: string,
): { token: string; claims: AuthClaims } {
  const nowSec = Math.floor(Date.now() / 1000);
  const claims: AuthClaims = {
    sub: params.sub,
    role: params.role,
    type: params.type,
    jti: params.jti ?? randomUUID(),
    iat: nowSec,
    exp: nowSec + params.ttlSeconds,
  };

  const headerB64 = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadB64 = toBase64Url(JSON.stringify(claims));
  const signingInput = `${headerB64}.${payloadB64}`;
  const sigB64 = createHmac('sha256', secret).update(signingInput).digest('base64url');

  return {
    token: `${signingInput}.${sigB64}`,
    claims,
  };
}

export class JwtVerificationError extends Error {
  constructor(
    readonly code: 'INVALID_TOKEN' | 'TOKEN_EXPIRED',
    message: string,
  ) {
    super(message);
  }
}

export function verifyJwt(token: string, secret: string): AuthClaims {
  const segments = token.split('.');
  if (segments.length !== 3) {
    throw new JwtVerificationError('INVALID_TOKEN', 'Malformed JWT structure');
  }

  const [headerB64, payloadB64, sigB64] = segments;
  if (!headerB64 || !payloadB64 || !sigB64) {
    throw new JwtVerificationError('INVALID_TOKEN', 'Incomplete JWT segments');
  }

  const signingInput = `${headerB64}.${payloadB64}`;
  const expectedSig = createHmac('sha256', secret).update(signingInput).digest();
  let actualSig: Buffer;
  try {
    actualSig = Buffer.from(sigB64, 'base64url');
  } catch {
    throw new JwtVerificationError('INVALID_TOKEN', 'Invalid JWT signature encoding');
  }

  if (actualSig.length !== expectedSig.length || !timingSafeEqual(actualSig, expectedSig)) {
    throw new JwtVerificationError('INVALID_TOKEN', 'JWT signature verification failed');
  }

  let claims: AuthClaims;
  try {
    const header = JSON.parse(fromBase64Url(headerB64)) as { alg?: string; typ?: string };
    if (header.alg !== 'HS256' || header.typ !== 'JWT') {
      throw new Error('Unsupported algorithm');
    }
    claims = JSON.parse(fromBase64Url(payloadB64)) as AuthClaims;
  } catch {
    throw new JwtVerificationError('INVALID_TOKEN', 'Invalid JWT payload');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof claims.exp !== 'number' || claims.exp <= nowSec) {
    throw new JwtVerificationError('TOKEN_EXPIRED', 'Token has expired');
  }

  return claims;
}

export function parseCookies(cookieHeader?: string): Record<string, string> {
  if (!cookieHeader) return {};
  const cookies: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}
