---
title: Candlestick Data
description: Get open, high, low, close and volume for one symbol by candlestick interval and time range.
openapi: "openapi.en.yaml GET /v1/market/kline"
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

The Free plan covers recent candlesticks only. Omit `start_time` and `end_time`.

## Notes

- The last candlestick in the result may still be forming; its price and volume may continue to change.
- When backtesting stocks, record the query time and adjustment mode. You can also store unadjusted bars and calculate adjusted prices with [adjustment factors](./api_ex_factors).
- To get the latest candlestick for multiple symbols in one request, use [Latest Candlesticks](./api_kline_latest).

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
| symbol | Yes | One symbol, such as `700.HK`. |
| interval | Yes | Candlestick interval, such as `1m` (one minute) or `1d` (one day). |
| limit | No | Number of candlesticks to return. Defaults to 100, up to 1,000. |
| start_time | No | Start timestamp (milliseconds) |
| end_time | No | End timestamp (milliseconds) |
| type | No | Product type. If you receive `AMBIGUOUS_SYMBOL`, choose a type from the response. |
| adjust | No | Price adjustment. The default is `none` (unadjusted). A-shares, Hong Kong stocks and US stocks also support `forward` and `backward`. |

## Request Examples

### Get recent candlesticks

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/kline?symbol=700.HK&interval=1h"
```

`data.klines` lists bars in ascending time order. Plot `time` against `close` to chart closing prices.

### Query a time range

Pass both `start_time` and `end_time`. This example requests hourly bars for `700.HK` from 13:00 through 14:59 Hong Kong time on March 12, 2026.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/kline?symbol=700.HK&interval=1h&start_time=1773291600000&end_time=1773298799999"
```

## Response Fields

| Field | Description |
|-------|-------------|
| symbol | Trading Symbol |
| type | Product type |
| interval | K-line period |
| adjust | Applied price adjustment mode: `none`, `forward`, or `backward` |
| klines | Candlesticks in chronological order. |
| └─ time | Start of the candle in Unix milliseconds. |
| └─ open | Opening price |
| └─ high | Highest price |
| └─ low | Lowest price |
| └─ close | Closing price |
| └─ volume | Trading volume, in contracts for US options. |
| └─ quote_volume | Traded value, available for selected markets. |
| └─ open_interest | Open interest for supported futures markets |
