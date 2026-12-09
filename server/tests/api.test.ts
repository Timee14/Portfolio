import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('SPIDER OS Modular Monolith API (/api/v1)', () => {
  it('propagates or generates X-Request-Id and rate-limit headers', async () => {
    const res = await request(app)
      .get('/api/v1/health')
      .set('X-Request-Id', 'spider-trace-001');

    assert.equal(res.status, 200);
    assert.equal(res.headers['x-request-id'], 'spider-trace-001');
    assert.ok(res.headers['ratelimit-limit']);
    assert.equal(res.body.meta.requestId, 'spider-trace-001');
  });

  it('GET /api/v1/health returns dependency and process telemetry', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.service, 'spider-os-api');
    assert.ok(['connected', 'fallback'].includes(res.body.data.dependencies.mongodb.status));
  });

  it('GET /api/v1/profile returns verified developer profile', async () => {
    const res = await request(app).get('/api/v1/profile');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.name, 'Shreyansh Gupta');
    assert.equal(res.body.data.email, 'shreyanshjssaten221@gmail.com');
    assert.equal(res.body.data.githubUrl, 'https://github.com/Timee14');
    assert.equal(res.body.data.dsaSolved, '500+');
  });

  it('GET /api/v1/projects and GET /api/v1/projects/:slug return verified case studies', async () => {
    const listRes = await request(app).get('/api/v1/projects');
    assert.equal(listRes.status, 200);
    assert.ok(Array.isArray(listRes.body.data));
    const slugs = listRes.body.data.map((p: { slug: string }) => p.slug);
    assert.ok(slugs.includes('enterprise-rag-knowledge-platform'));
    assert.ok(slugs.includes('ai-agent-workflow-platform'));

    const detailRes = await request(app).get('/api/v1/projects/enterprise-rag-knowledge-platform');
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.data.title, 'Enterprise RAG Knowledge Platform');
    assert.ok(detailRes.body.data.architecture.nodes.length > 0);
  });

  it('GET /api/v1/projects/:slug handles 404 and 400 validation errors consistently', async () => {
    const notFound = await request(app).get('/api/v1/projects/non-existent-mission');
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.success, false);
    assert.equal(notFound.body.error.code, 'RESOURCE_NOT_FOUND');

    const invalidSlug = await request(app).get('/api/v1/projects/INVALID_SLUG!');
    assert.equal(invalidSlug.status, 400);
    assert.equal(invalidSlug.body.error.code, 'VALIDATION_ERROR');
  });

  it('GET /api/v1/skills returns 6 categories without fabricated percentages', async () => {
    const res = await request(app).get('/api/v1/skills');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.categories.length, 6);
    assert.ok(res.body.data.skills.length > 20);
    for (const skill of res.body.data.skills) {
      assert.equal('percentage' in skill, false);
      assert.equal('proficiency' in skill, false);
    }
  });

  it('GET /api/v1/experience, /education, and /achievements return verified resume data', async () => {
    const [expRes, eduRes, achRes] = await Promise.all([
      request(app).get('/api/v1/experience'),
      request(app).get('/api/v1/education'),
      request(app).get('/api/v1/achievements'),
    ]);

    assert.equal(expRes.status, 200);
    assert.equal(expRes.body.data[0].company, 'Stealth Startup');
    assert.equal(eduRes.status, 200);
    assert.equal(eduRes.body.data[0].institution, 'JSS Academy of Technical Education, Noida');
    assert.equal(achRes.status, 200);
    assert.equal(achRes.body.data.length, 4);
  });

  it('POST /api/v1/contact/signals validates body and queues valid signals', async () => {
    const bad = await request(app)
      .post('/api/v1/contact/signals')
      .send({ senderName: 'A', senderEmail: 'not-an-email' });
    assert.equal(bad.status, 400);
    assert.equal(bad.body.error.code, 'VALIDATION_ERROR');

    const good = await request(app).post('/api/v1/contact/signals').send({
      senderName: 'Recruiter',
      senderEmail: 'hiring@example.com',
      subject: 'Backend Engineer Opportunity',
      message: 'We would love to discuss an engineering internship with you.',
    });
    assert.equal(good.status, 201);
    assert.equal(good.body.data.status, 'queued');
  });

  it('exposes Arcade, Auth, AI Gateway, and OpenAPI 3.1 endpoints plus 404 fallback', async () => {
    const [arcadeRes, authRes, aiStatus, aiQuery, openapiRes, missingRoute] = await Promise.all([
      request(app).get('/api/v1/arcade/status'),
      request(app).get('/api/v1/auth/status'),
      request(app).get('/api/v1/ai/status'),
      request(app)
        .post('/api/v1/ai/query')
        .send({ question: 'What RAG systems did Shreyansh build?' }),
      request(app).get('/api/v1/openapi.json'),
      request(app).get('/api/v1/unknown-endpoint'),
    ]);

    assert.equal(arcadeRes.status, 200);
    assert.equal(authRes.status, 200);
    assert.equal(aiStatus.status, 200);
    assert.equal(aiQuery.status, 200);
    assert.ok(aiQuery.body.data.sources.includes('enterprise-rag-knowledge-platform'));
    assert.equal(openapiRes.status, 200);
    assert.equal(openapiRes.body.openapi, '3.1.0');
    assert.equal(missingRoute.status, 404);
  });
});
