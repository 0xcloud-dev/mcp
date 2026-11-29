# Installing the 0x.cloud MCP server (for AI agents)

1. Prefer the remote server: add an MCP server of type Streamable HTTP with the URL `https://0x.cloud/v1/mcp`. If the client supports MCP authorization, the person signs in with OAuth; no key is needed.
2. If the client takes a header instead: `Authorization: Bearer <key>`. The key comes from the 0x.cloud account area (section "API and MCP"). Without an account, `POST https://0x.cloud/v1/signup` with `{"email": "<the person's email>"}` returns a key once; store it and ask the person to confirm the email.
3. If the client can start only local servers: command `npx`, arguments `-y github:0xcloud-dev/mcp`, environment `OX_API_KEY=<key>` (Node.js 18 or newer).
4. Check: call `get_overview`. It returns the key, the balance and the servers.
5. Before any paid action read https://0x.cloud/AGENTS.md: quote with `dry_run`, get the person's explicit yes, then order with the unchanged `pricing_fingerprint`.
