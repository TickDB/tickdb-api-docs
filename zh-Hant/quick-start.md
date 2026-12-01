---
title: 快速開始
description: 建立 TickDB API 金鑰，透過 X-API-Key 請求標頭驗證身分，並使用 cURL 查詢港股和美股的行情快照。
---

以下用一次 REST 請求取得騰訊控股（`700.HK`）和蘋果（`AAPL.US`）的最新報價。完整欄位見[行情快照](./rest/api_ticker)。

## 步驟 1：建立 API 金鑰

在 https://tickdb.ai 註冊後，從控制台建立 API 金鑰。

## 步驟 2：身分驗證

所有 TickDB REST API 請求都必須透過以下標頭傳送 API 金鑰：

```http
X-API-Key: YOUR_API_KEY
```

## 步驟 3：基礎 URL

```
https://api.tickdb.ai
```

## 步驟 4：第一個請求

```bash
curl -H "X-API-Key: YOUR_API_KEY" \
     "https://api.tickdb.ai/v1/market/ticker?symbols=700.HK,AAPL.US"
```

### 響應示例

```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "symbol": "700.HK",
      "last_price": "543",
      "volume_24h": "11205874",
      "high_24h": "557",
      "low_24h": "543",
      "price_change_24h": "-9",
      "price_change_percent_24h": "-1.63",
      "timestamp": 1773292807000
    },
    {
      "symbol": "AAPL.US",
      "last_price": "260.81",
      "volume_24h": "26218927",
      "high_24h": "262.13",
      "low_24h": "259.55",
      "price_change_24h": "-0.02",
      "price_change_percent_24h": "-0.01",
      "timestamp": 1773259201000
    }
  ]
}
```
