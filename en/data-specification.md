---
title: Data Specification
description: Symbol naming, timestamps, and K-line interval rules.
---

## Symbol Naming Rules

- Forex: `EURUSD`
- Metals: `XAUUSD`
- Indices: `SPX`
- US Stocks: `AAPL.US`
- US Options: `NVDA270104C00132000`
- HK Stocks: `700.HK`
- A-Shares: `000001.SZ` (Shenzhen), `600000.SH` (Shanghai), `920186.BJ` (Beijing)
- China Futures: `BU2609` (regular contract), `AP7777` (next continuous), `AP8888` (main continuous), `AP9999` (weighted continuous)
- US Futures: `ESH7`
- Hong Kong Futures: `HSI8888` (Hang Seng Index futures), `MHI8888` (Mini Hang Seng Index futures)
- Crypto: `BTCUSDT`

China futures use `market=CN` and `type=futures`. Regular contract codes change with the delivery month. Continuous symbols are intended for market tracking and do not represent deliverable contracts.

## US Options

The contract symbol `NVDA270104C00132000` has four parts.

| Part | Example | Meaning |
| --- | --- | --- |
| Option root | NVDA | May differ from the underlying symbol |
| Expiration date | 270104 | January 4, 2027 (YYMMDD) |
| Option type | C | C for call, P for put |
| Strike price | 00132000 | 132,000 ÷ 1,000 = $132 |

- Use the **underlying symbol** (such as NVDA) to query the [contract directory](./rest/api_options_contracts) or [chain snapshot](./rest/api_options_chain).
- Use the **full contract symbol** from the directory to get an [option snapshot](./rest/api_options_snapshot) or [subscribe to quotes](./websocket/websocket_quickstart#us-options-subscriptions).

## US Futures

Use `market=US` and `type=futures` in [Symbol Query](./rest/api_symbols) to find US futures contracts. For market data requests and subscriptions, pass the original contract symbol from the catalog, such as `ESH7`, with `type=futures`.

Contracts with different expiration dates have different symbols. After expiry, live quotes may be unavailable and the most recent trade may be from the last trading day. When you roll to a new contract, choose an unexpired contract from the catalog, update your REST requests and subscribe to the new symbol over WebSocket. For historical data, use the contract that traded during the period you want to query.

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

## Timestamp

- In option snapshots, `timestamp` is an integer in Unix milliseconds and `timestamp_ns` is a string representing the same instant in Unix nanoseconds.
- Follow each endpoint's field description for the time format and unit; do not assume every timestamp is in milliseconds.
- Unix timestamps are usually in milliseconds, but the capital-flow endpoint uses seconds. Dates may use `YYYY-MM-DD`; date-times may follow RFC 3339, for example `2026-09-21T05:30:00Z`.
- Unix timestamps identify UTC instants. Parse date-time strings using their included time-zone offset.

## Historical Futures Trades

Use `type=futures` for [historical trades](./rest/api_trades). China futures support delivery month contracts such as `TL2703` and main continuous contracts such as `TL8888`. The exchange assigns night sessions to a trading day. Quantities are in lots and timestamps are in Unix milliseconds with one-second precision (`time_precision=second`). For US futures, use the original contract symbol such as `ESZ6` and the trading session end date.

## Trade Direction

The `side` field is optional on trade objects. It can be `buy`, `sell`, or `neutral` when the market supplies direction data. Historical China futures trades return `unknown` when direction is unavailable.
