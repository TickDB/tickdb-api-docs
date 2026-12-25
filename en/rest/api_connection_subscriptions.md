---
title: WebSocket Subscriptions
description: See the symbols, markets, channels, and subscription status on each open WebSocket connection for the current API key.
openapi: "openapi.en.yaml GET /v1/connections/subscriptions"
contextual:
  options:
    - copy
    - view
---

## Plan Access

| Plan | Available |
|---|:---:|
| Free | ✅ |
| Starter | ✅ |
| Professional | ✅ |
| Full-Market Plans (A-Shares, HK Stocks, US Stocks) | ✅ |
| Enterprise | ✅ |

Use the same API key you used to connect to WebSocket. The response includes only connections opened with that key. To check expiration dates for all keys on the account, use [API Key Management](./api_key_status).

## Request parameters

No query parameters are required. Send a valid key with HTTP access enabled in the `X-API-Key` header.

## Example request

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/connections/subscriptions"
```

## Example Response

Here, `conn-a` has two channels for `700.HK` and `conn-b` has a full-market US stock subscription. The total is three entries, including one still in progress.

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "api_key_id": "example-key-id",
    "connection_count": 2,
    "subscription_count": 3,
    "connections": [
      {
        "connection_id": "conn-a",
        "subscription_count": 2,
        "subscriptions": [
          {
            "symbol": "700.HK",
            "type": "stock",
            "channel": "depth",
            "status": "subscribing"
          },
          {
            "symbol": "700.HK",
            "type": "stock",
            "channel": "ticker",
            "status": "subscribed"
          }
        ]
      },
      {
        "connection_id": "conn-b",
        "subscription_count": 1,
        "subscriptions": [
          {
            "universe": "US_Stock",
            "channel": "ticker",
            "status": "subscribed"
          }
        ]
      }
    ]
  }
}
```

## Response Fields

The fields below are under `data`. To list individually subscribed symbols, read `symbol` from each entry in `connections[].subscriptions[]`. Full-market entries identify the `universe` without listing its constituents.

| Field | Description |
|---|---|
| api_key_id | ID of the API key used for this request. |
| connection_count | Number of open connections, including those with no subscriptions. |
| subscription_count | Entry count including registrations in progress. The total under `data` is the sum of the counts on individual connections. |
| connections | Open connections. When none are open, the list is `[]` and both counts are zero. |
| └─ connection_id | Connection ID from the WebSocket connection confirmation. |
| └─ subscriptions | Subscriptions on this connection. Unsubscribing from all leaves the connection open with an empty list. |
| &nbsp;&nbsp;└─ symbol | Public symbol for an individual subscription, such as `700.HK`. |
| &nbsp;&nbsp;└─ type | Product type for an individual symbol, such as `stock`. |
| &nbsp;&nbsp;└─ universe | Full-market identifier such as `CN_Stock`, `HK_Stock`, or `US_Stock`. These entries omit `symbol` and `type`. |
| &nbsp;&nbsp;└─ channel | Subscribed channel, such as `ticker`, `depth`, or `trade`. |
| &nbsp;&nbsp;└─ status | `subscribing` means registration is in progress. `subscribed` means registration is complete. |

## Counts and Status

- Count each symbol or universe once per channel per connection. Two channels for one symbol count as two entries. So does the same channel and symbol on two connections.
- Queued requests may take time to appear. Failed or canceled subscriptions disappear. Closing a connection removes it and all its subscriptions.
- A registered subscription can be quiet when markets are closed or prices are unchanged. Check the WebSocket response for the outcome of each command.

## Error Handling

If the complete list is unavailable, the API returns HTTP 503 (`SUBSCRIPTIONS_UNAVAILABLE`). Retry later. Only a successful response can confirm zero subscriptions. See [Error Codes](../errors) for authentication failures (401), disabled HTTP access (403), and rate limits (429).
