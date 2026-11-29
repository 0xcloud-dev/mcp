# 0x.cloud in n8n

Use the HTTP Request node.

1. Credentials: "Header Auth", name `Authorization`, value `Bearer 0x_live_...`.
2. Quote: POST `https://0x.cloud/v1/servers`, JSON body `{"plan": "s1-1", "billing_cycle": "hourly", "ttl_hours": 2, "dry_run": true}`. Keep `pricing_fingerprint` from the answer.
3. Approval step: send the price to a person (email, Telegram, Slack node) and wait for the answer (Wait node).
4. Order: the same request without `dry_run`, with `pricing_fingerprint` and a header `Idempotency-Key` set to `{{ $execution.id }}`.
5. Wait until ready: GET `https://0x.cloud/v1/servers/{{ $json.data.id }}/wait?timeout=25`, loop while `ready` is false.
6. Events instead of polling: a Webhook trigger node, registered with POST `https://0x.cloud/v1/webhooks` `{"url": "<n8n webhook URL>", "events": ["server.running", "balance.low"]}`. Check `X-0x-Signature` with a Crypto node (HMAC-SHA256 of `t + "." + body`).
