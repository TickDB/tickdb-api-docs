---
title: 行情快照
description: 查詢一個或多個產品的最新行情，包括最新成交價、漲跌幅、成交量和買賣報價。
openapi: "openapi.zh-Hant.yaml GET /v1/market/ticker"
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

- `data` 一律為陣列，依請求中有效代碼的順序回傳。
- 每筆行情包含 `symbol`、`last_price` 和 `timestamp`。其他欄位因市場和交易時段而異。

## 支持的市場

| 市場 | 示例 | `type` |
|---|---|---|
| 外匯 | EURUSD, GBPUSD, USDJPY | forex |
| 貴金屬 | XAUUSD, XAGUSD | forex |
| 指數 | SPX, NDX, DJI | indices |
| 美股 | AAPL.US, NVDA.US, TSLA.US | stock |
| 港股 | 700.HK, 9988.HK, 3690.HK | stock |
| A股 | 600519.SH, 000001.SZ, 920186.BJ | stock |
| 美股期權 | NVDA270104C00132000 | options |
| 美國期貨 | ESH7, CLG7, GCG7, ZNH7 | futures |
| 中國期貨 | BU2609, IC2606, AP8888 | futures |
| 香港期貨 | HSI8888, MHI8888, HTI8888 | futures |
| 加密貨幣 | BTCUSDT, ETHUSDT, ADAUSDT | crypto |

## 請求參數

| 參數名 | 是否必須 | 描述 |
|--------|----------|------|
| symbols | 是 | 一個或多個產品代碼，用半形逗號分隔，最多 50 個。 |
| type | 否 | 產品類型。代碼無歧義時可省略。 |

如果介面傳回 `AMBIGUOUS_SYMBOL`，請從 `data.available_types[].type` 中選擇對應的類型，填入 `type` 後重試。

股票使用帶市場後綴的代碼。期貨和期權使用完整合約代碼，具體格式見[資料規範](../data-specification)。

## 請求範例

### 批次查詢

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/ticker?symbols=700.HK,AAPL.US"
```

在 `data` 陣列中依 `symbol` 找到產品，讀取 `last_price` 取得最新成交價。需要持續接收更新時，可[訂閱即時行情](../websocket/ticker)。

### 查詢單個產品

只查一個產品時，在 `symbols` 中傳入一個代碼即可。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/ticker?symbols=EURUSD"
```

## 返回字段說明

| 字段 | 說明 |
|------|------|
| symbol | 交易產品 |
| name | 產品名稱 |
| type | 產品類型 |
| category | 產品類別，例如 `etf`、`equity`。 |
| last_price | 最新成交價 |
| open | 開盤價。傳統市場通常按目前交易日或交易時段統計，加密貨幣按對應統計週期計算。 |
| prev_close | 昨收價或參考價。美國期貨使用上一交易時段的結算價，加密貨幣使用對應統計週期的參考價。 |
| bid_price | 最佳買價 |
| ask_price | 最佳賣價 |
| volume_24h | 累計成交量。加密貨幣通常按過去 24 小時滾動統計，傳統市場通常按當日或目前交易時段統計。 |
| quote_volume_24h | 成交額，統計週期與 `volume_24h` 一致。 |
| high_24h | 最高價，統計週期與 `volume_24h` 一致。 |
| low_24h | 最低價，統計週期與 `volume_24h` 一致。 |
| price_change_24h | 價格變化，統計週期與 `volume_24h` 一致。 |
| price_change_percent_24h | 價格變化百分比，保留兩位小數。 |
| timestamp | Unix 毫秒時間戳。美股期權使用最新成交時間，買賣報價可能獨立更新。 |
| pre_market_quote | 盤前行情，適用於美股等支援延長交易時段的產品。 |
| ├─ last_done | 盤前最新成交價 |
| ├─ timestamp | 盤前行情時間戳（毫秒，UTC） |
| ├─ volume | 盤前成交量 |
| ├─ quote_volume | 盤前成交額 |
| ├─ high | 盤前最高價 |
| ├─ low | 盤前最低價 |
| └─ prev_close | 盤前參考昨收價 |
| post_market_quote | 盤後行情，適用於美股等支援延長交易時段的產品。 |
| ├─ last_done | 盤後最新成交價 |
| ├─ timestamp | 盤後行情時間戳（毫秒，UTC） |
| ├─ volume | 盤後成交量 |
| ├─ quote_volume | 盤後成交額 |
| ├─ high | 盤後最高價 |
| ├─ low | 盤後最低價 |
| └─ prev_close | 盤後參考昨收價 |
| overnight_quote | 夜盤行情，適用於美股等支援延長交易時段的產品。 |
| ├─ last_done | 夜盤最新成交價 |
| ├─ timestamp | 夜盤行情時間戳（毫秒，UTC） |
| ├─ volume | 夜盤成交量 |
| ├─ quote_volume | 夜盤成交額 |
| ├─ high | 夜盤最高價 |
| ├─ low | 夜盤最低價 |
| └─ prev_close | 夜盤參考昨收價 |
