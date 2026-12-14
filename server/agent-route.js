import { createAgentPlan, isValidAgentSnapshot } from './agent-core.js';

const MAX_BODY_BYTES = 8192;

function respond(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  if (req.body !== undefined) {
    return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  }

  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > MAX_BODY_BYTES) {
      throw new RangeError('Request body is too large');
    }
  }
  return JSON.parse(raw);
}

export default async function agentRoute(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, { error: 'Method not allowed' });
  }

  let snapshot;
  try {
    snapshot = await readBody(req);
  } catch (error) {
    const status = error instanceof RangeError ? 413 : 400;
    return respond(res, status, { error: status === 413 ? error.message : 'Request body must be valid JSON' });
  }

  if (!isValidAgentSnapshot(snapshot)) {
    return respond(res, 400, { error: 'Invalid match snapshot' });
  }

  return respond(res, 200, { plan: createAgentPlan(snapshot) });
}
