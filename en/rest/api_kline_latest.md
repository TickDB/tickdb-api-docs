---
title: Latest Candlesticks
description: Get the latest available candlestick for each requested symbol at a given interval.
openapi: "openapi.en.yaml GET /v1/market/kline/latest"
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
- The latest candlestick may still be forming. Its values can change as trades occur.
- All symbols use the same `interval`. Check `time` for infrequently traded products, as the latest bar may be from an earlier interval.
- To query candlesticks by time range, use [Candlestick Data](./api_kline).

## Supported Markets

| Market | Examples |
|---|---|
| Forex | EURUSD, GBPUSD, USDJPY |
| Metals | XAUUSD, XAGUSD |
| Indices | SPX, NDX, DJI |
| US Stocks | AAPL.US, TSLA.US, MSFT.US |
| HK Stocks | 700.HK, 9988.HK, 3690.HK |
| A-Shares | 600519.SH, 000001.SZ, 920186.BJ |
| US Options | NVDA270104C00132000 |
| US Futures | ESH7, CLG7, GCG7, ZNH7 |
| China Futures | BU2609, IC2606, AP8888 |
| Hong Kong Futures | HSI8888, MHI8888, HTI8888 |
| Crypto | BTCUSDT, ETHUSDT, ADAUSDT |

## Candlestick Intervals

| `interval` | Period |
| --- | --- |
| `1m` | 1 minute |
| `3m` | 3 minutes |
| `5m` | 5 minutes |
| `15m` | 15 minutes |
| `30m` | 30 minutes |
| `1h` | 1 hour |
| `2h` | 2 hours |
| `4h` | 4 hours |
| `1d` | 1 day |
| `1w` | 1 week |
| `1M` | 1 month |

Lowercase `m` in `1m` means minutes, while uppercase `M` in `1M` means months.

## Request Parameters

| Parameter | Required | Description |
|-----------|----------|-------------|
| symbols | Yes | One or more symbols separated by commas, up to 50 per request. |
| interval | Yes | Candlestick interval, such as `1m` (one minute) or `1d` (one day). |
| type | No | Product type. If you receive `AMBIGUOUS_SYMBOL`, choose a type from the response. |
| adjust | No | Price adjustment. The default is `none` (unadjusted). A-shares, Hong Kong stocks and US stocks also support `forward` and `backward`. |

## Request Examples

This request retrieves the latest three-minute candle for each of two symbols.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/kline/latest?symbols=AAPL.US,00700.HK&interval=3m"
```

A batch response may include only some of the requested symbols. Match each entry in `data` by `symbol`. If `klines` is nonempty, `klines[0]` is the latest candlestick for that symbol.

## Response Fields

| Field | Description |
|-------|-------------|
| symbol | Trading Symbol |
| type | Product type |
| interval | K-line period |
| adjust | Applied price adjustment: `none`, `forward`, or `backward` |
| klines | The latest available candlestick for each symbol. |
| └─ time | Start of the candle in Unix milliseconds. |
| └─ open | Opening price |
| └─ high | Highest price |
| └─ low | Lowest price |
| └─ close | Closing price |
| └─ volume | Trading volume, in contracts for US options. |
| └─ quote_volume | Traded value, available for selected markets. |
| └─ open_interest | Open interest for supported futures markets |
