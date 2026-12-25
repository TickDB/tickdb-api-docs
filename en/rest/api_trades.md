---
title: Tick-by-Tick Trades
description: Get recent trades or historical tick-by-tick trades for China and US futures.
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

## Notes

Omit `date`, `start_time`, and `end_time` to query recent trades. US futures trade objects omit `side` in both recent and historical results. Trade timestamps are Unix milliseconds in UTC.

## Markets with Recent Trades

| Market | Examples |
|---|---|
| US Stocks | AAPL.US, TSLA.US, MSFT.US, SPY.US (ETF) |
| HK Stocks | 700.HK, 9988.HK, 3690.HK, 2800.HK (ETF) |
| A-Shares | 600519.SH, 000001.SZ, 920186.BJ, 510300.SH (ETF) |
| US Futures | ESH7, CLG7, GCG7, ZNH7 |
| China Futures | BU2609, IC2606, AP8888 |
| Hong Kong Futures | HSI8888, MHI8888, HTI8888 |
| Crypto | BTCUSDT, ETHUSDT, ADAUSDT |

## Request Parameters

| Parameter | Required | Description |
|-----------|----------|-------------|
| symbol | Yes | Trading symbol. For China futures, use a delivery month contract such as `TL2703` or a main continuous contract such as `TL8888`. For US futures, use the original contract symbol from the catalog, such as `ESH7`. |
| limit | No | Number of trades to return. Recent trades default to 100 and return up to 1,000. Historical China and US futures trades default to 1,000 and return up to 10,000. |
| type | No | Symbol type, optional. Not required when the symbol is unambiguous; if the API returns an `AMBIGUOUS_SYMBOL` error, pass the value as indicated. Values: `stock`, `indices`, `crypto`, `forex`, `futures`. Pass `futures` for China and US futures historical trades. |
| date | No | Historical date (`YYYYMMDD`). Use the exchange trading day for China futures and the trading session end date for US futures. Omit `start_time` and `end_time` when using `date`. |
| start_time | No | Inclusive start of a historical range for China and US futures, in RFC 3339 or Unix milliseconds. Supply with `end_time` and omit `date`. |
| end_time | No | Inclusive end in RFC 3339 or Unix milliseconds. Supply with `start_time` and use a later time. For China futures, the dates in Beijing time must be at most 365 days apart. For US futures, elapsed time cannot exceed 365 × 24 hours. |

## US Futures Recent Trades

> US futures contracts expire. Before running this example, choose an unexpired contract from the [product catalog](./api_symbols). Update the symbol when you roll to a new contract.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESH7&type=futures&limit=5"
```

## Historical Trades for China and US Futures

Choose a contract from the [symbol catalog](./api_symbols) and pass `type=futures`. Use either `date` or both `start_time` and `end_time`. The two modes are mutually exclusive.

| Market | Meaning of `date` | Maximum range |
|---|---|---|
| China futures | Exchange trading day, including the night session assigned to that day | Up to 365 calendar days between dates in Beijing time (UTC+8) |
| US futures | Trading session end date, even if the session began the previous day | Up to 365 × 24 hours of elapsed time |

Both endpoints are inclusive. The end must be later than the start. Historical results are in ascending order by execution time, with a default limit of 1,000 trades and a maximum of 10,000.

### China Futures

If more than `limit` trades match, the API keeps the most recent `limit` trades in the requested period. This request retrieves the last trade for the main continuous contract `TL8888` on the December 11, 2026 trading day.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=TL8888&type=futures&date=20261211&limit=1"
```

This trade excerpt shows a quantity of 2 lots. The timestamp is in Unix milliseconds with one-second precision. Multiple trades can share the same timestamp.

```json
{
  "price": "119.49",
  "quantity": "2",
  "side": "buy",
  "timestamp": 1796973299000,
  "time_precision": "second"
}
```

Query the `AU8888` night session from 21:00 to 21:01 Beijing time on December 10, 2026. This minute belongs to the December 11 trading day.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=AU8888&type=futures&start_time=1796907600000&end_time=1796907660000&limit=20"
```

### US Futures

Query `ESZ6` by trading session end date.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&date=20261204&limit=10"
```

Query `ESZ6` by time range using RFC 3339 timestamps.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&start_time=2026-12-04T14%3A30%3A07Z&end_time=2026-12-04T14%3A31%3A07Z&limit=25"
```

The same range expressed in Unix milliseconds.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&start_time=1796394607000&end_time=1796394667000&limit=25"
```

Excerpt from the first trade object returned by the time-range request above.

```json
{
  "price": "7357.75",
  "quantity": "1",
  "timestamp": 1796394607000
}
```

## Response Fields

| Field | Description |
|-------|-------------|
| symbol | Trading symbol |
| type | Product type |
| trades | Historical trades for China and US futures are sorted by execution time in ascending order. A period with no trades returns HTTP 200 with `data.trades` set to `[]`. |
| └─ id | Trade ID |
| └─ price | Trade execution price |
| └─ quantity | Trade quantity. Historical China futures trades use lots. |
| └─ side | Optional trade direction, `buy`, `sell` or `neutral`. Historical China futures trades use `unknown` when direction is unavailable. US futures omit this field. |
| └─ timestamp | Trade execution time (milliseconds, UTC) |
| └─&nbsp;time_precision | Historical China futures trades return `second`, indicating one-second timestamp precision. |
| └─&nbsp;open_interest_change | Change in open interest, returned when data is available for the applicable futures market. |
| └─&nbsp;position_effect | Position effect, returned when data is available for the applicable futures market. See values below. |

### `position_effect` Values

| Category | Values |
|----------|--------|
| Open | `long_open`<br />`short_open`<br />`both_open` |
| Close | `long_close`<br />`short_close`<br />`both_close` |
| Transfer | `long_transfer`<br />`short_transfer` |
