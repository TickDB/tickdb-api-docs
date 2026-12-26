---
title: 產品查詢
description: 按市場和產品類型查找可用產品，取得查詢和訂閱行情所需的產品代碼。
openapi: "openapi.zh-Hant.yaml GET /v1/symbols/available"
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

市場代碼 `market` 不區分大小寫。

登入 [TickDB 官網](https://tickdb.ai) 後，在用戶中心（控制台）的左側選單選擇 [**產品查詢**](https://tickdb.ai/dashboard?tab=markets)。

1. 依市場和產品類型瀏覽，或在搜尋框中輸入產品代碼（Symbol）或名稱。
2. 核對產品名稱和所屬市場，點選 **Symbol** 欄中的代碼即可複製，用於 API 請求。
3. 選擇 API Key，點選產品右側的 **實時行情** 或 **K綫**，查看行情資料和 API 呼叫範例。

如果找不到需要的產品，可點選頁面頂部的 **提交標的需求**。

## 市場與產品類型

`market` 和 `type` 可單獨使用，也可組合篩選。例如，`type=stock` 查詢所有股票，`market=HK&type=stock` 只查詢港股。

| market | type | 說明 | 代碼範例 | 產品量級 |
|---|---|---|---|---|
| GLOBAL | forex | 外匯貨幣對、貴金屬 | EURUSD, XAUUSD | 1,200+ |
| GLOBAL | indices | 全球指數 | SPX | 13,300+ |
| GLOBAL | crypto | 加密貨幣 | BTCUSDT | 800+ |
| US | stock | 美股 | AAPL | 14,300+ |
| US | options | 美股期權標的 | NVDA | `pagination.total` |
| US | futures | 美國期貨 | ESH7 | 48,000+ |
| HK | stock | 港股 | 700 | 3,300+ |
| HK | indices | 港股指數 | HSI | 5 |
| HK | futures | 香港期貨 | HSI8888 | 100+ |
| CN | stock | A 股 | 600519 | 7,500+ |
| CN | indices | A 股指數 | 000001 | 500+ |
| CN | futures | 中國期貨 | IF8888 | 900+ |

符合篩選條件的產品總數見 `data.pagination.total`。查詢期權時，介面回傳標的代碼。使用該代碼查詢[合約目錄](./api_options_contracts)即可取得完整合約代碼。

## 請求範例

### 按市場和類型篩選

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=HK&type=stock&limit=3"
```

從 `data.products[].symbol` 讀取產品代碼。例如，港股騰訊控股的代碼為 `700`，查詢[行情快照](./api_ticker)時傳入 `symbols=700.HK`。其他市場的代碼格式見[資料規範](../data-specification)。

### 取得下一頁

保留篩選條件和 `limit`，將 `offset` 加上本頁回傳的產品數 `data.pagination.count`。例如，第一頁回傳 3 個產品時，下一頁從 `offset=3` 開始。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=HK&type=stock&limit=3&offset=3"
```

當 `data.pagination` 中的 `offset + count` 達到 `total` 時，已取得所有符合條件的產品。

## 請求參數

| 參數名 | 是否必須 | 描述 |
|--------|----------|------|
| type | 否 | 產品類型過濾，可選值：stock, crypto, forex, indices, futures, options |
| market | 否 | 市場過濾，可選值：GLOBAL, US, HK, CN |
| exchange | 否 | 按交易所篩選美國期貨，例如 `CME`。 |
| category | 否 | 按產品類別篩選美國期貨，例如 `equity`。類別代碼見[資料規範](../data-specification)。 |
| limit | 否 | 每頁返回數量，預設100，最大1000 |
| offset | 否 | 分頁偏移量，預設0 |

## 返回字段說明

| 字段名 | 描述 |
|--------|------|
| products | 產品陣列 |
| └─ symbol | 產品代碼。`type=options` 時為標的代碼。 |
| └─ name | 產品名稱 |
| └─ market | 市場代碼 |
| └─ type | 產品類型（stock/crypto/forex/indices/futures/options） |
| └─ exchange | 交易所代碼（選填），如 `CME`。 |
| └─ category | 產品類別代碼（選填），如 `equity`。 |
| └─ currency | 交易幣種（CNY/USD/HKD/USDT） |
| └─ is_active | 是否活躍 |
| └─ updated_at | 更新時間，RFC 3339 日期時間字符串，包含時區信息 |
| summary | 完整產品目錄的統計資訊 |
| └─ total_products | 產品總數 |
| └─ by_market | 按市場統計數量 |
| └─ by_type | 按類型統計數量 |
| └─ last_updated | 最後更新時間，RFC 3339 日期時間字符串，包含時區信息 |
| pagination | 分頁資訊 |
| └─ limit | 每頁數量 |
| └─ offset | 偏移量 |
| └─ total | 符合篩選條件的產品總數 |
| └─ count | 當前頁返回數量 |
