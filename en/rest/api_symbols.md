---
title: Symbol Query
description: Find instruments by market and product type, then use their symbols to request quotes or subscribe to updates.
openapi: "openapi.en.yaml GET /v1/symbols/available"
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

The `market` parameter is case-insensitive.

Sign in to [TickDB](https://tickdb.ai) and select [**Explore Markets**](https://tickdb.ai/dashboard?tab=markets) in the left sidebar of the Dashboard.

1. Browse by market and product type, or search by symbol or name.
2. Check the name and market, then click the code in the **Symbol** column to copy it for your API request.
3. Select an API key and click **Ticker** or **K-Line** on the right to view market data and sample requests.

If you can't find a product, click **Request this symbol** at the top of the page.

## Markets & Product Types

Filter by `market`, `type`, or both. For example, `type=stock` lists all stocks and `market=HK&type=stock` limits the results to Hong Kong stocks.

| market | type | Description | Example symbol | Approx. count |
|---|---|---|---|---|
| GLOBAL | forex | Forex pairs and precious metals | EURUSD, XAUUSD | 1,200+ |
| GLOBAL | indices | Global indices | SPX | 13,300+ |
| GLOBAL | crypto | Cryptocurrencies | BTCUSDT | 800+ |
| US | stock | US stocks | AAPL | 14,300+ |
| US | options | US option underlyings | NVDA | `pagination.total` |
| US | futures | US futures | ESH7 | 48,000+ |
| HK | stock | Hong Kong stocks | 700 | 3,300+ |
| HK | indices | Hong Kong indices | HSI | 5 |
| HK | futures | Hong Kong futures | HSI8888 | 100+ |
| CN | stock | A-shares | 600519 | 7,500+ |
| CN | indices | A-share indices | 000001 | 500+ |
| CN | futures | China futures | IF8888 | 900+ |

`data.pagination.total` gives the number of matching products. For options, use the returned underlying symbol to look up full contract codes in the [contract directory](./api_options_contracts).

## Request Examples

### Filter by market and type

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=HK&type=stock&limit=3"
```

Read the product code from `data.products[].symbol`. For example, Tencent is listed as `700` in Hong Kong. Pass `symbols=700.HK` to the [ticker endpoint](./api_ticker). See [symbol formats](../data-specification) for other markets.

### Get the next page

Keep the filters and `limit` unchanged. Add `data.pagination.count` to `offset`. For example, if the first page contains three products, request the next page with `offset=3`.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=HK&type=stock&limit=3&offset=3"
```

In `data.pagination`, stop when `offset + count` reaches `total`.

## Request Parameters

| Parameter | Required | Description |
|-----------|----------|-------------|
| type | No | Product type filter: stock, crypto, forex, indices, futures, options |
| market | No | Market filter: GLOBAL, US, HK, CN |
| exchange | No | Filter US futures by exchange, such as `CME`. |
| category | No | Filter US futures by category, such as `equity`. See [category codes](../data-specification). |
| limit | No | Number of results per page, default 100, max 1000 |
| offset | No | Pagination offset, default 0 |

## Response Fields

| Field | Description |
|-------|-------------|
| products | Array of products |
| └─ symbol | Product symbol. For `type=options`, this is the underlying symbol. |
| └─ name | Product name |
| └─ market | Market code |
| └─ type | Product type (stock/crypto/forex/indices/futures/options) |
| └─ exchange | Optional exchange code, such as `CME`. |
| └─ category | Optional product category, such as `equity`. |
| └─ currency | Trading currency (CNY/USD/HKD/USDT) |
| └─ is_active | Whether the symbol is active |
| └─ updated_at | Last updated time as an RFC 3339 date-time string with a time-zone offset |
| summary | Statistics for the full product catalog |
| └─ total_products | Total number of products |
| └─ by_market | Count by market |
| └─ by_type | Count by type |
| └─ last_updated | Last updated time as an RFC 3339 date-time string with a time-zone offset |
| pagination | Pagination information |
| └─ limit | Page size |
| └─ offset | Offset |
| └─ total | Total products matching the filters |
| └─ count | Number of items returned in current page |
