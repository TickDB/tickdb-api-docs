---
title: 数据规范
description: 交易品种命名、时间戳和 K 线间隔规则。
---

## 交易品种命名规则

- 外汇：`EURUSD`
- 贵金属：`XAUUSD`
- 指数：`SPX`
- 美股：`AAPL.US`
- 美股期权：`NVDA270104C00132000`
- 港股：`700.HK`
- A 股：`000001.SZ`（深圳）、`600000.SH`（上海）、`920186.BJ`（北京）
- 中国期货：`BU2609`（普通合约）、`AP7777`（次主力连续）、`AP8888`（主力连续）、`AP9999`（加权连续）
- 美国期货：`ESH7`
- 香港期货：`HSI8888`（恒生指数期货）、`MHI8888`（小型恒生指数期货）
- 加密货币：`BTCUSDT`

中国期货使用 `market=CN` 和 `type=futures`。普通合约代码会随交割月份变化；连续合约用于行情跟踪，不代表实际可交割合约。

## 美股期权

合约代码 `NVDA270104C00132000` 由四部分组成。

| 组成部分 | 示例 | 说明 |
| --- | --- | --- |
| 合约根代码 | NVDA | 可能与标的代码不同 |
| 到期日 | 270104 | 2027 年 1 月 4 日（YYMMDD） |
| 期权方向 | C | C 表示看涨，P 表示看跌 |
| 行权价 | 00132000 | 132000 ÷ 1000 = 132 美元 |

- 用**标的代码**（如 NVDA）查询[合约目录](./rest/api_options_contracts)或[整链快照](./rest/api_options_chain)。
- 用目录返回的**完整合约代码**查询[期权快照](./rest/api_options_snapshot)或[订阅行情](./websocket/websocket_quickstart#美股期权订阅)。

## 美国期货

在[产品查询](./rest/api_symbols)中使用 `market=US` 和 `type=futures` 查找美国期货合约。行情查询和订阅使用目录返回的原始合约代码，例如 `ESH7`，并传入 `type=futures`。

到期日不同的合约使用不同的代码。合约到期后可能查不到实时行情，最近成交也可能停留在最后交易日。换月时，请从目录中选择未到期的新合约，更新 REST 请求中的代码，并用新代码重新订阅 WebSocket 行情。查询历史数据时，使用目标时段对应的合约代码。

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

## 时间戳

- 期权快照中的 `timestamp` 为 Unix 毫秒整数，`timestamp_ns` 为同一时刻的 Unix 纳秒字符串。
- 时间字段的格式和单位以具体接口的字段说明为准，不应统一按毫秒解析。
- Unix 时间戳通常以毫秒为单位；资金流向接口的时间戳以秒为单位。日期可使用 `YYYY-MM-DD` 格式；日期时间可使用 RFC 3339 标准，如 `2026-09-21T05:30:00Z`。
- Unix 时间戳表示基于 UTC 的时刻；带时区偏移的日期时间字符串应按其偏移量解析。

## 期货历史逐笔

[历史逐笔成交](./rest/api_trades)使用 `type=futures`。中国期货支持月份合约（如 `TL2703`）和主力连续合约（如 `TL8888`），按交易所交易日归属夜盘。成交量以手为单位，时间戳使用 Unix 毫秒，精度为秒（`time_precision=second`）。美国期货使用原始合约代码（如 `ESZ6`），按交易时段结束日查询。

## 成交方向

逐笔成交对象的 `side` 为可选字段。市场提供方向数据时，可返回 `buy`、`sell` 或 `neutral`。中国期货历史逐笔方向不明时返回 `unknown`。
