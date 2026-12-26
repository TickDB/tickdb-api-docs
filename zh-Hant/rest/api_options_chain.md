---
title: 整鏈快照
description: 查詢同一標的下所有可用期權合約的行情快照，可依到期日、履約價與期權方向篩選。
openapi: "openapi.zh-Hant.yaml GET /v1/market/options/snapshot/chain"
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

- 用 `symbol` 指定[產品查詢](./api_symbols)回傳的標的代碼。已知完整合約代碼時，可直接查詢[期權快照](./api_options_snapshot)。
- 合約沒有成交時，`day` 和 `last_trade` 可能為空物件 `{}`。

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
| limit | 否 | 每頁 1–250 筆，預設 100。翻頁時保持不變。 |
| cursor | 否 | 首頁省略。下一頁原樣傳入上次回傳的非空 `data.next_cursor`。 |

依到期日或履約價範圍篩選時，可只指定上限或下限。

## 請求範例

### 依標的查詢

只傳入標的代碼 `symbol=NVDA` 即可取得第一頁合約快照。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA"
```

在 `data.results[]` 中依 `details.expiration_date` 和 `details.strike_price` 選擇合約。該合約的最佳買價和最佳賣價分別為 `last_quote.bid_price` 和 `last_quote.ask_price`。

若要[訂閱盤口](../websocket/websocket_quickstart#美股期權訂閱)，請將所選合約的 `details.symbol` 填入 `data.symbols` 陣列。

### 依到期日與履約價篩選

查詢 2027 年 1 月 4 日到期、履約價為 132 美元的 NVDA 買權。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA&expiration_date=2027-01-04&strike_price=132&contract_type=call"
```

### 依游標翻頁

下例查詢履約價介於 130 到 135 的 NVDA 買權，每頁最多 10 張。首頁省略 `cursor`。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA&contract_type=call&strike_price_min=130&strike_price_max=135&limit=10"
```

若 `data.next_cursor` 非空，請將它原樣指定給 `NEXT_CURSOR`，保持標的、篩選條件和 `limit` 不變。

```bash
NEXT_CURSOR="<NEXT_CURSOR>"
curl -G -H "X-API-Key: <YOUR_API_KEY>" \
  --data-urlencode "cursor=$NEXT_CURSOR" \
  "https://api.tickdb.ai/v1/market/options/snapshot/chain?symbol=NVDA&contract_type=call&strike_price_min=130&strike_price_max=135&limit=10"
```

`data.next_cursor` 為空字串時，已到最後一頁。變更查詢條件或游標失效後，請從第一頁重新查詢。

## 返回字段說明

| 字段 | 說明 |
|------|------|
| results | `data` 下的快照陣列。各項的 `details.symbol` 是完整合約代碼，`details.underlying_symbol` 是實際標的代碼。 |
| results[].day | 合約當日行情統計。 |
| results[].day.vwap | 選擇性欄位。當日成交量加權平均價。 |
| results[].day.timestamp | 選擇性欄位。當日統計更新時間，Unix 毫秒整數。 |
| results[].day.timestamp_ns | 選擇性欄位。當日統計更新時間，Unix 奈秒字串。 |
| next_cursor | 下一頁游標，空字串表示已到末頁。 |

每份合約的報價、成交和風險指標等欄位見[期權快照](./api_options_snapshot)。
