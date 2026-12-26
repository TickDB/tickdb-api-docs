---
title: Tick-by-Tick Trades
description: Get the price, quantity and time of each trade for one symbol. Some markets also support historical queries by date or time range.
openapi: "openapi.en.yaml GET /v1/market/trades"
contextual:
  options:
    - copy
    - view
---

## Plan Access

| Plan | Available |
|---|:---:|
| Free | ❌ |
| Starter | ✅ |
| Professional | ✅ |
| Full-Market Plans (A-Shares, HK Stocks, US Stocks) | ✅ |
| Enterprise | ✅ |

## Markets with Recent Trades

| Market | Examples |
|---|---|
| US Stocks | AAPL.US, TSLA.US, MSFT.US, SPY.US (ETF) |
| HK Stocks | 700.HK, 9988.HK, 3690.HK, 2800.HK (ETF) |
| A-Shares | 600519.SH, 000001.SZ, 920186.BJ, 510300.SH (ETF) |
| US Options | NVDA270104C00132000 |
| US Futures | ESH7, CLG7, GCG7, ZNH7 |
| China Futures | BU2609, IC2606, AP8888 |
| Hong Kong Futures | HSI8888, MHI8888, HTI8888 |
| Crypto | BTCUSDT, ETHUSDT, ADAUSDT |

## Request Parameters

| Parameter | Required | Description |
|-----------|----------|-------------|
| symbol | Yes | One symbol per request. For contracts, use the full contract code. |
| limit | No | Number of trades to return. Recent trades default to 100 and return up to 1,000. Historical queries accept 1–10,000 and default to 1,000. |
| type | No | Product type. For ambiguous symbols, follow the `AMBIGUOUS_SYMBOL` prompt. |
| date | No | Date in `YYYYMMDD` format. Omit it when specifying a time range. |
| start_time | No | Inclusive start in RFC 3339 or Unix milliseconds. Supply it with `end_time`. |
| end_time | No | Inclusive end in RFC 3339 or Unix milliseconds. It must be later than `start_time`. |

## Get Recent Trades

Omit the date and time parameters. This example retrieves the three most recent trades for `700.HK`.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=700.HK&limit=3"
```

For each entry in `data.trades`, read the execution price from `price`, the size from `quantity` and the trade time from `timestamp`.

## Get Historical Trades

The following markets support historical queries by date or time range.

| Market (`type`) | Meaning of `date` | Maximum range | If more than `limit` match |
|---|---|---|---|
| US Options (`options`) | Trade date | 365 calendar days apart | Earliest trades |
| China futures (`futures`) | Trading day, including its night session | 365 calendar days apart in Beijing time | Latest trades |
| US futures (`futures`) | Session end date | 365 × 24 hours | Latest trades |

### Query by Date

Get the first three trades for `SPY261222C00725000` on December 22, 2026.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=SPY261222C00725000&type=options&date=20261222&limit=3"
```

### Query by Time Range

Get the last 25 trades for `ESZ6` between 14:30:07 and 14:31:07 UTC on December 4, 2026.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&start_time=1796394607000&end_time=1796394667000&limit=25"
```

## Response Fields

| Field | Description |
|-------|-------------|
| symbol | Trading symbol |
| type | Product type |
| trades | List of trades. Historical results are chronological. A period with no trades returns HTTP 200 and an empty array (`[]`). |
| └─ id | Trade identifier. Read it as a string. |
| └─ price | Trade execution price |
| └─ quantity | Trade quantity. US options use contracts. Historical China futures trades use lots. |
| └─ side | Optional trade direction, `buy`, `sell` or `neutral`. Historical China futures trades use `unknown` when direction is unavailable. |
| └─ trade_session | Optional. US extended trading session, one of `pre_market`, `post_market`, or `overnight`. |
| └─ timestamp | Trade time in Unix milliseconds (UTC). Multiple trades can share a millisecond, so a timestamp alone cannot identify duplicates. |
| └─&nbsp;time_precision | Historical China futures trades return `second`, indicating one-second timestamp precision. |
| └─&nbsp;open_interest_change | Change in open interest for supported futures markets |
| └─&nbsp;position_effect | Position effect for supported futures markets. See the values below. |

### `position_effect` Values

| Category | Values |
|----------|--------|
| Open | `long_open`<br />`short_open`<br />`both_open` |
| Close | `long_close`<br />`short_close`<br />`both_close` |
| Transfer | `long_transfer`<br />`short_transfer` |
