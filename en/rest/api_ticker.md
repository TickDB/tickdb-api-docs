---
title: Ticker Snapshot
description: Get the latest quotes for one or more symbols, including the last trade price, percentage change, volume, bid and ask.
openapi: "openapi.en.yaml GET /v1/market/ticker"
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

- `data` is always an array. Results follow the order of valid symbols in the request.
- Each quote includes `symbol`, `last_price` and `timestamp`. Other fields vary by market and trading session.

## Supported Markets

| Market | Examples | `type` |
|---|---|---|
| Forex | EURUSD, GBPUSD, USDJPY | forex |
| Metals | XAUUSD, XAGUSD | forex |
| Indices | SPX, NDX, DJI | indices |
| US Stocks | AAPL.US, NVDA.US, TSLA.US | stock |
| HK Stocks | 700.HK, 9988.HK, 3690.HK | stock |
| A-Shares | 600519.SH, 000001.SZ, 920186.BJ | stock |
| US Options | NVDA270104C00132000 | options |
| US Futures | ESH7, CLG7, GCG7, ZNH7 | futures |
| China Futures | BU2609, IC2606, AP8888 | futures |
| Hong Kong Futures | HSI8888, MHI8888, HTI8888 | futures |
| Crypto | BTCUSDT, ETHUSDT, ADAUSDT | crypto |

## Request Parameters

| Parameter | Required | Description |
|-----------|----------|-------------|
| symbols | Yes | One or more symbols separated by commas, up to 50 per request. |
| type | No | Product type. Omit it when the symbol is unambiguous. |

If the API returns `AMBIGUOUS_SYMBOL`, choose the matching value from `data.available_types[].type` and retry with that `type`.

Use the market suffix for stocks and the full contract code for futures and options. See [symbol formats](../data-specification).

## Request Examples

### Query multiple symbols

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/ticker?symbols=700.HK,AAPL.US"
```

Match entries in the `data` array by `symbol` and read `last_price` for the latest trade price. For continuous updates, [subscribe to ticker messages](../websocket/ticker).

### Query one symbol

Pass a single code in `symbols`.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/ticker?symbols=EURUSD"
```

## Response Fields

| Field | Description |
|-------|-------------|
| symbol | Trading Symbol |
| name | Product name |
| type | Product type |
| category | Product category, such as `etf` or `equity`. |
| last_price | Last traded price |
| open | Opening price for the trading day or session, or for the applicable reporting window for crypto. |
| prev_close | Previous close or reference price. US futures use the previous session’s settlement price. Crypto uses the reference price for the reporting window. |
| bid_price | Best bid price |
| ask_price | Best ask price |
| volume_24h | Cumulative trading volume, typically over the last 24 hours for crypto or the trading day or session for traditional markets. |
| quote_volume_24h | Traded value over the same period as `volume_24h`. |
| high_24h | High over the same period as `volume_24h`. |
| low_24h | Low over the same period as `volume_24h`. |
| price_change_24h | Price change over the same period as `volume_24h`. |
| price_change_percent_24h | Percentage price change to two decimal places. |
| timestamp | Unix milliseconds. For US options, this is the last trade time. Bid and ask prices can update independently. |
| pre_market_quote | Pre-market quote for products with extended trading hours, such as US stocks. |
| ├─ last_done | Latest pre-market trade price |
| ├─ timestamp | Pre-market quote timestamp (milliseconds, UTC) |
| ├─ volume | Pre-market volume |
| ├─ quote_volume | Pre-market traded value |
| ├─ high | Pre-market high price |
| ├─ low | Pre-market low price |
| └─ prev_close | Pre-market reference close |
| post_market_quote | Post-market quote for products with extended trading hours, such as US stocks. |
| ├─ last_done | Latest post-market trade price |
| ├─ timestamp | Post-market quote timestamp (milliseconds, UTC) |
| ├─ volume | Post-market volume |
| ├─ quote_volume | Post-market traded value |
| ├─ high | Post-market high price |
| ├─ low | Post-market low price |
| └─ prev_close | Post-market reference close |
| overnight_quote | Overnight quote for products with extended trading hours, such as US stocks. |
| ├─ last_done | Latest overnight trade price |
| ├─ timestamp | Overnight quote timestamp (milliseconds, UTC) |
| ├─ volume | Overnight volume |
| ├─ quote_volume | Overnight traded value |
| ├─ high | Overnight high price |
| ├─ low | Overnight low price |
| └─ prev_close | Overnight reference close |
