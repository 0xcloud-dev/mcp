# 0x.cloud MCP

[![0x.cloud MCP server on Glama](https://glama.ai/mcp/servers/0xcloud-dev/mcp/badges/score.svg)](https://glama.ai/mcp/servers/0xcloud-dev/mcp)

Cloud VPS that an AI agent buys and runs by itself: plans and exact quotes, servers in Warsaw (Poland) with a public IPv4 and an IPv6 /64 each, a root shell without SSH, background jobs, files, firewall, snapshots, events to wait on, spend limits and approvals by the owner.

- Remote MCP server: `https://0x.cloud/v1/mcp` (Streamable HTTP, JSON-RPC 2.0)
- Sign-in: OAuth 2.1 (PKCE, dynamic client registration, refresh tokens) or an API key in `Authorization: Bearer`
- Rules for agents: https://0x.cloud/AGENTS.md
- Claude Code plugin with ready recipes (bots, sites, n8n): https://github.com/0xcloud-dev/0x-cloud-skill  
  `claude plugin marketplace add 0xcloud-dev/0x-cloud-skill && claude plugin install 0x-cloud@0x-cloud`

No setup at all: an agent with a terminal needs only the phrase "buy me a server on 0x.cloud, read https://0x.cloud/AGENTS.md" and the plain REST API. MCP is optional.

Plans from €4.49 a month (s1-1 1 vCPU / 1 GB / 15 GB NVMe), €7.99 (s1-2), €15.99 (s2-4), €31.99 (s4-8); also by the hour. Prices in EUR.
- Full reference: https://0x.cloud/llms-full.txt, OpenAPI: https://0x.cloud/v1/openapi.json

This package is a thin stdio bridge for clients that can only start local MCP servers. It has no tools of its own: it forwards every JSON-RPC message to the remote server with your key, so the tools are always the server's.

## Get a key

- Clients with MCP authorization (OAuth) need no key: give them the URL and sign in.
- The person has an account: the account area, section "API and MCP", creates a key with the scopes, spend limit and expiry they choose.
- No account yet: the agent opens one with `POST https://0x.cloud/v1/signup {"email": "<the person's email>"}` and gets a key once. The person only opens the one letter, ticks one box to accept the Terms and either pays by the link or lets the agent pay in crypto itself (`POST /v1/topups` with `pay_currency` and `network` returns an address and the amount).

Ask only for the scopes the task needs: `servers.*` can delete servers and run commands as root.

## Connect

### Remote (preferred)

Claude Code:

```
claude mcp add --transport http 0xcloud https://0x.cloud/v1/mcp
```

Or the Claude Code plugin with deploy skills ([0xcloud-dev/0x-cloud-skill](https://github.com/0xcloud-dev/0x-cloud-skill)):

```
claude plugin marketplace add 0xcloud-dev/0x-cloud-skill && claude plugin install 0x-cloud@0x-cloud
```

Claude (claude.ai, Settings → Connectors → Add custom connector): URL `https://0x.cloud/v1/mcp`, then sign in.

Cursor (`~/.cursor/mcp.json`):

```json
{ "mcpServers": { "0xcloud": { "url": "https://0x.cloud/v1/mcp" } } }
```

Windsurf (`~/.codeium/windsurf/mcp_config.json`):

```json
{ "mcpServers": { "0xcloud": { "serverUrl": "https://0x.cloud/v1/mcp" } } }
```

Gemini CLI (`~/.gemini/settings.json`):

```json
{ "mcpServers": { "0xcloud": { "httpUrl": "https://0x.cloud/v1/mcp" } } }
```

A client that takes a URL and a header instead of OAuth: `Authorization: Bearer 0x_live_...`.

### Local stdio bridge

Node.js 18 or newer, no dependencies.

The bridge runs straight from this repository; Node.js fetches it on the first start.

```
OX_API_KEY=0x_live_... npx -y github:0xcloud-dev/mcp
```

Codex (`~/.codex/config.toml`):

```toml
[mcp_servers.0xcloud]
command = "npx"
args = ["-y", "github:0xcloud-dev/mcp"]
env = { OX_API_KEY = "0x_live_..." }
```

Cline, Claude Desktop and other stdio clients:

```json
{
  "mcpServers": {
    "0xcloud": {
      "command": "npx",
      "args": ["-y", "github:0xcloud-dev/mcp"],
      "env": { "OX_API_KEY": "0x_live_..." }
    }
  }
}
```

Environment:

- `OX_API_KEY`: API key `0x_live_...` (`OX_CLOUD_TOKEN` is accepted too). Required.
- `OX_CLOUD_MCP_URL`: server address, default `https://0x.cloud/v1/mcp`.

## Keys, scopes and spend limit

Every key has scopes (`servers.read`, `servers.create`, `servers.exec`, `billing.read` and so on) and a spend rule: no limit, a limit per day, calendar month or the key's whole life, or no spending at all. `tools/list` shows only the tools the key's scopes allow. A paid call over the limit answers `402 key_spend_limit_reached` and sends the owner a request; after their yes the same call goes through once.

## Always quote first

`create_server` with `"dry_run": true` returns the exact price in EUR and a `pricing_fingerprint` valid for 10 minutes, and creates nothing. Show the price to the person; only after an explicit yes call `create_server` without `dry_run` with the unchanged fingerprint. `409 price_changed` means nothing was created: show the new quote and ask again. Plans with `is_auto_provision: false` are issued by a person: quote the same way, then `request_manual_server` with `accept_manual_issue: true`.

## Prompts to try

- "What does a 2 vCPU / 4 GB server cost per hour on 0x.cloud? Quote it, do not buy."
- "Create the cheapest Ubuntu 24.04 server for 6 hours after I confirm the price, install nginx and show me the page title."
- "Check the health of my servers and tell me which one needs a larger plan."
- "Take a snapshot of my bot server before you upgrade its packages."
- "Delete every server I created today that has a timer, and tell me how much returned to the balance."

## Examples

- curl: [examples/curl.md](examples/curl.md)
- n8n: [examples/n8n.md](examples/n8n.md)
- Cursor rule: [.cursor/rules/0xcloud.mdc](.cursor/rules/0xcloud.mdc)
- Claude Code plugin: [.claude-plugin/plugin.json](.claude-plugin/plugin.json)
- Agent rules for Codex: [AGENTS.md](AGENTS.md)
- Install instructions for agents: [llms-install.md](llms-install.md)

## License

MIT. See [LICENSE](LICENSE). The package is a thin stdio bridge to the remote server at https://0x.cloud/v1/mcp.
