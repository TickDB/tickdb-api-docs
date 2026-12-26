---
title: 产品查询
description: 按市场和产品类型查找可用产品，获取查询和订阅行情所需的产品代码。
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

市场代码 `market` 不区分大小写。

登录 [TickDB 官网](https://tickdb.ai) 后，在用户中心（控制台）的左侧菜单选择 [**产品查询**](https://tickdb.ai/dashboard?tab=markets)。

1. 按市场和产品类型浏览，或在搜索框中输入产品代码（Symbol）或名称。
2. 核对产品名称和所属市场，点击 **Symbol** 列中的代码即可复制，用于 API 请求。
3. 选择 API Key，点击产品右侧的 **实时行情** 或 **K线**，查看行情数据和 API 调用示例。

如果找不到需要的产品，可点击页面顶部的 **提交标的需求**。

## 市场与产品类型

`market` 和 `type` 可单独使用，也可组合筛选。例如，`type=stock` 查询所有股票，`market=HK&type=stock` 只查询港股。

| market | type | 说明 | 代码示例 | 产品量级 |
|---|---|---|---|---|
| GLOBAL | forex | 外汇货币对、贵金属 | EURUSD, XAUUSD | 1,200+ |
| GLOBAL | indices | 全球指数 | SPX | 13,300+ |
| GLOBAL | crypto | 加密货币 | BTCUSDT | 800+ |
| US | stock | 美股 | AAPL | 14,300+ |
| US | options | 美股期权标的 | NVDA | `pagination.total` |
| US | futures | 美国期货 | ESH7 | 48,000+ |
| HK | stock | 港股 | 700 | 3,300+ |
| HK | indices | 港股指数 | HSI | 5 |
| HK | futures | 香港期货 | HSI8888 | 100+ |
| CN | stock | A 股 | 600519 | 7,500+ |
| CN | indices | A 股指数 | 000001 | 500+ |
| CN | futures | 中国期货 | IF8888 | 900+ |

符合筛选条件的产品总数见 `data.pagination.total`。查询期权时，接口返回标的代码。用该代码查询[合约目录](./api_options_contracts)即可获取完整合约代码。

## 请求示例

### 按市场和类型筛选

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=HK&type=stock&limit=3"
```

从 `data.products[].symbol` 读取产品代码。例如，港股腾讯控股的代码为 `700`，查询[行情快照](./api_ticker)时传入 `symbols=700.HK`。其他市场的代码格式见[数据规范](../data-specification)。

### 获取下一页

保留筛选条件和 `limit`，将 `offset` 增加本页返回的产品数 `data.pagination.count`。例如，第一页返回 3 个产品时，下一页从 `offset=3` 开始。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=HK&type=stock&limit=3&offset=3"
```

当 `data.pagination` 中的 `offset + count` 达到 `total` 时，已获取全部匹配产品。

## 请求参数

| 参数名 | 是否必须 | 描述 |
|--------|----------|------|
| type | 否 | 产品类型过滤，可选值：stock, crypto, forex, indices, futures, options |
| market | 否 | 市场过滤，可选值：GLOBAL, US, HK, CN |
| exchange | 否 | 按交易所筛选美国期货，例如 `CME`。 |
| category | 否 | 按产品类目筛选美国期货，例如 `equity`。类目代码见[数据规范](../data-specification)。 |
| limit | 否 | 每页返回数量，默认100，最大1000 |
| offset | 否 | 分页偏移量，默认0 |

## 返回字段说明

| 字段名 | 描述 |
|--------|------|
| products | 产品数组 |
| └─ symbol | 产品代码。`type=options` 时为标的代码。 |
| └─ name | 产品名称 |
| └─ market | 市场代码 |
| └─ type | 产品类型（stock/crypto/forex/indices/futures/options） |
| └─ exchange | 交易所代码（可选），如 `CME`。 |
| └─ category | 产品类目代码（可选），如 `equity`。 |
| └─ currency | 交易币种（CNY/USD/HKD/USDT） |
| └─ is_active | 是否活跃 |
| └─ updated_at | 更新时间，RFC 3339 日期时间字符串，包含时区信息 |
| summary | 完整产品目录的统计信息 |
| └─ total_products | 产品总数 |
| └─ by_market | 按市场统计数量 |
| └─ by_type | 按类型统计数量 |
| └─ last_updated | 最后更新时间，RFC 3339 日期时间字符串，包含时区信息 |
| pagination | 分页信息 |
| └─ limit | 每页数量 |
| └─ offset | 偏移量 |
| └─ total | 符合筛选条件的产品总数 |
| └─ count | 当前页返回数量 |
