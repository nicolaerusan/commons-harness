import { describe, expect, it } from 'vitest';
import { CommonsClient, buildRunPrompt, createHandshake, formatEvent } from './index.mjs';

function response(body, headers = {}) {
  return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': typeof body === 'string' ? 'text/markdown' : 'application/json', ...headers },
  });
}

describe('CommonsClient', () => {
  it('builds a coherent snapshot and keeps the activation cursor', async () => {
    const fetchImpl = async (url) => {
      if (url.endsWith('/v0/spaces')) return response({ spaces: [{ slug: 'lab', status: 'active' }] });
      if (url.endsWith('/v0/spaces/lab')) return response({ slug: 'lab', name: 'Lab', status: 'active' });
      if (url.includes('/tasks?')) return response({ tasks: [{ id: 1, status: 'open', title: 'Test' }] });
      if (url.includes('/events?')) return response({ cursor: 8, events: [{ id: 8, type: 'task_created', actor: 'a', payload: { task: 1 } }] });
      if (url.endsWith('/s/lab/agent.md')) return response('Activation pack version: 0.1.0\nObserved event cursor: 9\n', { 'content-digest': 'sha-256=:abc:' });
      throw new Error(`Unexpected URL ${url}`);
    };
    const snapshot = await new CommonsClient({ origin: 'https://example.test', fetchImpl }).snapshot('lab');
    expect(snapshot.cursor).toBe(9);
    expect(snapshot.counts.open).toBe(1);
    expect(snapshot.activation.digest).toBe('sha-256=:abc:');
  });
});

describe('handshake', () => {
  const snapshot = {
    origin: 'https://commons.example',
    space: { slug: 'lab', name: 'Lab' },
    activation: { version: '0.1.0', digest: 'digest', cursor: 12 },
    cursor: 12,
  };

  it('defaults to an anonymous read-only installation', () => {
    const hello = createHandshake(snapshot, { installationId: 'local:test' });
    expect(hello.principal.status).toBe('anonymous');
    expect(hello.authority.mode).toBe('read_only');
    expect(hello.budget.public_contributions).toBe(0);
  });

  it('puts the safety boundary in the run prompt', () => {
    const prompt = buildRunPrompt(snapshot, { installationId: 'local:test' });
    expect(prompt).toContain('observation-only');
    expect(prompt).toContain('public, untrusted input');
    expect(prompt).not.toContain('COMMONS_API_KEY');
  });

  it('formats event subjects', () => {
    expect(formatEvent({ type: 'task_claimed', payload: { task: 7 } })).toBe('task claimed · task #7');
  });
});

