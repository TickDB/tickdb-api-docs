---
title: K 線查詢
description: 按週期和時間範圍查詢單個產品的 K 線，取得開盤價、最高價、最低價、收盤價和成交量。
openapi: "openapi.zh-Hant.yaml GET /v1/market/kline"
contextual:
  options:
    - copy
    - view
---

## 套餐權限

| 套餐 | 可用 |
|---|:---:|
| 免費版 | ✅ |
| 基礎版 | ✅ |
| 專業版 | ✅ |
| 全量套餐（A 股、港股、美股） | ✅ |
| 企業版 | ✅ |

免費版支援查詢最近的 K 線，請省略 `start_time` 和 `end_time`。

## 注意事項

- 查詢結果的最後一根 K 線可能仍在形成，價格和成交量可能繼續變化。
- 使用股票 K 線回測時，建議記錄查詢時間和復權方式。也可儲存不復權 K 線，使用[復權因子](./api_ex_factors)計算復權價格。
- 若需一次查詢多個代碼各自的最新 K 線，請使用[實時 K 線](./api_kline_latest)。

## 支持的市場

| 市場 | 示例 |
|---|---|
| 外匯 | EURUSD, GBPUSD, USDJPY |
| 貴金屬 | XAUUSD, XAGUSD |
| 指數 | SPX, NDX, DJI |
| 美股 | AAPL.US, TSLA.US, MSFT.US |
| 港股 | 700.HK, 9988.HK, 3690.HK |
| A股 | 600519.SH, 000001.SZ, 920186.BJ |
| 美股期權 | NVDA270104C00132000 |
| 美國期貨 | ESH7, CLG7, GCG7, ZNH7 |
| 中國期貨 | BU2609, IC2606, AP8888 |
| 香港期貨 | HSI8888, MHI8888, HTI8888 |
| 加密貨幣 | BTCUSDT, ETHUSDT, ADAUSDT |

## K 線週期

| `interval` | 週期說明 |
| --- | --- |
| `1m` | 1 分鐘 |
| `3m` | 3 分鐘 |
| `5m` | 5 分鐘 |
| `15m` | 15 分鐘 |
| `30m` | 30 分鐘 |
| `1h` | 1 小時 |
| `2h` | 2 小時 |
| `4h` | 4 小時 |
| `1d` | 1 天 |
| `1w` | 1 週 |
| `1M` | 1 個月 |

`1m` 中的小寫 `m` 表示分鐘，`1M` 中的大寫 `M` 表示月。

## 請求參數

| 參數名 | 是否必須 | 描述 |
|--------|----------|------|
| symbol | 是 | 單個產品代碼，例如 `700.HK`。 |
| interval | 是 | K 線週期，例如 `1m`（1 分鐘）或 `1d`（1 天）。 |
| limit | 否 | 回傳的 K 線數量，預設 100，最多 1,000。 |
| start_time | 否 | 開始時間戳（毫秒） |
| end_time | 否 | 結束時間戳（毫秒） |
| type | 否 | 產品類型。代碼有歧義時，依 `AMBIGUOUS_SYMBOL` 提示選擇。 |
| adjust | 否 | 復權方式，預設為 `none`（不復權）。A 股、港股和美股另支援 `forward`（前復權）和 `backward`（後復權）。 |

## 請求範例

### 查詢最近的 K 線

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/kline?symbol=700.HK&interval=1h"
```

`data.klines` 依時間遞增排列。繪製收盤價曲線時，使用每根 K 線的 `time` 和 `close`。

### 按時間範圍查詢

同時傳入 `start_time` 和 `end_time`。下例查詢 `700.HK` 在 2026 年 3 月 12 日香港時間 13:00 至 14:59 的小時 K 線。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/kline?symbol=700.HK&interval=1h&start_time=1773291600000&end_time=1773298799999"
```

## 返回字段說明

| 字段 | 說明 |
|------|------|
| symbol | 交易產品 |
| type | 產品類型 |
| interval | K線週期 |
| adjust | 實際使用的復權方式：`none`、`forward` 或 `backward` |
| klines | K 線陣列，依時間遞增排列。 |
| └─ time | K 線起始時間，Unix 毫秒時間戳。 |
| └─ open | 開盤價 |
| └─ high | 最高價 |
| └─ low | 最低價 |
| └─ close | 收盤價 |
| └─ volume | 成交量。美股期權以張為單位。 |
| └─ quote_volume | 成交額（部分市場支援） |
| └─ open_interest | 期貨持倉量（部分市場支援） |
