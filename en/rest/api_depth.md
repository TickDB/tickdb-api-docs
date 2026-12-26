---
title: Order Book
description: Get real-time bid and ask prices and order quantities at each price level for one symbol.
openapi: "openapi.en.yaml GET /v1/market/depth"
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

- Query one symbol per request. Each level contains a price and a quantity, both returned as strings.
- Depth depends on the market and available quotes. You may receive fewer levels when the market is closed or liquidity is limited.

## Supported Markets

| Market (levels per side) | Example symbol |
| --- | --- |
| US Stocks (1) | AAPL.US |
| HK Stocks (10) | 700.HK |
| A-Shares (5) | 600519.SH |
| US Options (1) | NVDA270104C00132000 |
| US Futures (1) | ESH7 |
| China Futures (1) | RB8888 |
| Hong Kong Futures (10) | HSI8888 |
| Crypto (up to 1,000) | BTCUSDT |

## Request Parameters

| Parameter | Description |
| --- | --- |
| symbol | Required. Trading symbol, such as `700.HK`. |
| type | Optional. If you receive `AMBIGUOUS_SYMBOL`, specify a product type from the response. |

## Request Example

This example retrieves the order book for the Hong Kong stock `700.HK`.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/depth?symbol=700.HK"
```

`data.bids[0]` and `data.asks[0]` are the best bid and ask. Each level is a `[price, quantity]` pair. An empty array means there are no quotes on that side.

## Response Fields

| Field | Description |
| --- | --- |
| symbol | Trading symbol. |
| type | Product type. |
| timestamp | Order book update time in Unix milliseconds. |
| bids | Bid levels as `[price, quantity]` pairs, sorted by price from highest to lowest. |
| asks | Ask levels as `[price, quantity]` pairs, sorted by price from lowest to highest. |
| midpoint | Average of the best bid and ask prices, returned as a string for US options only. |
