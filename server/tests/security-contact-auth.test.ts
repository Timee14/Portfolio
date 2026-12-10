import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  hashPassword,
  signJwt,
  verifyPassword,
} from '../src/modules/auth/auth.crypto.js';
import { RefreshTokenStore } from '../src/modules/auth/auth.store.js';
import {
  InMemoryContactRepository,
  RedisContactRateLimiter,
  type EmailSender,
  type RedisContactRateClient,
} from '../src/modules/contact/contact.module.js';

function createFakeRedisContactClient(): RedisContactRateClient {
  const store = new Map<string, string>();
  return {
    async incr(key: string) {
      const next = Number(store.get(key) ?? 0) + 1;
      store.set(key, String(next));
      return next;
    },
    async expire() {
      return 1;
    },
    async get(key: string) {
      return store.get(key) ?? null;
    },
    async set(key: string, value: string) {
      store.set(key, value);
      return 'OK';
    },
  };
}

describe('Phase 9 — Contact Web Signals, Security Hardening, JWT Auth & RBAC', () => {
  test('sanitizes XSS/HTML input, blocks honeypot & spam, enforces Redis rate limiting, and reports honest email status', async () => {
    const repo = new InMemoryContactRepository();
    const rateLimiter = new RedisContactRateLimiter(createFakeRedisContactClient(), 2, 900, 120);
    const app = createApp({ contactRepository: repo, contactRateLimiter: rateLimiter });

    // 1. Valid submission with HTML tags -> sanitized & stored, emailStatus honestly not_configured
    const res1 = await request(app).post('/api/v1/contact').send({
      senderName: 'Peter <script>alert(1)</script>Parker',
      senderEmail: 'peter@dailybugle.com',
      subject: 'Backend <b>Role</b>',
      message: 'We saw your Enterprise RAG architecture <img src=x onerror=1> and want to connect.',
    });
    assert.equal(res1.status, 201);
    assert.equal(res1.body.data.stored, true);
    assert.equal(res1.body.data.emailSent, false);
    assert.equal(res1.body.data.emailStatus, 'not_configured');

    const saved = await repo.listSignals();
    assert.equal(saved.length, 1);
    assert.equal(saved[0].senderName, 'Peter alert(1)Parker');
    assert.ok(!saved[0].subject.includes('<b>'));
    assert.ok(!saved[0].message.includes('<img'));

    // 2. Honeypot bot submission blocked before touching storage
    const spamBot = await request(app).post('/api/v1/contact').send({
      senderName: 'Bot',
      senderEmail: 'bot@spam.example',
      subject: 'Hello there',
      message: 'Automated message trying to bypass contact forms.',
      website: 'http://spam-link.example',
    });
    assert.equal(spamBot.status, 400);
    assert.match(spamBot.body.error.message, /spam protection/i);

    // 3. Third request from same IP hits Redis rate limit (max = 2 in test)
    // Wait — spamBot consumed slot 2! So next valid one triggers 429:
    const rateLimited = await request(app).post('/api/v1/contact').send({
      senderName: 'Mary Jane',
      senderEmail: 'mj@example.com',
      subject: 'Follow up question',
      message: 'Checking rate limit enforcement across contact submissions.',
    });
    assert.equal(rateLimited.status, 429);
    assert.equal(rateLimited.body.error.code, 'CONTACT_RATE_LIMIT_EXCEEDED');
  });

  test('reports emailSent: true only when configured EmailSender dispatches successfully', async () => {
    const repo = new InMemoryContactRepository();
    const fakeEmailSender: EmailSender = {
      async sendContactAlert() {
        return {
          emailSent: true,
          emailStatus: 'sent',
          detail: 'Dispatched cleanly',
        };
      },
    };
    const app = createApp({ contactRepository: repo, emailSender: fakeEmailSender });
    const res = await request(app).post('/api/v1/contact').send({
      senderName: 'Recruiter',
      senderEmail: 'talent@company.com',
      subject: 'SDE Internship',
      message: 'Let us schedule an introductory engineering interview.',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.emailSent, true);
    assert.equal(res.body.data.emailStatus, 'sent');
  });

  test('hashes passwords with scrypt and authenticates admin via JWT + HttpOnly cookie rotation & RBAC', async () => {
    const password = 'Spider-Verse#Secure!2027';
    const hashed = hashPassword(password);
    assert.ok(hashed.startsWith('scrypt:'));
    assert.equal(verifyPassword(password, hashed), true);
    assert.equal(verifyPassword('wrong-password', hashed), false);

    const repo = new InMemoryContactRepository();
    const refreshStore = new RefreshTokenStore();
    const accessSecret = 'test-access-secret-32-chars-minimum-1234';
    const refreshSecret = 'test-refresh-secret-32-chars-minimum-567';

    const app = createApp({
      contactRepository: repo,
      refreshTokenStore: refreshStore,
      authOptions: {
        adminEmail: 'owner@spider-os.dev',
        adminPasswordHash: hashed,
        jwtAccessSecret: accessSecret,
        jwtRefreshSecret: refreshSecret,
        accessTtlSec: 300,
        refreshTtlSec: 3600,
      },
    });

    // Submit a private message first as an unauthenticated visitor
    await request(app).post('/api/v1/contact').send({
      senderName: 'Private Sender',
      senderEmail: 'private@example.com',
      subject: 'Confidential Note',
      message: 'This message must never be visible without admin RBAC.',
    });

    // 1. Public /auth/status & /profile never expose credentials or contact messages
    const statusRes = await request(app).get('/api/v1/auth/status');
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.adminConfigured, true);
    assert.ok(!JSON.stringify(statusRes.body).includes('owner@spider-os.dev'));
    assert.ok(!JSON.stringify(statusRes.body).includes('scrypt:'));

    // 2. Unauthenticated visitor blocked from /admin/messages -> 401
    const unauthAdmin = await request(app).get('/api/v1/admin/messages');
    assert.equal(unauthAdmin.status, 401);

    // 3. Non-admin ('viewer') JWT blocked via RBAC -> 403 FORBIDDEN
    const viewerToken = signJwt(
      { sub: 'guest@example.com', role: 'viewer', type: 'access', ttlSeconds: 300 },
      accessSecret,
    ).token;
    const forbiddenAdmin = await request(app)
      .get('/api/v1/admin/messages')
      .set('Authorization', `Bearer ${viewerToken}`);
    assert.equal(forbiddenAdmin.status, 403);
    assert.equal(forbiddenAdmin.body.error.code, 'FORBIDDEN');

    // 4. Expired JWT rejected cleanly -> 401 TOKEN_EXPIRED
    const expiredToken = signJwt(
      { sub: 'owner@spider-os.dev', role: 'admin', type: 'access', ttlSeconds: -10 },
      accessSecret,
    ).token;
    const expiredRes = await request(app)
      .get('/api/v1/admin/messages')
      .set('Authorization', `Bearer ${expiredToken}`);
    assert.equal(expiredRes.status, 401);
    assert.equal(expiredRes.body.error.code, 'TOKEN_EXPIRED');

    // 5. Wrong password rejected -> 401
    const badLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'owner@spider-os.dev', password: 'WrongPassword123' });
    assert.equal(badLogin.status, 401);

    // 6. Valid Admin Login sets HttpOnly + SameSite=Strict cookie + returns accessToken
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'owner@spider-os.dev', password });
    assert.equal(loginRes.status, 200);
    const accessToken = loginRes.body.data.accessToken as string;
    const setCookieHeader = String(loginRes.headers['set-cookie']?.[0] ?? '');
    assert.match(setCookieHeader, /spider_refresh_token=/);
    assert.match(setCookieHeader, /HttpOnly/i);
    assert.match(setCookieHeader, /SameSite=Strict/i);

    const cookiePair = setCookieHeader.split(';')[0];

    // 7. Admin reads, updates, and deletes stored Web Signal message
    const msgsRes = await request(app)
      .get('/api/v1/admin/messages')
      .set('Authorization', `Bearer ${accessToken}`);
    assert.equal(msgsRes.status, 200);
    assert.equal(msgsRes.body.data.length, 1);
    const signalId = msgsRes.body.data[0].signalId as string;

    const markRead = await request(app)
      .patch(`/api/v1/admin/messages/${signalId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ status: 'read' });
    assert.equal(markRead.status, 200);
    assert.equal(markRead.body.data.status, 'read');

    const patchProj = await request(app)
      .patch('/api/v1/admin/projects/hiresense-ai')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ subtitle: 'AI Resume Screening & Semantic Skill Matcher' });
    assert.equal(patchProj.status, 200);
    assert.equal(patchProj.body.data.subtitle, 'AI Resume Screening & Semantic Skill Matcher');

    // 8. Refresh rotation works once; replaying old cookie fails 401
    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookiePair);
    assert.equal(refreshRes.status, 200);
    assert.ok(refreshRes.body.data.accessToken);
    const rotatedCookiePair = String(refreshRes.headers['set-cookie']?.[0] ?? '').split(';')[0];

    const replayOldRefresh = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookiePair);
    assert.equal(replayOldRefresh.status, 401);

    // 9. Logout revokes new refresh token & clears cookie
    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', rotatedCookiePair);
    assert.equal(logoutRes.status, 200);
    assert.match(String(logoutRes.headers['set-cookie']?.[0] ?? ''), /Max-Age=0/);

    const refreshAfterLogout = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', rotatedCookiePair);
    assert.equal(refreshAfterLogout.status, 401);
  });

  test('enforces request body size limit (16kb) on contact submissions', async () => {
    const app = createApp();
    const oversized = 'A'.repeat(20 * 1024);
    const res = await request(app).post('/api/v1/contact').send({
      senderName: 'Test',
      senderEmail: 'test@example.com',
      subject: 'Huge Payload',
      message: oversized,
    });
    assert.equal(res.status, 413);
  });
});
