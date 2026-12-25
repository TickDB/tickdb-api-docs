---
title: Symbol Query
description: Query products supported by TickDB, covering forex, indices, US stocks, HK stocks, A-shares, futures, and crypto markets, with the product list continuously growing.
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
- Market codes are case-insensitive
- You can also browse and search all supported products in the [TickDB Dashboard](https://tickdb.ai) product management page

<Frame>
  <img src="/symbols.png" alt="TickDB Dashboard - Product Query" />
</Frame>

## Markets & Product Types

Use `market` and `type` parameters to filter products flexibly. They can be used individually or combined.

| market | type | Description | Volume |
|--------|------|-------------|--------|
| GLOBAL | forex | Forex pairs & precious metals | 1,200+ |
| GLOBAL | indices | Market indices | 13,300+ |
| GLOBAL | crypto | Cryptocurrency pairs | 800+ |
| US | stock | US stocks | 14,300+ |
| US | futures | US Futures | 48,000+ |
| HK | stock | Hong Kong stocks | 3,300+ |
| CN | stock | A-shares | 7,500+ |
| CN | futures | China futures | 1,000+ |
| HK | futures | Hong Kong futures | 200+ |

- `market` filters by specific market, e.g. `market=CN` returns A-shares and China futures
- `type` filters by product category, e.g. `type=stock` returns all stocks across US + HK + CN
- Combined: `market=HK&type=stock` returns only HK stocks
- Combined: `market=HK&type=futures` returns only Hong Kong futures

## US Futures

Use `market=US` and `type=futures` to find US futures. You can combine `exchange` and `category` to return contracts that match both filters.

The example symbol `ESH7` identifies a specific contract and does not roll over automatically. Before requesting or subscribing to live data, check that the contract has not expired and use the exact `symbol` returned by the catalog.

The available exchange codes (`exchange`) are `CME`, `CBOT`, `NYMEX`, and `COMEX`.

| `category` | Category |
| --- | --- |
| `energy` | Energy |
| `freight` | Freight |
| `equity` | Equity indices and equities |
| `metals` | Metals |
| `agricultural` | Agricultural products |
| `weather` | Weather |
| `commodity_index` | Commodity indices |
| `foreign_exchange` | Foreign exchange |
| `interest_rate` | Interest rates |
| `housing` | Housing |

Query CME equity contracts with a page size of 3.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=US&type=futures&exchange=CME&category=equity&limit=3&offset=0"
```

For the next page, keep the same filters and `limit` and increase `offset` to `3`. Compare `pagination.offset + pagination.count` with `pagination.total` to check whether another page is available.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=US&type=futures&exchange=CME&category=equity&limit=3&offset=3"
```

## Request Parameters

| Parameter | Required | Description |
|-----------|----------|-------------|
| type | No | Product type filter: stock, crypto, forex, indices, futures |
| market | No | Market filter: GLOBAL, US, HK, CN |
| exchange | No | US futures exchange filter. Values are `CME`, `CBOT`, `NYMEX`, and `COMEX`. |
| category | No | US futures category filter. Values are `energy`, `freight`, `equity`, `metals`, `agricultural`, `weather`, `commodity_index`, `foreign_exchange`, `interest_rate`, and `housing`. |
| limit | No | Number of results per page, default 100, max 1000 |
| offset | No | Pagination offset, default 0 |

## Response Fields

| Field | Description |
|-------|-------------|
| products | Array of products |
| └─ symbol | Product symbol code |
| └─ name | Product name |
| └─ market | Market code |
| └─ type | Product type (stock/crypto/forex/indices/futures) |
| └─ exchange | Exchange code, such as `CME`, when available in the catalog. |
| └─ category | Product category code, such as `equity`, when available in the catalog. |
| └─ currency | Trading currency (CNY/USD/HKD/USDT) |
| └─ is_active | Whether the symbol is active |
| └─ updated_at | Last updated time as an RFC 3339 date-time string with a time-zone offset |
| summary | Summary information |
| └─ total_products | Total number of products |
| └─ by_market | Count by market |
| └─ by_type | Count by type |
| └─ last_updated | Last updated time as an RFC 3339 date-time string with a time-zone offset |
| pagination | Pagination information |
| └─ limit | Page size |
| └─ offset | Offset |
| └─ total | Total count |
| └─ count | Number of items returned in current page |
