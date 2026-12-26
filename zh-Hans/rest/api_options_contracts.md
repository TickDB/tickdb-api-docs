---
title: 期权合约目录
description: 按标的、到期日、行权价和期权方向筛选合约，获取完整合约代码。
openapi: "openapi.yaml GET /v1/market/options/contracts"
contextual:
  options:
    - copy
    - view
---

## 套餐权限

| 套餐 | 可用 |
|---|:---:|
| 免费版 | ✅ |
| 基础版 | ✅ |
| 专业版 | ✅ |
| 全量套餐（A 股、港股、美股） | ✅ |
| 企业版 | ✅ |

## 注意事项

- 在[产品查询](./api_symbols)中传入 `market=US&type=options`，从 `data.products[].symbol` 获取标的代码。
- 要比较同一标的下各合约的报价和 Greeks，可直接查询[整链快照](./api_options_chain)。

## 支持的市场

| 市场 | 标的代码示例 |
|---|---|
| 美股期权 | NVDA, SPY |

## 请求参数

| 参数名 | 是否必须 | 描述 |
|--------|----------|------|
| symbol | 是 | 传一个标的代码，如 `NVDA`，最长 64 个字符。 |
| contract_type | 否 | `call` 为看涨，`put` 为看跌。省略时查询两种方向。 |
| expiration_date | 否 | 指定到期日（`YYYY-MM-DD`）。不能与到期日范围同时使用。 |
| expiration_date_from | 否 | 最早到期日，含当日（`YYYY-MM-DD`）。 |
| expiration_date_to | 否 | 最晚到期日，含当日（`YYYY-MM-DD`）。 |
| strike_price | 否 | 指定非负行权价，支持小数。不能与行权价范围同时使用。 |
| strike_price_min | 否 | 最低行权价，非负，含此值。 |
| strike_price_max | 否 | 最高行权价，非负，含此值。 |
| expired | 否 | 默认 `false`，查询未到期合约。传 `true` 查询已到期合约。 |
| limit | 否 | 每页 1–1000 条，默认 100。 |
| offset | 否 | 跳过的合约数，范围 0–20000，默认 0。超过上限时，可按到期日或行权价拆分查询。 |

按到期日或行权价范围筛选时，可只指定上限或下限。

## 请求示例

查询 2027 年 1 月 4 日到期、行权价为 132 美元的 NVDA 看涨期权。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/contracts?symbol=NVDA&expiration_date=2027-01-04&strike_price=132&contract_type=call"
```

## 返回字段说明

以下字段位于 `data` 中。本页没有合约时，`products` 为空数组。

| 字段 | 说明 |
|------|------|
| products | 本页的合约列表，按到期日、行权价、期权方向和合约代码依次升序排列。 |
| products[].symbol | 完整合约代码，如 `NVDA270104C00132000`。 |
| products[].name | 合约名称。 |
| products[].underlying_symbol | 实际标的代码，如 `NVDA`。合约代码的根符号可能与标的代码不同。 |
| products[].market | 市场代码为 `US`。 |
| products[].type | 产品类型为 `options`。 |
| products[].contract_type | 期权方向，`call` 为看涨，`put` 为看跌。 |
| products[].exercise_style | 行权方式，`american` 为美式，`european` 为欧式。 |
| products[].expiration_date | 合约到期日，格式为 `YYYY-MM-DD`。 |
| products[].shares_per_contract | 每张合约对应的股数。本例为 100。指数期权的结算乘数须另查合约规则。 |
| products[].strike_price | 合约行权价，示例中为 132。 |
| pagination | 翻页时保持筛选条件不变，将 `offset` 设为 `pagination.offset + pagination.count`。达到 `pagination.total` 或本页为空时停止。 |
| pagination.limit | 每页最多返回的合约数。 |
| pagination.offset | 请求指定的偏移量。 |
| pagination.count | 本页实际返回的合约数。 |
| pagination.total | 符合筛选条件的合约总数。 |
