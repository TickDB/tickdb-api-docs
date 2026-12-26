---
title: 实时 K 线
description: 指定一个周期，查询一个或多个产品各自最新的一根 K 线。
openapi: "openapi.yaml GET /v1/market/kline/latest"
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
- 最新 K 线可能仍在形成，数据会随成交更新。
- 各产品使用相同的 `interval`。成交较少时，最近一根 K 线可能早于当前周期，请核对 `time`。
- 若需按时间范围查询 K 线，请使用[K 线查询](./api_kline)。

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
| symbols | 是 | 一个或多个产品代码，用英文逗号分隔，最多 50 个。 |
| interval | 是 | K 线周期，例如 `1m`（1 分钟）或 `1d`（1 天）。 |
| type | 否 | 产品类型。代码有歧义时，按 `AMBIGUOUS_SYMBOL` 提示选择。 |
| adjust | 否 | 复权方式，默认 `none`（不复权）。A 股、港股和美股还支持 `forward`（前复权）和 `backward`（后复权）。 |

## 请求示例

下例一次查询两个产品各自最新的 3 分钟 K 线。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/kline/latest?symbols=AAPL.US,00700.HK&interval=3m"
```

批量查询可能只返回部分产品。请按 `data[].symbol` 匹配产品。`klines` 非空时，`klines[0]` 是该产品最新的一根 K 线。

## 返回字段说明

| 字段 | 说明 |
|------|------|
| symbol | 交易产品 |
| type | 产品类型 |
| interval | K线周期 |
| adjust | 实际使用的复权方式：`none`、`forward` 或 `backward` |
| klines | 各产品最近一根可用的 K 线。 |
| └─ time | K 线起始时间，Unix 毫秒时间戳。 |
| └─ open | 开盘价 |
| └─ high | 最高价 |
| └─ low | 最低价 |
| └─ close | 收盘价 |
| └─ volume | 成交量。美股期权以张为单位。 |
| └─ quote_volume | 成交额（部分市场支持） |
| └─ open_interest | 期货持仓量（部分市场支持） |
