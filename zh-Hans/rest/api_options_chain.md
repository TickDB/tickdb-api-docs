---
title: 整链快照
description: 查询同一标的下所有可用期权合约的行情快照，可按到期日、行权价和期权方向筛选。
openapi: "openapi.yaml GET /v1/market/options/snapshot/chain"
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

- 用 `symbol` 指定[产品查询](./api_symbols)返回的标的代码。已知完整合约代码时，可直接查询[期权快照](./api_options_snapshot)。
- 合约没有成交时，`day` 和 `last_trade` 可能为空对象 `{}`。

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
| limit | 否 | 每页 1–250 条，默认 100。翻页时保持不变。 |
| cursor | 否 | 首页省略。下一页原样传入上次返回的非空 `data.next_cursor`。 |

按到期日或行权价范围筛选时，可只指定上限或下限。

## 请求示例

### 按标的查询

只传标的代码 `symbol=NVDA` 即可获取第一页合约快照。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA"
```

在 `data.results[]` 中按 `details.expiration_date` 和 `details.strike_price` 选择合约。该合约的买一价和卖一价分别为 `last_quote.bid_price` 和 `last_quote.ask_price`。

如需[订阅盘口](../websocket/websocket_quickstart#美股期权订阅)，将所选合约的 `details.symbol` 填入 `data.symbols` 数组。

### 按到期日和行权价筛选

查询 2027 年 1 月 4 日到期、行权价为 132 美元的 NVDA 看涨期权。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA&expiration_date=2027-01-04&strike_price=132&contract_type=call"
```

### 按游标翻页

下例查询行权价在 130 到 135 之间的 NVDA 看涨期权，每页最多 10 张。首页省略 `cursor`。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA&contract_type=call&strike_price_min=130&strike_price_max=135&limit=10"
```

若 `data.next_cursor` 非空，将它原样赋给 `NEXT_CURSOR`，保持标的、筛选条件和 `limit` 不变。

```bash
NEXT_CURSOR="<NEXT_CURSOR>"
curl -G -H "X-API-Key: <YOUR_API_KEY>" \
  --data-urlencode "cursor=$NEXT_CURSOR" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA&contract_type=call&strike_price_min=130&strike_price_max=135&limit=10"
```

`data.next_cursor` 为空字符串时，已到末页。更改查询条件或游标失效后，请从首页重新查询。

## 返回字段说明

| 字段 | 说明 |
|------|------|
| results | `data` 下的快照数组。每项的 `details.symbol` 为完整合约代码，`details.underlying_symbol` 为实际标的代码。 |
| results[].day | 合约当日行情统计。 |
| results[].day.vwap | 可选。当日成交量加权平均价。 |
| results[].day.timestamp | 可选。当日统计更新时间，Unix 毫秒整数。 |
| results[].day.timestamp_ns | 可选。当日统计更新时间，Unix 纳秒字符串。 |
| next_cursor | 下一页游标，空字符串表示已到末页。 |

每个合约的报价、成交和风险指标等字段见[期权快照](./api_options_snapshot)。
