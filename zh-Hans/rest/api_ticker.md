---
title: 行情快照
description: 查询一个或多个产品的最新行情，包括最新成交价、涨跌幅、成交量和买卖报价。
openapi: "openapi.yaml GET /v1/market/ticker"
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

- `data` 始终为数组，按请求中有效代码的顺序返回。
- 每条行情包含 `symbol`、`last_price` 和 `timestamp`。其他字段因市场和交易时段而异。

## 支持的市场

| 市场 | 示例 | `type` |
|---|---|---|
| 外汇 | EURUSD, GBPUSD, USDJPY | forex |
| 贵金属 | XAUUSD, XAGUSD | forex |
| 指数 | SPX, NDX, DJI | indices |
| 美股 | AAPL.US, NVDA.US, TSLA.US | stock |
| 港股 | 700.HK, 9988.HK, 3690.HK | stock |
| A股 | 600519.SH, 000001.SZ, 920186.BJ | stock |
| 美股期权 | NVDA270104C00132000 | options |
| 美国期货 | ESH7, CLG7, GCG7, ZNH7 | futures |
| 中国期货 | BU2609, IC2606, AP8888 | futures |
| 香港期货 | HSI8888, MHI8888, HTI8888 | futures |
| 加密货币 | BTCUSDT, ETHUSDT, ADAUSDT | crypto |

## 请求参数

| 参数名 | 是否必须 | 描述 |
|--------|----------|------|
| symbols | 是 | 一个或多个产品代码，用英文逗号分隔，最多 50 个。 |
| type | 否 | 产品类型。代码无歧义时可省略。 |

如果接口返回 `AMBIGUOUS_SYMBOL`，请从 `data.available_types[].type` 中选择对应的类型，填入 `type` 后重试。

股票使用带市场后缀的代码。期货和期权使用完整合约代码，具体格式见[数据规范](../data-specification)。

## 请求示例

### 批量查询

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/ticker?symbols=700.HK,AAPL.US"
```

在 `data` 数组中按 `symbol` 查找产品，读取 `last_price` 获取最新成交价。需要持续接收更新时，可[订阅实时行情](../websocket/ticker)。

### 查询单个产品

只查一个产品时，在 `symbols` 中传入一个代码即可。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/ticker?symbols=EURUSD"
```

## 返回字段说明

| 字段 | 说明 |
|------|------|
| symbol | 交易产品 |
| name | 产品名称 |
| type | 产品类型 |
| category | 产品类别，例如 `etf`、`equity`。 |
| last_price | 最新成交价 |
| open | 开盘价。传统市场通常按当前交易日或交易时段统计，加密货币按对应统计周期计算。 |
| prev_close | 昨收价或参考价。美国期货使用上一交易时段的结算价，加密货币使用对应统计周期的参考价。 |
| bid_price | 最优买价 |
| ask_price | 最优卖价 |
| volume_24h | 累计成交量。加密货币通常按过去 24 小时滚动统计，传统市场通常按当日或当前交易时段统计。 |
| quote_volume_24h | 成交额，统计周期与 `volume_24h` 一致。 |
| high_24h | 最高价，统计周期与 `volume_24h` 一致。 |
| low_24h | 最低价，统计周期与 `volume_24h` 一致。 |
| price_change_24h | 价格变化，统计周期与 `volume_24h` 一致。 |
| price_change_percent_24h | 价格变化百分比，保留两位小数。 |
| timestamp | Unix 毫秒时间戳。美股期权使用最新成交时间，买卖报价可能独立更新。 |
| pre_market_quote | 盘前行情，适用于美股等支持延长交易时段的产品。 |
| ├─ last_done | 盘前最新成交价 |
| ├─ timestamp | 盘前行情时间戳（毫秒，UTC） |
| ├─ volume | 盘前成交量 |
| ├─ quote_volume | 盘前成交额 |
| ├─ high | 盘前最高价 |
| ├─ low | 盘前最低价 |
| └─ prev_close | 盘前参考昨收价 |
| post_market_quote | 盘后行情，适用于美股等支持延长交易时段的产品。 |
| ├─ last_done | 盘后最新成交价 |
| ├─ timestamp | 盘后行情时间戳（毫秒，UTC） |
| ├─ volume | 盘后成交量 |
| ├─ quote_volume | 盘后成交额 |
| ├─ high | 盘后最高价 |
| ├─ low | 盘后最低价 |
| └─ prev_close | 盘后参考昨收价 |
| overnight_quote | 夜盘行情，适用于美股等支持延长交易时段的产品。 |
| ├─ last_done | 夜盘最新成交价 |
| ├─ timestamp | 夜盘行情时间戳（毫秒，UTC） |
| ├─ volume | 夜盘成交量 |
| ├─ quote_volume | 夜盘成交额 |
| ├─ high | 夜盘最高价 |
| ├─ low | 夜盘最低价 |
| └─ prev_close | 夜盘参考昨收价 |
