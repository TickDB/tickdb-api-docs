---
title: 逐笔成交
description: 查询最近逐笔成交，以及中国期货和美国期货的历史逐笔成交。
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

## 注意事项

省略 `date`、`start_time` 和 `end_time` 查询最近逐笔。美国期货的最近及历史成交对象均省略 `side`，成交时间戳以 UTC Unix 毫秒表示。

## 最近逐笔支持的市场

| 市场 | 示例 |
|---|---|
| 美股 | AAPL.US, TSLA.US, MSFT.US, SPY.US（ETF） |
| 港股 | 700.HK, 9988.HK, 3690.HK, 2800.HK（ETF） |
| A股 | 600519.SH, 000001.SZ, 920186.BJ, 510300.SH（ETF） |
| 美国期货 | ESH7, CLG7, GCG7, ZNH7 |
| 中国期货 | BU2609, IC2606, AP8888 |
| 香港期货 | HSI8888, MHI8888, HTI8888 |
| 加密货币 | BTCUSDT, ETHUSDT, ADAUSDT |

## 请求参数

| 参数名 | 是否必须 | 描述 |
|--------|----------|------|
| symbol | 是 | 产品代码。中国期货可用月份合约（如 `TL2703`）或主力连续合约（如 `TL8888`）。美国期货使用目录中的原始合约代码，如 `ESH7`。 |
| limit | 否 | 返回记录数。最近逐笔默认 100、最多 1,000。中国期货和美国期货历史逐笔默认 1,000、最多 10,000。 |
| type | 否 | 产品类型，可选。代码无歧义时无需传递；若返回 `AMBIGUOUS_SYMBOL` 错误，按提示传入对应值即可。可选值：`stock`、`indices`、`crypto`、`forex`、`futures`。查询中国期货和美国期货历史逐笔时传入 `futures`。 |
| date | 否 | 历史逐笔日期（`YYYYMMDD`）。中国期货填交易日，美国期货填交易时段结束日。与 `start_time`、`end_time` 互斥。 |
| start_time | 否 | 中国期货和美国期货历史逐笔的起点（含），使用 RFC 3339 或 Unix 毫秒。须与 `end_time` 同时传入，省略 `date`。 |
| end_time | 否 | 范围终点（含），使用 RFC 3339 或 Unix 毫秒。须与 `start_time` 同时传入且晚于起点。中国期货按北京时间计算，起止日期最多相隔 365 天。美国期货最长 365 × 24 小时。 |

## 美国期货最近逐笔

> 美国期货合约有到期日，示例代码仅供参考。查询前请从[产品目录](./api_symbols)选择未到期的合约，换月后更新请求中的代码。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESH7&type=futures&limit=5"
```

## 中国期货和美国期货历史逐笔

从[产品目录](./api_symbols)选择合约，传入 `type=futures`。按日查询只传 `date`，按时间范围查询同时传入 `start_time` 和 `end_time`，两种方式互斥。

| 市场 | `date` 的含义 | 时间范围上限 |
|---|---|---|
| 中国期货 | 交易所交易日，包含归属该交易日的夜盘 | 按北京时间计算，起止自然日最多相隔 365 天 |
| 美国期货 | 交易时段结束日，该时段可能从前一天开始 | 起止时间最多相隔 365 × 24 小时 |

时间范围包含两端，结束时间须晚于开始时间。历史逐笔默认返回 1,000 笔，最多 10,000 笔，按成交时间升序排列。

### 中国期货

成交笔数超过 `limit` 时，保留所查时段内最近的 `limit` 笔。下例查询主力连续合约 `TL8888` 在 2026 年 12 月 11 日交易日的最后一笔成交。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=TL8888&type=futures&date=20261211&limit=1"
```

成交对象节选。成交数量为 2 手，`timestamp` 使用 Unix 毫秒，精度为秒。同一秒内可能有多笔成交。

```json
{
  "price": "119.49",
  "quantity": "2",
  "side": "buy",
  "timestamp": 1796973299000,
  "time_precision": "second"
}
```

按时间范围查询 `AU8888` 夜盘。北京时间 2026 年 12 月 10 日 21:00 至 21:01 属于 12 月 11 日交易日。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=AU8888&type=futures&start_time=1796907600000&end_time=1796907660000&limit=20"
```

### 美国期货

按交易时段结束日查询 `ESZ6`。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&date=20261204&limit=10"
```

按时间范围查询 `ESZ6`，使用 RFC 3339 表示起止时间。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&start_time=2026-12-04T14%3A30%3A07Z&end_time=2026-12-04T14%3A31%3A07Z&limit=25"
```

同一时间范围也可用 Unix 毫秒表示。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&start_time=1796394607000&end_time=1796394667000&limit=25"
```

上面的时间范围请求返回的第一笔成交对象节选。

```json
{
  "price": "7357.75",
  "quantity": "1",
  "timestamp": 1796394607000
}
```

## 返回字段说明

| 字段 | 说明 |
|------|------|
| symbol | 交易产品 |
| type | 产品类型 |
| trades | 中国期货和美国期货历史逐笔按成交时间升序返回。所查时段无成交时返回 HTTP 200，`data.trades` 为 `[]`。 |
| └─ id | 成交ID |
| └─ price | 成交价格 |
| └─ quantity | 成交数量。中国期货历史逐笔以手为单位。 |
| └─ side | 可选。成交方向为 `buy`、`sell` 或 `neutral`。中国期货历史逐笔方向不明时为 `unknown`。美国期货省略此字段。 |
| └─ timestamp | 成交时间（毫秒时间戳，UTC） |
| └─&nbsp;time_precision | 中国期货历史逐笔返回 `second`，表示时间戳精确到秒。 |
| └─&nbsp;open_interest_change | 持仓量变化。适用的期货市场提供相关数据时返回。 |
| └─&nbsp;position_effect | 持仓影响。适用的期货市场提供相关数据时返回，取值见下表。 |

### `position_effect` 取值说明

| 类型 | 取值 |
|------|------|
| 开仓 | `long_open`（多开）<br />`short_open`（空开）<br />`both_open`（双开） |
| 平仓 | `long_close`（多平）<br />`short_close`（空平）<br />`both_close`（双平） |
| 换手 | `long_transfer`（多换）<br />`short_transfer`（空换） |
