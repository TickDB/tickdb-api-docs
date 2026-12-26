---
title: 逐筆成交
description: 查詢單一產品的逐筆成交價格、數量和時間。部分市場支援依日期或時間範圍查詢歷史成交。
openapi: "openapi.zh-Hant.yaml GET /v1/market/trades"
contextual:
  options:
    - copy
    - view
---

## 套餐權限

| 套餐 | 可用 |
|---|:---:|
| 免費版 | ❌ |
| 基礎版 | ✅ |
| 專業版 | ✅ |
| 全量套餐（A 股、港股、美股） | ✅ |
| 企業版 | ✅ |

## 最近逐筆支援的市場

| 市場 | 示例 |
|---|---|
| 美股 | AAPL.US, TSLA.US, MSFT.US, SPY.US（ETF） |
| 港股 | 700.HK, 9988.HK, 3690.HK, 2800.HK（ETF） |
| A股 | 600519.SH, 000001.SZ, 920186.BJ, 510300.SH（ETF） |
| 美股期權 | NVDA270104C00132000 |
| 美國期貨 | ESH7, CLG7, GCG7, ZNH7 |
| 中國期貨 | BU2609, IC2606, AP8888 |
| 香港期貨 | HSI8888, MHI8888, HTI8888 |
| 加密貨幣 | BTCUSDT, ETHUSDT, ADAUSDT |

## 請求參數

| 參數名 | 是否必須 | 描述 |
|--------|----------|------|
| symbol | 是 | 產品代碼，每次查詢一個產品。合約請填寫完整代碼。 |
| limit | 否 | 返回記錄數。最近逐筆預設 100、最多 1,000。歷史逐筆預設 1,000，取值範圍 1–10,000。 |
| type | 否 | 產品類型。代碼有歧義時，依 `AMBIGUOUS_SYMBOL` 提示選擇。 |
| date | 否 | 查詢日期，格式為 `YYYYMMDD`。與時間範圍互斥。 |
| start_time | 否 | 起始時間（含），與 `end_time` 同時傳入。支援 RFC 3339 或 Unix 毫秒。 |
| end_time | 否 | 結束時間（含），須晚於 `start_time`。同樣支援 RFC 3339 或 Unix 毫秒。 |

## 查詢最近成交

省略日期和時間參數。下例查詢 `700.HK` 最近三筆成交。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=700.HK&limit=3"
```

逐一讀取 `data.trades` 陣列中每筆成交的價格 `price`、數量 `quantity` 和時間 `timestamp`。

## 查詢歷史成交

以下市場支援依日期或時間範圍查詢歷史成交。

| 市場（`type`） | `date` 的含義 | 時間範圍上限 | 超過 `limit` 時 |
|---|---|---|---|
| 美股期權（`options`） | 成交日 | 起訖日期相隔 365 天 | 取最早的成交 |
| 中國期貨（`futures`） | 交易日，含歸屬該日的夜盤 | 北京時間起訖日期相隔 365 天 | 取最近的成交 |
| 美國期貨（`futures`） | 交易時段結束日 | 365 × 24 小時 | 取最近的成交 |

### 依日期查詢

查詢 `SPY261222C00725000` 在 2026 年 12 月 22 日的前三筆成交。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=SPY261222C00725000&type=options&date=20261222&limit=3"
```

### 依時間範圍查詢

查詢 `ESZ6` 在 2026 年 12 月 4 日 14:30:07 至 14:31:07（UTC）之間的最後 25 筆成交。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&start_time=1796394607000&end_time=1796394667000&limit=25"
```

## 返回字段說明

| 字段 | 說明 |
|------|------|
| symbol | 交易產品 |
| type | 產品類型 |
| trades | 成交紀錄陣列。歷史成交依時間遞增排列，所查時段無成交時回傳 HTTP 200 和空陣列 `[]`。 |
| └─ id | 成交識別碼，請以字串讀取。 |
| └─ price | 成交價格 |
| └─ quantity | 成交數量。美股期權以張為單位，中國期貨歷史逐筆以手為單位。 |
| └─ side | 選填。成交方向為 `buy`、`sell` 或 `neutral`。中國期貨歷史逐筆方向不明時為 `unknown`。 |
| └─ trade_session | 選擇性欄位。美股延長交易時段，`pre_market`（盤前）、`post_market`（盤後）或 `overnight`（夜盤）。 |
| └─ timestamp | 成交時間（UTC Unix 毫秒）。同一毫秒可能有多筆成交，請勿僅依時間戳去除重複紀錄。 |
| └─&nbsp;time_precision | 中國期貨歷史逐筆返回 `second`，表示時間戳精確到秒。 |
| └─&nbsp;open_interest_change | 期貨持倉量變化（部分市場支援） |
| └─&nbsp;position_effect | 期貨持倉變化類型（部分市場支援），取值見下表。 |

### `position_effect` 取值說明

| 類型 | 取值 |
|------|------|
| 開倉 | `long_open`（多開）<br />`short_open`（空開）<br />`both_open`（雙開） |
| 平倉 | `long_close`（多平）<br />`short_close`（空平）<br />`both_close`（雙平） |
| 換手 | `long_transfer`（多換）<br />`short_transfer`（空換） |
