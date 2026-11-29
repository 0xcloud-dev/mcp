# Rules for agents working with 0x.cloud

The full rules are at https://0x.cloud/AGENTS.md. The short version:

- Start every session with `get_overview`.
- Never spend without the person's explicit yes to the exact price from a `dry_run` quote; pass the unchanged `pricing_fingerprint`.
- `409 price_changed`, `402 key_spend_limit_reached`, `403 key_spend_forbidden`: stop and tell the person; never retry automatically.
- Destructive tools need `confirm: true`: set it only when the person asked for exactly that action.
- Work inside servers with `run_command`, `read_file`, `write_file`, `edit_file`; long jobs with `background: true`.
- Give temporary servers a timer (`ttl_hours`) and leave a note (`set_server_note`) before you finish.
- Never print or commit the API key or root passwords.
