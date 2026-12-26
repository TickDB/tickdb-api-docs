---
title: Option Chain Snapshot
description: Get snapshots for all available option contracts on one underlying. Filter by expiration date, strike price and contract type.
openapi: "openapi.en.yaml GET /v1/market/options/snapshot/chain"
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

## Notes

- Pass the underlying symbol from [Symbol Query](./api_symbols) in `symbol`. If you have a full contract code, use [Option Snapshots](./api_options_snapshot).
- If a contract has no trades, `day` and `last_trade` may be empty objects (`{}`).

## Supported Markets

| Market | Example Underlying Symbols |
|---|---|
| US Options | NVDA, SPY |

## Request Parameters

| Parameter | Required | Description |
|-----------|----------|-------------|
| symbol | Yes | One underlying symbol, such as `NVDA`, up to 64 characters. |
| contract_type | No | `call` or `put`. Omit to include both. |
| expiration_date | No | Exact expiration date (`YYYY-MM-DD`). Omit both expiration bounds when using this filter. |
| expiration_date_from | No | Earliest expiration date, inclusive (`YYYY-MM-DD`). |
| expiration_date_to | No | Latest expiration date, inclusive (`YYYY-MM-DD`). |
| strike_price | No | Exact nonnegative strike, including decimal values. Omit both strike bounds when using this filter. |
| strike_price_min | No | Minimum strike, inclusive and nonnegative. |
| strike_price_max | No | Maximum strike, inclusive and nonnegative. |
| limit | No | Page size from 1 to 250. Defaults to 100. Keep it fixed across pages. |
| cursor | No | Omit on the first page. For the next page, pass the previous nonempty `data.next_cursor` unchanged. |

Expiration and strike ranges can have a lower bound, an upper bound, or both.

## Request Examples

### Query by Underlying

Pass just the underlying symbol, `symbol=NVDA`, to get the first page of snapshots.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA"
```

In `data.results[]`, choose a contract by `details.expiration_date` and `details.strike_price`. Read its best bid and ask from `last_quote.bid_price` and `last_quote.ask_price`.

To [subscribe to the order book](../websocket/websocket_quickstart#us-options-subscriptions), include the selected contract’s `details.symbol` in `data.symbols`.

### Filter by Expiration and Strike

This example selects the NVDA $132 call expiring on January 4, 2027.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA&expiration_date=2027-01-04&strike_price=132&contract_type=call"
```

### Page Through the Chain

Request up to ten NVDA calls per page with strikes from 130 through 135. Omit `cursor` on the first page.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA&contract_type=call&strike_price_min=130&strike_price_max=135&limit=10"
```

If `data.next_cursor` is nonempty, copy it unchanged into `NEXT_CURSOR`. Keep the underlying, filters and `limit` fixed.

```bash
NEXT_CURSOR="<NEXT_CURSOR>"
curl -G -H "X-API-Key: <YOUR_API_KEY>" \
  --data-urlencode "cursor=$NEXT_CURSOR" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA&contract_type=call&strike_price_min=130&strike_price_max=135&limit=10"
```

An empty `data.next_cursor` marks the last page. Start again from the first page if the cursor expires or you change the query.

## Response Fields

| Field | Description |
|-------|-------------|
| results | Snapshot array in `data`. Each `details.symbol` is a full contract code and `details.underlying_symbol` is the actual underlying. |
| results[].day | Session statistics for the contract. |
| results[].day.vwap | Optional. Volume-weighted average price for the session. |
| results[].day.timestamp | Optional. Session update time in Unix milliseconds (integer). |
| results[].day.timestamp_ns | Optional. Session update time in Unix nanoseconds (string). |
| next_cursor | Cursor for the next page. An empty string marks the last page. |

See [option snapshots](./api_options_snapshot) for the quote, trade and risk fields in each snapshot.
