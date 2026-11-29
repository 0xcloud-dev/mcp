# 0x.cloud with curl

```sh
export OX_API_KEY=0x_live_...
API=https://0x.cloud/v1

# Plans and prices, no key needed
curl -s $API/public/pricing

# Everything about the key, money and servers
curl -s -H "Authorization: Bearer $OX_API_KEY" $API/overview

# Exact price, creates nothing
curl -s -H "Authorization: Bearer $OX_API_KEY" -H "Content-Type: application/json"   -d '{"plan":"s1-1","billing_cycle":"hourly","ttl_hours":6,"dry_run":true}' $API/servers

# After the person agreed to that price: same body, the pricing_fingerprint from the quote
curl -s -H "Authorization: Bearer $OX_API_KEY" -H "Content-Type: application/json"   -H "Idempotency-Key: $(uuidgen)"   -d '{"plan":"s1-1","billing_cycle":"hourly","ttl_hours":6,"pricing_fingerprint":"<from the quote>"}' $API/servers

# Run a command as root, no SSH
curl -s -H "Authorization: Bearer $OX_API_KEY" -H "Content-Type: application/json"   -d '{"command":"uname -a && df -h /","wait":30}' $API/servers/srv_xxxxxxxxxxxxxxxx/exec
```

Webhook signatures: `X-0x-Signature: t=<unix>,v1=<hex>` where `v1 = hex(hmac_sha256(secret, t + "." + body))`.
