---
title: 實時 K 線
description: 指定一個週期，查詢一個或多個產品各自最新的一根 K 線。
openapi: "openapi.zh-Hant.yaml GET /v1/market/kline/latest"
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

## 注意事項
- 最新 K 線可能仍在形成，資料會隨成交更新。
- 各產品使用相同的 `interval`。成交較少時，最近一根 K 線可能早於目前週期，請核對 `time`。
- 若需按時間範圍查詢 K 線，請使用[K 線查詢](./api_kline)。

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
| symbols | 是 | 一個或多個產品代碼，用半形逗號分隔，最多 50 個。 |
| interval | 是 | K 線週期，例如 `1m`（1 分鐘）或 `1d`（1 天）。 |
| type | 否 | 產品類型。代碼有歧義時，依 `AMBIGUOUS_SYMBOL` 提示選擇。 |
| adjust | 否 | 復權方式，預設為 `none`（不復權）。A 股、港股和美股另支援 `forward`（前復權）和 `backward`（後復權）。 |

## 請求範例

下例一次查詢兩個產品各自最新的 3 分鐘 K 線。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/kline/latest?symbols=AAPL.US,00700.HK&interval=3m"
```

批次查詢可能只回傳部分產品。請依 `data[].symbol` 比對產品。`klines` 非空時，`klines[0]` 是該產品最新的一根 K 線。

## 返回字段說明

| 字段 | 說明 |
|------|------|
| symbol | 交易產品 |
| type | 產品類型 |
| interval | K線週期 |
| adjust | 實際使用的復權方式：`none`、`forward` 或 `backward` |
| klines | 各產品最近一根可用的 K 線。 |
| └─ time | K 線起始時間，Unix 毫秒時間戳。 |
| └─ open | 開盤價 |
| └─ high | 最高價 |
| └─ low | 最低價 |
| └─ close | 收盤價 |
| └─ volume | 成交量。美股期權以張為單位。 |
| └─ quote_volume | 成交額（部分市場支援） |
| └─ open_interest | 期貨持倉量（部分市場支援） |
