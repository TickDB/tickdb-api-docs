---
title: Option Contracts
description: Find full option contract codes by underlying, expiration date, strike price and contract type.
openapi: "openapi.en.yaml GET /v1/market/options/contracts"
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

- To find an underlying symbol, use [Symbol Query](./api_symbols) with `market=US&type=options` and read `data.products[].symbol`.
- To compare quotes and Greeks across contracts for one underlying, use the [chain snapshot](./api_options_chain).

## Supported Markets

| Market | Example Underlying Symbols |
|---|---|
| US Options | NVDA, SPY |

## Request Parameters

| Parameter | Required | Description |
|-----------|----------|-------------|
| symbol | Yes | One underlying symbol, such as `NVDA`, up to 64 characters. |
| contract_type | No | `call` or `put`. Omit to include both. |
| expiration_date | No | Exact expiration date (`YYYY-MM-DD`). Omit both expiration bounds when using this filter. |
| expiration_date_from | No | Earliest expiration date, inclusive (`YYYY-MM-DD`). |
| expiration_date_to | No | Latest expiration date, inclusive (`YYYY-MM-DD`). |
| strike_price | No | Exact nonnegative strike, including decimal values. Omit both strike bounds when using this filter. |
| strike_price_min | No | Minimum strike, inclusive and nonnegative. |
| strike_price_max | No | Maximum strike, inclusive and nonnegative. |
| expired | No | Defaults to `false` for unexpired contracts. Set to `true` to search expired contracts. |
| limit | No | Page size from 1 to 1,000. Defaults to 100. |
| offset | No | Number of contracts to skip, from 0 to 20000. Defaults to 0. For larger result sets, split the query by expiration date or strike. |

Expiration and strike ranges can have a lower bound, an upper bound, or both.

## Request Examples

This example selects the NVDA $132 call expiring on January 4, 2027.

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/contracts?symbol=NVDA&expiration_date=2027-01-04&strike_price=132&contract_type=call"
```

## Response Fields

The fields below are in `data`. A page with no contracts has an empty `products` array.

| Field | Description |
|-------|-------------|
| products | Contracts on this page, sorted by expiration date, strike price, contract type and contract code in ascending order. |
| products[].symbol | Full contract code, such as `NVDA270104C00132000`. |
| products[].name | Contract name. |
| products[].underlying_symbol | Actual underlying symbol, such as `NVDA`. It can differ from the contract root. |
| products[].market | Market code, `US`. |
| products[].type | Product type, `options`. |
| products[].contract_type | Option type, either `call` or `put`. |
| products[].exercise_style | Exercise style, either `american` or `european`. |
| products[].expiration_date | Contract expiration date in `YYYY-MM-DD` format. |
| products[].shares_per_contract | Shares per contract (100 in this example). For index options, check the contract terms for the settlement multiplier. |
| products[].strike_price | Strike price, 132 in the example. |
| pagination | Keep the filters unchanged and set the next `offset` to `pagination.offset + pagination.count`. Stop when the sum reaches `pagination.total` or the page is empty. |
| pagination.limit | Maximum contracts per page. |
| pagination.offset | Requested offset. |
| pagination.count | Number of contracts returned on this page. |
| pagination.total | Total contracts matching the filters. |
