import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../server/src/app.js';
import { PORTFOLIO_DATA } from '../src/data/portfolioData.js';
import { fetchPortfolioWithFallback, portfolioApi } from '../src/services/apiClient.js';

describe('Frontend API Client <-> Express Backend Integration', () => {
  let baseUrl = '';
  let closeServer: (() => Promise<void>) | null = null;

  before(async () => {
    const app = createApp();
    await new Promise<void>((resolve) => {
      const srv = app.listen(0, '127.0.0.1', () => {
        const addr = srv.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        closeServer = () => new Promise<void>((res) => srv.close(() => res()));
        resolve();
      });
    });
  });

  after(async () => {
    if (closeServer) await closeServer();
  });

  it('fetches full verified portfolio payload from live Express API', async () => {
    const result = await fetchPortfolioWithFallback(baseUrl);
    assert.equal(result.source, 'live-api');
    assert.equal(result.errorMessage, null);
    assert.equal(result.data.profile.name, 'Shreyansh Gupta');
    assert.equal(result.data.projects.length, PORTFOLIO_DATA.projects.length);
    assert.equal(result.health?.service, 'spider-os-api');
  });

  it('fetches individual project case study via portfolioApi.getProjectBySlug', async () => {
    const project = await portfolioApi.getProjectBySlug('ai-agent-workflow-platform', baseUrl);
    assert.equal(project.title, 'AI Agent Workflow Platform');
    assert.equal(project.githubUrl, 'https://github.com/Timee14/AI-Agent-Workflow-Platform');
  });

  it('falls back cleanly to verified static PORTFOLIO_DATA when backend is unreachable', async () => {
    const result = await fetchPortfolioWithFallback('http://127.0.0.1:59999');
    assert.equal(result.source, 'static-fallback');
    assert.ok(result.errorMessage);
    assert.equal(result.data.profile.name, 'Shreyansh Gupta');
    assert.equal(result.data.projects.length, PORTFOLIO_DATA.projects.length);
  });
});
