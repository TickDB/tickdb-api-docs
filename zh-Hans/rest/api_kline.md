---
title: K 线查询
description: 按周期和时间范围查询单个产品的 K 线，获取开盘价、最高价、最低价、收盘价和成交量。
openapi: "openapi.yaml GET /v1/market/kline"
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

免费版支持查询最近的 K 线，请省略 `start_time` 和 `end_time`。

## 注意事项

- 查询结果的最后一根 K 线可能仍在形成，价格和成交量可能继续变化。
- 使用股票 K 线回测时，建议记录查询时间和复权方式。也可保存不复权 K 线，使用[复权因子](./api_ex_factors)计算复权价格。
- 若需一次查询多个代码各自的最新 K 线，请使用[实时 K 线](./api_kline_latest)。

## 支持的市场

| 市场 | 示例 |
|---|---|
| 外汇 | EURUSD, GBPUSD, USDJPY |
| 贵金属 | XAUUSD, XAGUSD |
| 指数 | SPX, NDX, DJI |
| 美股 | AAPL.US, TSLA.US, MSFT.US |
| 港股 | 700.HK, 9988.HK, 3690.HK |
| A股 | 600519.SH, 000001.SZ, 920186.BJ |
| 美股期权 | NVDA270104C00132000 |
| 美国期货 | ESH7, CLG7, GCG7, ZNH7 |
| 中国期货 | BU2609, IC2606, AP8888 |
| 香港期货 | HSI8888, MHI8888, HTI8888 |
| 加密货币 | BTCUSDT, ETHUSDT, ADAUSDT |

## K 线周期

| `interval` | 周期说明 |
| --- | --- |
| `1m` | 1 分钟 |
| `3m` | 3 分钟 |
| `5m` | 5 分钟 |
| `15m` | 15 分钟 |
| `30m` | 30 分钟 |
| `1h` | 1 小时 |
| `2h` | 2 小时 |
| `4h` | 4 小时 |
| `1d` | 1 天 |
| `1w` | 1 周 |
| `1M` | 1 个月 |

`1m` 中的小写 `m` 表示分钟，`1M` 中的大写 `M` 表示月。

## 请求参数

| 参数名 | 是否必须 | 描述 |
|--------|----------|------|
| symbol | 是 | 单个产品代码，例如 `700.HK`。 |
| interval | 是 | K 线周期，例如 `1m`（1 分钟）或 `1d`（1 天）。 |
| limit | 否 | 返回的 K 线数量，默认 100，最多 1,000。 |
| start_time | 否 | 开始时间戳（毫秒） |
| end_time | 否 | 结束时间戳（毫秒） |
| type | 否 | 产品类型。代码有歧义时，按 `AMBIGUOUS_SYMBOL` 提示选择。 |
| adjust | 否 | 复权方式，默认 `none`（不复权）。A 股、港股和美股还支持 `forward`（前复权）和 `backward`（后复权）。 |

## 请求示例

### 查询最近的 K 线

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/kline?symbol=700.HK&interval=1h"
```

`data.klines` 按时间升序排列。绘制收盘价曲线时，使用每根 K 线的 `time` 和 `close`。

### 按时间范围查询

同时传入 `start_time` 和 `end_time`。下例查询 `700.HK` 在 2026 年 3 月 12 日香港时间 13:00 至 14:59 的小时 K 线。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/kline?symbol=700.HK&interval=1h&start_time=1773291600000&end_time=1773298799999"
```

## 返回字段说明

| 字段 | 说明 |
|------|------|
| symbol | 交易产品 |
| type | 产品类型 |
| interval | K线周期 |
| adjust | 实际使用的复权方式：`none`、`forward` 或 `backward` |
| klines | K 线数组，按时间升序排列。 |
| └─ time | K 线起始时间，Unix 毫秒时间戳。 |
| └─ open | 开盘价 |
| └─ high | 最高价 |
| └─ low | 最低价 |
| └─ close | 收盘价 |
| └─ volume | 成交量。美股期权以张为单位。 |
| └─ quote_volume | 成交额（部分市场支持） |
| └─ open_interest | 期货持仓量（部分市场支持） |
