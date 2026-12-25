---
title: WebSocket 訂閱查詢
description: 查看目前 API Key 各個線上連線訂閱的標的、市場、頻道和訂閱狀態。
openapi: "openapi.zh-Hant.yaml GET /v1/connections/subscriptions"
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

使用建立 WebSocket 連線時的 API Key。即使同一帳戶有多個 Key，也只返回本次請求使用的 Key 的線上連線。查詢帳戶下各 Key 的有效期，請使用 [API Key 管理](./api_key_status)。

## 請求參數

無需查詢參數。透過 `X-API-Key` 請求標頭傳入有效且已開啟 HTTP 存取權限的 Key。

## 請求示例

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/connections/subscriptions"
```

## 回應範例

下例中，連線 `conn-a` 訂閱了 `700.HK` 的兩個頻道，連線 `conn-b` 訂閱了美股全量行情。共 3 筆訂閱，其中 1 筆仍在處理中。

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "api_key_id": "example-key-id",
    "connection_count": 2,
    "subscription_count": 3,
    "connections": [
      {
        "connection_id": "conn-a",
        "subscription_count": 2,
        "subscriptions": [
          {
            "symbol": "700.HK",
            "type": "stock",
            "channel": "depth",
            "status": "subscribing"
          },
          {
            "symbol": "700.HK",
            "type": "stock",
            "channel": "ticker",
            "status": "subscribed"
          }
        ]
      },
      {
        "connection_id": "conn-b",
        "subscription_count": 1,
        "subscriptions": [
          {
            "universe": "US_Stock",
            "channel": "ticker",
            "status": "subscribed"
          }
        ]
      }
    ]
  }
}
```

## 返回欄位說明

以下欄位位於 `data` 中。要查看逐一訂閱的標的，請遍歷 `connections[].subscriptions[]` 並讀取 `symbol`。全量訂閱只返回 `universe`，不展開成分股。

| 欄位 | 說明 |
|---|---|
| api_key_id | 目前 API Key 的 ID。 |
| connection_count | 線上連線數，包含尚未訂閱行情的連線。 |
| subscription_count | 訂閱筆數，包含訂閱中的項目。最外層為所有連線的總數，連線內為該連線的筆數。 |
| connections | 線上連線清單。沒有線上連線時返回 `[]`，兩個計數均為 0。 |
| └─ connection_id | WebSocket 連線成功訊息中的連線 ID。 |
| └─ subscriptions | 該連線的訂閱清單。全部取消訂閱後連線仍保留，清單為 `[]`。 |
| &nbsp;&nbsp;└─ symbol | 單一標的的公開代碼，如 `700.HK`。 |
| &nbsp;&nbsp;└─ type | 單一標的的產品類型，如 `stock`。 |
| &nbsp;&nbsp;└─ universe | 全量訂閱的市場集合，如 `CN_Stock`、`HK_Stock`、`US_Stock`。此時省略 `symbol` 和 `type`。 |
| &nbsp;&nbsp;└─ channel | 訂閱頻道，如 `ticker`、`depth`、`trade`。 |
| &nbsp;&nbsp;└─ status | `subscribing` 表示正在處理，`subscribed` 表示已完成訂閱登記。 |

## 計數與狀態

- 每個連線按標的或市場集合、頻道分別計數。同一標的訂閱兩個頻道算兩筆，兩個連線訂閱同一標的的同一頻道也算兩筆。
- 尚在排隊的請求可能暫未顯示。訂閱失敗或取消訂閱完成後，對應項目會移除。連線關閉後，該連線及其訂閱一併移除。
- `subscribed` 表示訂閱已登記。休市或行情未變化時可能沒有推送，命令結果以 WebSocket 回應為準。

## 錯誤處理

無法取得完整清單時返回 HTTP 503（`SUBSCRIPTIONS_UNAVAILABLE`）。請稍後重試，避免誤判為零訂閱。驗證失敗（401）、未開啟 HTTP 權限（403）或請求過於頻繁（429）請參閱[錯誤碼](../errors)。
