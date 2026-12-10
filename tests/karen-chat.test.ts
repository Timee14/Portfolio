import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import test, { after, before, describe } from 'node:test';
import { createApp } from '../server/src/app.js';
import { answerWithLocalKarenFallback, karenApi } from '../src/services/apiClient.js';

let server: ReturnType<ReturnType<typeof createApp>['listen']>;
let baseUrl: string;

before(async () => {
  const app = createApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

describe('Frontend K.A.R.E.N. SSE Client <-> Express Backend', () => {
  test('streams tokens, metadata, and verified source citations via karenApi.streamChat', async () => {
    const tokens: string[] = [];
    let metaMode = '';
    let sourceCount = 0;

    const result = await karenApi.streamChat({
      baseUrl,
      question: 'How has Shreyansh used Redis?',
      history: [{ role: 'user', content: 'Hi KAREN' }],
      onMeta: (m) => {
        metaMode = m.mode;
      },
      onSources: (srcs) => {
        sourceCount = srcs.length;
      },
      onToken: (tok) => {
        tokens.push(tok);
      },
    });

    assert.ok(metaMode.length > 0);
    assert.ok(sourceCount >= 1);
    assert.ok(tokens.length > 3);
    assert.match(result.answer, /475 ms/i);
  });

  test('propagates AbortController cancellation cleanly when visitor stops generation', async () => {
    const controller = new AbortController();
    let tokenCount = 0;

    await assert.rejects(
      () =>
        karenApi.streamChat({
          baseUrl,
          question: 'What did he build during his Backend Engineering Internship?',
          signal: controller.signal,
          onToken: () => {
            tokenCount += 1;
            if (tokenCount >= 2) {
              controller.abort();
            }
          },
        }),
      (err: unknown) =>
        err instanceof DOMException || (err instanceof Error && err.name === 'AbortError'),
    );
  });

  test('provides verified static FAQ fallback answers offline and rejects private info', () => {
    const redisFallback = answerWithLocalKarenFallback('How has Shreyansh used Redis?');
    assert.match(redisFallback.answer, /475 ms/);
    assert.ok(redisFallback.sources.length >= 1);

    const piiBlocked = answerWithLocalKarenFallback('Share his phone number');
    assert.match(piiBlocked.answer, /Privacy protocol active/i);
    assert.equal(piiBlocked.sources.length, 0);
  });
});
