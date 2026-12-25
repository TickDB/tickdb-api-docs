---
title: 產品查詢
description: 查詢 TickDB 支持的產品，涵蓋外匯、指數、美股、港股、A股、期貨、加密貨幣等市場，產品列表持續增加中。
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
- 市場代碼不區分大小寫
- 除 API 查詢外，您也可以登入 [TickDB 官網](https://tickdb.ai) 用戶中心，在產品管理頁面直接瀏覽和搜尋所有支持的產品

<Frame>
  <img src="/symbols.png" alt="TickDB 用戶中心 - 產品查詢" />
</Frame>

## 市場與產品類型

透過 `market` 和 `type` 參數可以靈活過濾產品，兩者可單獨或組合使用。

| market | type | 說明 | 產品量級 |
|--------|------|------|----------|
| GLOBAL | forex | 外匯貨幣對、貴金屬 | 1,200+ |
| GLOBAL | indices | 市場指數 | 13,300+ |
| GLOBAL | crypto | 加密貨幣交易對 | 800+ |
| US | stock | 美國股票 | 14,300+ |
| US | futures | 美國期貨 | 48,000+ |
| HK | stock | 香港股票 | 3,300+ |
| CN | stock | A股 | 7,500+ |
| CN | futures | 中國期貨 | 1,000+ |
| HK | futures | 香港期貨 | 200+ |

- `market` 按具體市場過濾，如 `market=CN` 返回A股和中國期貨
- `type` 按產品大類過濾，如 `type=stock` 返回 US + HK + CN 全部股票
- 組合使用：`market=HK&type=stock` 僅返回港股
- 組合使用：`market=HK&type=futures` 僅返回香港期貨

## 美國期貨

使用 `market=US` 和 `type=futures` 查詢美國期貨。可同時傳入 `exchange` 和 `category`，返回符合兩個條件的合約。

範例中的 `ESH7` 只代表一個特定合約，不會自動換月。查詢或訂閱即時行情前，請確認合約尚未到期，並直接使用目錄回傳的 `symbol`。

交易所（`exchange`）包括 `CME`、`CBOT`、`NYMEX` 和 `COMEX`。

| `category` | 類別 |
| --- | --- |
| `energy` | 能源 |
| `freight` | 航運 |
| `equity` | 股指與權益 |
| `metals` | 金屬 |
| `agricultural` | 農產品 |
| `weather` | 天氣 |
| `commodity_index` | 商品指數 |
| `foreign_exchange` | 外匯 |
| `interest_rate` | 利率 |
| `housing` | 房地產 |

查詢 CME 股指與權益類合約，每頁返回 3 個。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=US&type=futures&exchange=CME&category=equity&limit=3&offset=0"
```

下一頁保留篩選條件和 `limit`，將 `offset` 增至 `3`。用 `pagination.total` 與 `pagination.offset + pagination.count` 判斷是否還有下一頁。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/symbols/available?market=US&type=futures&exchange=CME&category=equity&limit=3&offset=3"
```

## 請求參數

| 參數名 | 是否必須 | 描述 |
|--------|----------|------|
| type | 否 | 產品類型過濾，可選值：stock, crypto, forex, indices, futures |
| market | 否 | 市場過濾，可選值：GLOBAL, US, HK, CN |
| exchange | 否 | 美國期貨交易所篩選，可選 `CME`、`CBOT`、`NYMEX`、`COMEX`。 |
| category | 否 | 美國期貨類別篩選，可選 `energy`、`freight`、`equity`、`metals`、`agricultural`、`weather`、`commodity_index`、`foreign_exchange`、`interest_rate`、`housing`。 |
| limit | 否 | 每頁返回數量，預設100，最大1000 |
| offset | 否 | 分頁偏移量，預設0 |

## 返回字段說明

| 字段名 | 描述 |
|--------|------|
| products | 產品陣列 |
| └─ symbol | 產品代碼 |
| └─ name | 產品名稱 |
| └─ market | 市場代碼 |
| └─ type | 產品類型（stock/crypto/forex/indices/futures） |
| └─ exchange | 交易所代碼，目錄提供該欄位時返回，如 `CME`。 |
| └─ category | 產品類別代碼，目錄提供該欄位時返回，如 `equity`。 |
| └─ currency | 交易幣種（CNY/USD/HKD/USDT） |
| └─ is_active | 是否活躍 |
| └─ updated_at | 更新時間，RFC 3339 日期時間字符串，包含時區信息 |
| summary | 匯總資訊 |
| └─ total_products | 產品總數 |
| └─ by_market | 按市場統計數量 |
| └─ by_type | 按類型統計數量 |
| └─ last_updated | 最後更新時間，RFC 3339 日期時間字符串，包含時區信息 |
| pagination | 分頁資訊 |
| └─ limit | 每頁數量 |
| └─ offset | 偏移量 |
| └─ total | 總數 |
| └─ count | 當前頁返回數量 |
