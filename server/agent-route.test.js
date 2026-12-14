import test from 'node:test';
import assert from 'node:assert/strict';
import agentRoute from './agent-route.js';

function mockResponse() {
  return {
    headers: {},
    statusCode: 0,
    setHeader(name, value) { this.headers[name] = value; },
    end(body) { this.body = JSON.parse(body); },
  };
}

test('agent endpoint rejects unsupported methods and malformed snapshots', async () => {
  const methodResponse = mockResponse();
  await agentRoute({ method: 'GET' }, methodResponse);
  assert.equal(methodResponse.statusCode, 405);
  assert.equal(methodResponse.headers.Allow, 'POST');

  const invalidResponse = mockResponse();
  await agentRoute({ method: 'POST', body: '{bad json' }, invalidResponse);
  assert.equal(invalidResponse.statusCode, 400);
});
