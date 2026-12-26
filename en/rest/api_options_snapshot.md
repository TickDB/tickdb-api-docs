---
title: Option Snapshots
description: Get quotes, trades, Greeks and implied volatility by full option contract code.
openapi: "openapi.en.yaml GET /v1/market/options/snapshot"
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

- Use the full code from [Option Contracts](./api_options_contracts). When a sample contract expires, replace it with an unexpired one.
- Contracts can have different underlyings and expiration dates. Each distinct contract appears once in the results.
- If a contract has no trades, `day` and `last_trade` may be empty objects (`{}`).

## Supported Markets

| Market | Example Contract Codes |
|---|---|
| US Options | NVDA270104C00132000, SPY270219P00680000 |

## Request Parameters

| Parameter | Required | Description |
|-----------|----------|-------------|
| symbols | Yes | 1–50 comma-separated full contract codes. Duplicates count toward the limit. |

## Request Examples

Get snapshots for an NVDA call and a SPY put.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot?symbols=NVDA270104C00132000,SPY270219P00680000"
```

## Response Fields

| Field | Description |
|-------|-------------|
| data | Array of available snapshots. Match contracts by `details.symbol`. |
| unavailable_symbols | Optional array of contract codes for which no snapshot was returned. |

The fields below also apply to each entry in `data.results[]` for [option chain snapshots](./api_options_chain). Unavailable fields may be absent or `null`.

`timestamp` is an integer in Unix milliseconds. `timestamp_ns` is a string in Unix nanoseconds.

### Contract Terms

| Field | Description |
|-------|-------------|
| details | Contract terms. |
| details.symbol | Full option contract code. |
| details.underlying_symbol | Actual underlying symbol, such as `NVDA`. It can differ from the contract root. For example, contracts with the root `SPXW` have `SPX` as their underlying. |
| details.contract_type | Option type, either `call` or `put`. |
| details.exercise_style | Exercise style, either `american` or `european`. |
| details.expiration_date | Contract expiration date in `YYYY-MM-DD` format. |
| details.shares_per_contract | Shares per contract. For index options, check the contract terms for the settlement multiplier. |
| details.strike_price | Strike price. |

### Session Statistics

| Field | Description |
|-------|-------------|
| day | Session statistics for the contract. |
| day.open | Opening price. |
| day.high | High for the day. |
| day.low | Low for the day. |
| day.close | Closing price as of this update. It can differ from the latest trade during the session. |
| day.prev_close | Previous trading day’s close. |
| day.price_change | Change from the previous close. |
| day.price_change_percent | Percentage change from the previous close. A value of `-17` means a 17% decline. Do not multiply it by 100. |
| day.volume | Contracts traded during the day. |

### Best Bid and Ask

| Field | Description |
|-------|-------------|
| last_quote | Latest best bid and ask for the contract. |
| last_quote.bid_price | Best bid price. |
| last_quote.bid_quantity | Number of contracts at the best bid. |
| last_quote.bid_exchange | Numeric exchange ID for the best bid. |
| last_quote.ask_price | Best ask price. |
| last_quote.ask_quantity | Number of contracts at the best ask. |
| last_quote.ask_exchange | Numeric exchange ID for the best ask. |
| last_quote.midpoint | Average of the best bid and ask prices. |
| last_quote.timestamp | Quote update time in Unix milliseconds (integer). |
| last_quote.timestamp_ns | Quote update time in Unix nanoseconds (string). |

### Last Trade

| Field | Description |
|-------|-------------|
| last_trade | Latest trade in this contract. |
| last_trade.price | Execution price. |
| last_trade.quantity | Number of contracts traded in this execution. |
| last_trade.exchange | Numeric ID of the execution venue. |
| last_trade.conditions | Array of integer trade condition codes. |
| last_trade.timestamp | Time the securities information processor (SIP) received the trade in Unix milliseconds (integer). |
| last_trade.timestamp_ns | Time the securities information processor (SIP) received the trade in Unix nanoseconds (string). |

### Greeks and Valuation

| Field | Description |
|-------|-------------|
| greeks | Estimated sensitivities of the theoretical option price. |
| greeks.delta | Approximate change in the option price for a one-unit rise in the underlying. |
| greeks.gamma | Approximate change in delta for a one-unit rise in the underlying. |
| greeks.theta | Sensitivity of the option price to the passage of time (time decay). |
| greeks.vega | Sensitivity of the option price to changes in implied volatility. |
| implied_volatility | Implied volatility as a ratio. For example, `0.245` means 24.5%. |
| open_interest | Number of outstanding contracts, measured separately from daily trading volume. |
| break_even_price | Break-even price of the underlying at expiration. |
| fair_market_value | Estimated fair market value of the option. |
| fair_market_value_timestamp | Fair market value update time in Unix milliseconds (integer). |
| fair_market_value_timestamp_ns | Fair market value update time in Unix nanoseconds (string). |
