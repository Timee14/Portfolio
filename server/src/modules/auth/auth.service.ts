import { randomBytes } from 'node:crypto';
import { env } from '../../config/env.js';
import { AppError, UnauthorizedError } from '../../middleware/errorHandler.js';
import {
  JwtVerificationError,
  hashPassword,
  signJwt,
  timingSafeStringEqual,
  verifyJwt,
  verifyPassword,
} from './auth.crypto.js';
import { RefreshTokenStore } from './auth.store.js';
import type { AuthClaims, AuthServiceOptions } from './auth.types.js';

export class ForbiddenError extends AppError {
  constructor(message = 'Insufficient permissions for this resource') {
    super(403, 'FORBIDDEN', message);
  }
}

export class AuthNotConfiguredError extends AppError {
  constructor(message = 'Admin authentication is not configured on this server') {
    super(503, 'ADMIN_AUTH_NOT_CONFIGURED', message);
  }
}

export const REFRESH_COOKIE_NAME = 'spider_refresh_token';

export class AuthService {
  private readonly adminEmail: string;
  private readonly adminPasswordHash: string;
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  readonly accessTtlSec: number;
  readonly refreshTtlSec: number;

  constructor(
    private readonly refreshStore: RefreshTokenStore = new RefreshTokenStore(),
    options: AuthServiceOptions = {},
  ) {
    this.adminEmail = (options.adminEmail ?? env.ADMIN_EMAIL).trim().toLowerCase();

    if (options.adminPasswordHash) {
      this.adminPasswordHash = options.adminPasswordHash;
    } else if (env.ADMIN_PASSWORD_HASH.trim()) {
      this.adminPasswordHash = env.ADMIN_PASSWORD_HASH.trim();
    } else if (env.ADMIN_PASSWORD.trim()) {
      // Hash env plaintext password at boot so raw secret is never stored or compared
      this.adminPasswordHash = hashPassword(env.ADMIN_PASSWORD);
    } else {
      this.adminPasswordHash = '';
    }

    // Ephemeral process CSPRNG secrets in non-configured dev/test so zero weak literals exist
    this.accessSecret =
      options.jwtAccessSecret ??
      (env.JWT_ACCESS_SECRET.trim() || randomBytes(32).toString('hex'));
    this.refreshSecret =
      options.jwtRefreshSecret ??
      (env.JWT_REFRESH_SECRET.trim() || randomBytes(32).toString('hex'));

    this.accessTtlSec = options.accessTtlSec ?? env.JWT_ACCESS_TTL_SEC;
    this.refreshTtlSec = options.refreshTtlSec ?? env.JWT_REFRESH_TTL_SEC;
  }

  isAdminConfigured(): boolean {
    return Boolean(this.adminEmail && this.adminPasswordHash);
  }

  getModuleStatus() {
    return {
      module: 'auth',
      strategy: 'jwt-hs256-scrypt-httponly-refresh',
      publicReadAccess: true,
      adminConfigured: this.isAdminConfigured(),
      accessTtlSec: this.accessTtlSec,
      refreshTtlSec: this.refreshTtlSec,
    };
  }

  async login(email: string, password: string) {
    if (!this.isAdminConfigured()) {
      throw new AuthNotConfiguredError();
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailMatches = timingSafeStringEqual(normalizedEmail, this.adminEmail);
    const passwordMatches = verifyPassword(password, this.adminPasswordHash);

    if (!emailMatches || !passwordMatches) {
      throw new UnauthorizedError('Invalid administrator credentials');
    }

    const access = signJwt(
      {
        sub: this.adminEmail,
        role: 'admin',
        type: 'access',
        ttlSeconds: this.accessTtlSec,
      },
      this.accessSecret,
    );

    const refresh = signJwt(
      {
        sub: this.adminEmail,
        role: 'admin',
        type: 'refresh',
        ttlSeconds: this.refreshTtlSec,
      },
      this.refreshSecret,
    );

    await this.refreshStore.storeToken(refresh.claims.jti, this.adminEmail, this.refreshTtlSec);

    return {
      accessToken: access.token,
      refreshToken: refresh.token,
      expiresIn: this.accessTtlSec,
      user: {
        email: this.adminEmail,
        role: 'admin' as const,
      },
    };
  }

  async rotateRefreshToken(refreshToken: string) {
    let claims: AuthClaims;
    try {
      claims = verifyJwt(refreshToken, this.refreshSecret);
    } catch (err) {
      if (err instanceof JwtVerificationError) {
        throw new UnauthorizedError(err.message);
      }
      throw new UnauthorizedError('Invalid refresh token');
    }

    if (claims.type !== 'refresh') {
      throw new UnauthorizedError('Invalid token type for refresh');
    }

    const active = await this.refreshStore.isTokenActive(claims.jti);
    if (!active) {
      throw new UnauthorizedError('Refresh token was revoked or already rotated');
    }

    // Revoke previous refresh token immediately (single-use rotation)
    await this.refreshStore.revokeToken(claims.jti);

    const nextAccess = signJwt(
      {
        sub: claims.sub,
        role: claims.role,
        type: 'access',
        ttlSeconds: this.accessTtlSec,
      },
      this.accessSecret,
    );

    const nextRefresh = signJwt(
      {
        sub: claims.sub,
        role: claims.role,
        type: 'refresh',
        ttlSeconds: this.refreshTtlSec,
      },
      this.refreshSecret,
    );

    await this.refreshStore.storeToken(nextRefresh.claims.jti, claims.sub, this.refreshTtlSec);

    return {
      accessToken: nextAccess.token,
      refreshToken: nextRefresh.token,
      expiresIn: this.accessTtlSec,
      user: {
        email: claims.sub,
        role: claims.role,
      },
    };
  }

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) return;
    try {
      const claims = verifyJwt(refreshToken, this.refreshSecret);
      await this.refreshStore.revokeToken(claims.jti);
    } catch {
      // Ignore already expired/invalid refresh cookie on logout
    }
  }

  verifyAccessHeader(authHeader?: string): AuthClaims {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Bearer access token required');
    }
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new UnauthorizedError('Empty Bearer token');
    }

    let claims: AuthClaims;
    try {
      claims = verifyJwt(token, this.accessSecret);
    } catch (err) {
      if (err instanceof JwtVerificationError) {
        throw new AppError(401, err.code, err.message);
      }
      throw new UnauthorizedError('Invalid access token');
    }

    if (claims.type !== 'access') {
      throw new UnauthorizedError('Refresh token cannot be used as an access token');
    }

    return claims;
  }

  verifyBearerHeader(authHeader?: string): boolean {
    try {
      this.verifyAccessHeader(authHeader);
      return true;
    } catch {
      return false;
    }
  }
}
