---
title: 产品查询
description: 查询 TickDB 支持的产品，覆盖外汇、指数、美股、港股、A股、期货、加密货币等市场，产品列表持续增加中。
openapi: "openapi.yaml GET /v1/symbols/available"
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
- 市场代码不区分大小写
- 除 API 查询外，您也可以登录 [TickDB 官网](https://tickdb.ai) 用户中心，在产品管理页面直接浏览和搜索所有支持的产品

<Frame>
  <img src="/symbols.png" alt="TickDB 用户中心 - 产品查询" />
</Frame>

## 市场与产品类型

通过 `market` 和 `type` 参数可以灵活过滤产品，两者可单独或组合使用。

| market | type | 说明 | 产品量级 |
|--------|------|------|----------|
| GLOBAL | forex | 外汇货币对、贵金属 | 1,200+ |
| GLOBAL | indices | 市场指数 | 13,300+ |
| GLOBAL | crypto | 加密货币交易对 | 800+ |
| US | stock | 美国股票 | 14,300+ |
| US | futures | 美国期货 | 48,000+ |
| HK | stock | 香港股票 | 3,300+ |
| CN | stock | A股 | 7,500+ |
| CN | futures | 中国期货 | 1,000+ |
| HK | futures | 香港期货 | 200+ |

- `market` 按具体市场过滤，如 `market=CN` 返回A股和中国期货
- `type` 按产品大类过滤，如 `type=stock` 返回 US + HK + CN 全部股票
- 组合使用：`market=HK&type=stock` 仅返回港股
- 组合使用：`market=HK&type=futures` 仅返回香港期货

## 美国期货

使用 `market=US` 和 `type=futures` 查询美国期货。可同时传入 `exchange` 和 `category`，返回符合两个条件的合约。

示例中的 `ESH7` 只代表一个具体合约，不会自动换月。查询或订阅实时行情前，请确认合约尚未到期，并直接使用目录返回的 `symbol`。

交易所（`exchange`）包括 `CME`、`CBOT`、`NYMEX` 和 `COMEX`。

| `category` | 类目 |
| --- | --- |
| `energy` | 能源 |
| `freight` | 航运 |
| `equity` | 股指与权益 |
| `metals` | 金属 |
| `agricultural` | 农产品 |
| `weather` | 天气 |
| `commodity_index` | 商品指数 |
| `foreign_exchange` | 外汇 |
| `interest_rate` | 利率 |
| `housing` | 房地产 |

查询 CME 股指与权益类合约，每页返回 3 个。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=US&type=futures&exchange=CME&category=equity&limit=3&offset=0"
```

下一页保持筛选条件和 `limit`，将 `offset` 增至 `3`。用 `pagination.total` 与 `pagination.offset + pagination.count` 判断是否还有下一页。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=US&type=futures&exchange=CME&category=equity&limit=3&offset=3"
```

## 请求参数

| 参数名 | 是否必须 | 描述 |
|--------|----------|------|
| type | 否 | 产品类型过滤，可选值：stock, crypto, forex, indices, futures |
| market | 否 | 市场过滤，可选值：GLOBAL, US, HK, CN |
| exchange | 否 | 美国期货交易所筛选，可选 `CME`、`CBOT`、`NYMEX`、`COMEX`。 |
| category | 否 | 美国期货类目筛选，可选 `energy`、`freight`、`equity`、`metals`、`agricultural`、`weather`、`commodity_index`、`foreign_exchange`、`interest_rate`、`housing`。 |
| limit | 否 | 每页返回数量，默认100，最大1000 |
| offset | 否 | 分页偏移量，默认0 |

## 返回字段说明

| 字段名 | 描述 |
|--------|------|
| products | 产品数组 |
| └─ symbol | 产品代码 |
| └─ name | 产品名称 |
| └─ market | 市场代码 |
| └─ type | 产品类型（stock/crypto/forex/indices/futures） |
| └─ exchange | 交易所代码，目录提供该字段时返回，如 `CME`。 |
| └─ category | 产品类目代码，目录提供该字段时返回，如 `equity`。 |
| └─ currency | 交易币种（CNY/USD/HKD/USDT） |
| └─ is_active | 是否活跃 |
| └─ updated_at | 更新时间，RFC 3339 日期时间字符串，包含时区信息 |
| summary | 汇总信息 |
| └─ total_products | 产品总数 |
| └─ by_market | 按市场统计数量 |
| └─ by_type | 按类型统计数量 |
| └─ last_updated | 最后更新时间，RFC 3339 日期时间字符串，包含时区信息 |
| pagination | 分页信息 |
| └─ limit | 每页数量 |
| └─ offset | 偏移量 |
| └─ total | 总数 |
| └─ count | 当前页返回数量 |
