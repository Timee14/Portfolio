import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { hashPassword, signJwt } from '../src/modules/auth/auth.crypto.js';

describe('Phase 10 — Real Suit Telemetry Measurements & Admin Operational Metrics Protection', () => {
  test('tracks real request counts, measured latency, error rates, and protects detailed operational telemetry behind Admin RBAC', async () => {
    const adminPassword = 'Telemetry#Admin!2027';
    const accessSecret = 'telemetry-access-secret-32-chars-min';
    const app = createApp({
      authOptions: {
        adminEmail: 'admin@spider-os.dev',
        adminPasswordHash: hashPassword(adminPassword),
        jwtAccessSecret: accessSecret,
      },
    });

    // Generate genuine traffic: 2 successful requests + 1 404 error
    await request(app).get('/api/v1/profile');
    await request(app).get('/api/v1/projects');
    await request(app).get('/api/v1/non-existent-route-probe');

    // Public telemetry returns real measured summary but NOT route/pid/heap internals
    const pubRes = await request(app).get('/api/v1/telemetry/public');
    assert.equal(pubRes.status, 200);
    const pub = pubRes.body.data;
    assert.equal(pub.measured, true);
    assert.equal(pub.detailedMetricsProtected, true);
    assert.ok(pub.totalRequests >= 3, `Expected >= 3 recorded requests, got ${pub.totalRequests}`);
    assert.ok(pub.avgLatencyMs >= 0);
    assert.ok(pub.errorRatePct > 0, 'Expected non-zero errorRatePct after 404 request');
    assert.equal(pub.routes, undefined);
    assert.equal(pub.process, undefined);

    // Unauthenticated call to detailed /admin/telemetry blocked -> 401
    const unauthDetailed = await request(app).get('/api/v1/admin/telemetry');
    assert.equal(unauthDetailed.status, 401);

    // Non-admin viewer role blocked -> 403
    const viewerJwt = signJwt(
      { sub: 'visitor@spider-os.dev', role: 'viewer', type: 'access', ttlSeconds: 300 },
      accessSecret,
    ).token;
    const forbiddenDetailed = await request(app)
      .get('/api/v1/admin/telemetry')
      .set('Authorization', `Bearer ${viewerJwt}`);
    assert.equal(forbiddenDetailed.status, 403);

    // Admin login -> accesses full detailed operational metrics
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@spider-os.dev', password: adminPassword });
    assert.equal(loginRes.status, 200);
    const adminToken = loginRes.body.data.accessToken as string;

    const adminDetailed = await request(app)
      .get('/api/v1/admin/telemetry')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminDetailed.status, 200);
    assert.ok(Array.isArray(adminDetailed.body.data.routes));
    assert.ok(adminDetailed.body.data.routes.some((r: { route: string }) => r.route.includes('/api/v1/profile')));
    assert.ok(adminDetailed.body.data.process.pid > 0);
    assert.ok(adminDetailed.body.data.clientErrorCount4xx >= 3);
  });
});
