#!/usr/bin/env node
// Local stdio bridge to the remote 0x.cloud MCP endpoint (POST https://0x.cloud/v1/mcp).
// It adds no tools of its own: every JSON-RPC message read from stdin is forwarded with the
// API key and the answer is written to stdout, so the tool list and behaviour are always those
// of the server. No dependencies: Node.js 18 or newer.
//
// SPDX-License-Identifier: MIT
import readline from 'node:readline';
import { readFileSync } from 'node:fs';

const version = (() => {
  try {
    return JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version;
  } catch {
    return 'unknown';
  }
})();

if (process.argv.includes('--version') || process.argv.includes('-v')) {
  process.stdout.write(version + '\n');
  process.exit(0);
}
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  process.stdout.write([
    '0xcloud-mcp: stdio bridge to the 0x.cloud MCP server.',
    '',
    'Environment:',
    '  OX_API_KEY        API key 0x_live_... (OX_CLOUD_TOKEN is accepted too)',
    '  OX_CLOUD_MCP_URL  server address, default https://0x.cloud/v1/mcp',
    '',
    'Clients with remote MCP support do not need this bridge: connect to https://0x.cloud/v1/mcp.',
    '',
  ].join('\n'));
  process.exit(0);
}

const endpoint = (process.env.OX_CLOUD_MCP_URL || 'https://0x.cloud/v1/mcp').replace(/\/$/, '');
const token = process.env.OX_API_KEY || process.env.OX_CLOUD_TOKEN || '';
if (!token) {
  process.stderr.write('0xcloud-mcp: OX_API_KEY is not set; every tool call will be refused. Get a key in the 0x.cloud account area or with POST https://0x.cloud/v1/signup.\n');
}

const write = message => process.stdout.write(JSON.stringify(message) + '\n');
const rpcError = (id, code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });

// The server answers with plain JSON; an event stream is read too, in case a proxy turns it into one.
function parse(text, type) {
  if (type.includes('text/event-stream')) {
    const data = text.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).filter(Boolean);
    const messages = data.map(d => { try { return JSON.parse(d); } catch { return null; } }).filter(Boolean);
    return messages.length === 1 ? messages[0] : (messages.length ? messages : null);
  }
  try { return JSON.parse(text); } catch { return null; }
}

async function forward(message) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'User-Agent': `0xcloud-mcp/${version}`,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(message),
  });
  if (res.status === 202) return null; // notification accepted, nothing to answer
  const body = parse(await res.text(), res.headers.get('content-type') || '');
  if (body && (body.jsonrpc === '2.0' || Array.isArray(body))) return body;
  if (message.id === undefined) return null;
  const reason = body?.error?.message || body?.error?.code || `HTTP ${res.status}`;
  return rpcError(message.id, -32000, res.status === 401 ? `Unauthorized: set OX_API_KEY to a valid 0x.cloud API key. ${reason}` : String(reason));
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', async line => {
  if (!line.trim()) return;
  let message;
  try {
    message = JSON.parse(line);
  } catch (error) {
    write(rpcError(null, -32700, `Parse error: ${error.message}`));
    return;
  }
  try {
    const reply = await forward(message);
    if (reply !== null) write(reply);
  } catch (error) {
    if (message && message.id !== undefined) write(rpcError(message.id, -32000, `0x.cloud is unreachable: ${error.message}`));
  }
});
