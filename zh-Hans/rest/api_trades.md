---
title: 逐笔成交
description: 查询单个产品的逐笔成交价格、数量和时间。部分市场支持按日期或时间范围查询历史成交。
openapi: "openapi.yaml GET /v1/market/trades"
contextual:
  options:
    - copy
    - view
---

## 套餐权限

| 套餐 | 可用 |
|---|:---:|
| 免费版 | ❌ |
| 基础版 | ✅ |
| 专业版 | ✅ |
| 全量套餐（A 股、港股、美股） | ✅ |
| 企业版 | ✅ |

## 最近逐笔支持的市场

| 市场 | 示例 |
|---|---|
| 美股 | AAPL.US, TSLA.US, MSFT.US, SPY.US（ETF） |
| 港股 | 700.HK, 9988.HK, 3690.HK, 2800.HK（ETF） |
| A股 | 600519.SH, 000001.SZ, 920186.BJ, 510300.SH（ETF） |
| 美股期权 | NVDA270104C00132000 |
| 美国期货 | ESH7, CLG7, GCG7, ZNH7 |
| 中国期货 | BU2609, IC2606, AP8888 |
| 香港期货 | HSI8888, MHI8888, HTI8888 |
| 加密货币 | BTCUSDT, ETHUSDT, ADAUSDT |

## 请求参数

| 参数名 | 是否必须 | 描述 |
|--------|----------|------|
| symbol | 是 | 产品代码，每次查询一个产品。合约请填写完整代码。 |
| limit | 否 | 返回记录数。最近逐笔默认 100、最多 1,000。历史逐笔默认 1,000，取值范围 1–10,000。 |
| type | 否 | 产品类型。代码有歧义时，按 `AMBIGUOUS_SYMBOL` 提示选择。 |
| date | 否 | 查询日期，格式为 `YYYYMMDD`。与时间范围互斥。 |
| start_time | 否 | 起始时间（含），与 `end_time` 同时传入。支持 RFC 3339 或 Unix 毫秒。 |
| end_time | 否 | 结束时间（含），须晚于 `start_time`。同样支持 RFC 3339 或 Unix 毫秒。 |

## 查询最近成交

省略日期和时间参数。下例查询 `700.HK` 最近三笔成交。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=700.HK&limit=3"
```

遍历 `data.trades` 数组，读取每笔成交的价格 `price`、数量 `quantity` 和时间 `timestamp`。

## 查询历史成交

以下市场支持按日期或时间范围查询历史成交。

| 市场（`type`） | `date` 的含义 | 时间范围上限 | 超过 `limit` 时 |
|---|---|---|---|
| 美股期权（`options`） | 成交日 | 起止日期相隔 365 天 | 取最早的成交 |
| 中国期货（`futures`） | 交易日，含归属该日的夜盘 | 北京时间起止日期相隔 365 天 | 取最近的成交 |
| 美国期货（`futures`） | 交易时段结束日 | 365 × 24 小时 | 取最近的成交 |

### 按日期查询

查询 `SPY261222C00725000` 在 2026 年 12 月 22 日的前三笔成交。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=SPY261222C00725000&type=options&date=20261222&limit=3"
```

### 按时间范围查询

查询 `ESZ6` 在 2026 年 12 月 4 日 14:30:07 至 14:31:07（UTC）之间的最后 25 笔成交。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&start_time=1796394607000&end_time=1796394667000&limit=25"
```

## 返回字段说明

| 字段 | 说明 |
|------|------|
| symbol | 交易产品 |
| type | 产品类型 |
| trades | 成交记录数组。历史成交按时间升序排列，所查时段无成交时返回 HTTP 200 和空数组 `[]`。 |
| └─ id | 成交标识，按字符串读取。 |
| └─ price | 成交价格 |
| └─ quantity | 成交数量。美股期权以张为单位，中国期货历史逐笔以手为单位。 |
| └─ side | 可选。成交方向为 `buy`、`sell` 或 `neutral`。中国期货历史逐笔方向不明时为 `unknown`。 |
| └─ trade_session | 可选。美股延长交易时段，`pre_market`（盘前）、`post_market`（盘后）或 `overnight`（夜盘）。 |
| └─ timestamp | 成交时间（UTC Unix 毫秒）。同一毫秒内可能有多笔成交，请勿仅按时间戳去重。 |
| └─&nbsp;time_precision | 中国期货历史逐笔返回 `second`，表示时间戳精确到秒。 |
| └─&nbsp;open_interest_change | 期货持仓量变化（部分市场支持） |
| └─&nbsp;position_effect | 期货持仓变化类型（部分市场支持），取值见下表。 |

### `position_effect` 取值说明

| 类型 | 取值 |
|------|------|
| 开仓 | `long_open`（多开）<br />`short_open`（空开）<br />`both_open`（双开） |
| 平仓 | `long_close`（多平）<br />`short_close`（空平）<br />`both_close`（双平） |
| 换手 | `long_transfer`（多换）<br />`short_transfer`（空换） |
