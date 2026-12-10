export type UserRole = 'admin' | 'viewer';

export interface AuthClaims {
  sub: string;
  role: UserRole;
  type: 'access' | 'refresh';
  jti: string;
  iat: number;
  exp: number;
}

export interface AuthServiceOptions {
  adminEmail?: string;
  adminPasswordHash?: string;
  jwtAccessSecret?: string;
  jwtRefreshSecret?: string;
  accessTtlSec?: number;
  refreshTtlSec?: number;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthClaims;
    }
  }
}
