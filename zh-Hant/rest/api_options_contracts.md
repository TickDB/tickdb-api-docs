---
title: 期權合約目錄
description: 依標的、到期日、履約價與期權方向篩選合約，取得完整合約代碼。
openapi: "openapi.zh-Hant.yaml GET /v1/market/options/contracts"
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

- 在[產品查詢](./api_symbols)中傳入 `market=US&type=options`，從 `data.products[].symbol` 取得標的代碼。
- 若要比較同一標的下各合約的報價與 Greeks，可直接查詢[整鏈快照](./api_options_chain)。

## 支持的市場

| 市場 | 標的代碼示例 |
|---|---|
| 美股期權 | NVDA, SPY |

## 請求參數

| 參數名 | 是否必須 | 描述 |
|--------|----------|------|
| symbol | 是 | 傳入一個標的代碼，例如 `NVDA`，最長 64 個字元。 |
| contract_type | 否 | `call` 為買權，`put` 為賣權。省略時查詢兩種方向。 |
| expiration_date | 否 | 指定到期日（`YYYY-MM-DD`）。不可與到期日範圍併用。 |
| expiration_date_from | 否 | 最早到期日，含當日（`YYYY-MM-DD`）。 |
| expiration_date_to | 否 | 最晚到期日，含當日（`YYYY-MM-DD`）。 |
| strike_price | 否 | 指定非負履約價，支援小數。不可與履約價範圍併用。 |
| strike_price_min | 否 | 最低履約價，非負，含此值。 |
| strike_price_max | 否 | 最高履約價，非負，含此值。 |
| expired | 否 | 預設 `false`，查詢未到期合約。傳入 `true` 查詢已到期合約。 |
| limit | 否 | 每頁 1–1000 筆，預設 100。 |
| offset | 否 | 略過的合約數，範圍 0–20000，預設 0。超過上限時，可依到期日或履約價拆分查詢。 |

依到期日或履約價範圍篩選時，可只指定上限或下限。

## 請求範例

查詢 2027 年 1 月 4 日到期、履約價為 132 美元的 NVDA 買權。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/contracts?symbol=NVDA&expiration_date=2027-01-04&strike_price=132&contract_type=call"
```

## 返回字段說明

以下欄位位於 `data` 中。本頁沒有合約時，`products` 為空陣列。

| 字段 | 說明 |
|------|------|
| products | 本頁的合約清單，依到期日、履約價、期權方向及合約代碼依序遞增排列。 |
| products[].symbol | 完整合約代碼，如 `NVDA270104C00132000`。 |
| products[].name | 合約名稱。 |
| products[].underlying_symbol | 實際標的代碼，如 `NVDA`。合約代碼的根符號可能與標的代碼不同。 |
| products[].market | 市場代碼為 `US`。 |
| products[].type | 產品類型為 `options`。 |
| products[].contract_type | 期權方向，`call` 為買權，`put` 為賣權。 |
| products[].exercise_style | 履約方式，`american` 為美式，`european` 為歐式。 |
| products[].expiration_date | 合約到期日，格式為 `YYYY-MM-DD`。 |
| products[].shares_per_contract | 每張合約對應的股數。本例為 100。指數期權的結算乘數須另查合約規則。 |
| products[].strike_price | 合約履約價，範例中為 132。 |
| pagination | 翻頁時保持篩選條件不變，將 `offset` 設為 `pagination.offset + pagination.count`。達到 `pagination.total` 或本頁為空時停止。 |
| pagination.limit | 每頁最多回傳的合約數。 |
| pagination.offset | 請求指定的偏移量。 |
| pagination.count | 本頁實際回傳的合約數。 |
| pagination.total | 符合篩選條件的合約總數。 |
