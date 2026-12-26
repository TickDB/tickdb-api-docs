---
title: 期权快照
description: 按完整合约代码查询报价、成交、Greeks 和隐含波动率。
openapi: "openapi.yaml GET /v1/market/options/snapshot"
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

- 使用[期权合约目录](./api_options_contracts)返回的完整合约代码。示例合约到期后，请换用未到期合约。
- 可查询不同标的和到期日的合约。重复的合约代码只返回一份快照。
- 合约没有成交时，`day` 和 `last_trade` 可能为空对象 `{}`。

## 支持的市场

| 市场 | 合约代码示例 |
|---|---|
| 美股期权 | NVDA270104C00132000, SPY270219P00680000 |

## 请求参数

| 参数名 | 是否必须 | 描述 |
|--------|----------|------|
| symbols | 是 | 1–50 个完整合约代码，用英文逗号分隔。重复项计入上限。 |

## 请求示例

查询 NVDA 看涨期权和 SPY 看跌期权的行情快照。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot?symbols=NVDA270104C00132000,SPY270219P00680000"
```

## 返回字段说明

| 字段 | 说明 |
|------|------|
| data | 合约快照数组，按 `details.symbol` 匹配合约。 |
| unavailable_symbols | 未返回快照的合约代码数组（可选）。 |

以下字段也适用于[整链快照](./api_options_chain)的 `data.results[]`。暂无数据的字段可能省略或为 `null`。

`timestamp` 为 Unix 毫秒整数，`timestamp_ns` 为 Unix 纳秒字符串。

### 合约条款

| 字段 | 说明 |
|------|------|
| details | 合约条款对象。 |
| details.symbol | 完整合约代码。 |
| details.underlying_symbol | 实际标的代码，如 `NVDA`。合约根符号可能与标的不同，例如根符号为 `SPXW` 时，标的为 `SPX`。 |
| details.contract_type | 期权方向，`call` 为看涨，`put` 为看跌。 |
| details.exercise_style | 行权方式，`american` 为美式，`european` 为欧式。 |
| details.expiration_date | 合约到期日，格式为 `YYYY-MM-DD`。 |
| details.shares_per_contract | 每张合约对应的股数。指数期权的结算乘数须另查合约规则。 |
| details.strike_price | 合约行权价。 |

### 当日行情

| 字段 | 说明 |
|------|------|
| day | 合约当日行情统计。 |
| day.open | 当日开盘价。 |
| day.high | 当日最高价。 |
| day.low | 当日最低价。 |
| day.close | 截至统计时点的收盘价，盘中可能与最近成交价不同。 |
| day.prev_close | 上一交易日收盘价。 |
| day.price_change | 相对前收盘价的价格变动。 |
| day.price_change_percent | 相对前收盘价的涨跌幅。`-17` 表示下跌 17%，无需再乘 100。 |
| day.volume | 当日累计成交张数。 |

### 最优买卖报价

| 字段 | 说明 |
|------|------|
| last_quote | 该合约最近一次最优买卖报价。 |
| last_quote.bid_price | 最优买价。 |
| last_quote.bid_quantity | 最优买价对应的合约张数。 |
| last_quote.bid_exchange | 最优买价所在交易所的数字代码。 |
| last_quote.ask_price | 最优卖价。 |
| last_quote.ask_quantity | 最优卖价对应的合约张数。 |
| last_quote.ask_exchange | 最优卖价所在交易所的数字代码。 |
| last_quote.midpoint | 最优买价与最优卖价的平均值。 |
| last_quote.timestamp | 报价更新时间，Unix 毫秒整数。 |
| last_quote.timestamp_ns | 报价更新时间，Unix 纳秒字符串。 |

### 最近一笔成交

| 字段 | 说明 |
|------|------|
| last_trade | 该合约最近一笔成交。 |
| last_trade.price | 成交价。 |
| last_trade.quantity | 本笔成交张数。 |
| last_trade.exchange | 成交所在交易所的数字代码。 |
| last_trade.conditions | 成交条件代码数组，元素为整数。 |
| last_trade.timestamp | 行情汇总系统（SIP）接收成交的时间，Unix 毫秒整数。 |
| last_trade.timestamp_ns | 行情汇总系统（SIP）接收成交的时间，Unix 纳秒字符串。 |

### 风险指标与估值

| 字段 | 说明 |
|------|------|
| greeks | 期权理论价格对各因素的敏感度估计。 |
| greeks.delta | 标的价格每上涨一个单位，期权理论价格的近似变化量。 |
| greeks.gamma | 标的价格每上涨一个单位，Delta 的近似变化量。 |
| greeks.theta | 时间推移对期权理论价格的影响，反映时间价值衰减。 |
| greeks.vega | 期权理论价格对隐含波动率变化的敏感度。 |
| implied_volatility | 隐含波动率，以小数表示。例如 `0.245` 对应 24.5%。 |
| open_interest | 未平仓合约张数，与当日成交量分别统计。 |
| break_even_price | 期权到期时标的的盈亏平衡价。 |
| fair_market_value | 期权的估计公允价值。 |
| fair_market_value_timestamp | 公允价值更新时间，Unix 毫秒整数。 |
| fair_market_value_timestamp_ns | 公允价值更新时间，Unix 纳秒字符串。 |
