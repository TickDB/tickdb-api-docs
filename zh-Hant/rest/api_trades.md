---
title: 逐筆成交
description: 查詢最近逐筆成交，以及中國期貨和美國期貨的歷史逐筆成交。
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

## 注意事項

省略 `date`、`start_time` 和 `end_time` 查詢最近逐筆。美國期貨的最近及歷史成交物件均省略 `side`，成交時間戳以 UTC Unix 毫秒表示。

## 最近逐筆支援的市場

| 市場 | 示例 |
|---|---|
| 美股 | AAPL.US, TSLA.US, MSFT.US, SPY.US（ETF） |
| 港股 | 700.HK, 9988.HK, 3690.HK, 2800.HK（ETF） |
| A股 | 600519.SH, 000001.SZ, 920186.BJ, 510300.SH（ETF） |
| 美國期貨 | ESH7, CLG7, GCG7, ZNH7 |
| 中國期貨 | BU2609, IC2606, AP8888 |
| 香港期貨 | HSI8888, MHI8888, HTI8888 |
| 加密貨幣 | BTCUSDT, ETHUSDT, ADAUSDT |

## 請求參數

| 參數名 | 是否必須 | 描述 |
|--------|----------|------|
| symbol | 是 | 產品代碼。中國期貨可用月份合約（如 `TL2703`）或主力連續合約（如 `TL8888`）。美國期貨使用目錄中的原始合約代碼，如 `ESH7`。 |
| limit | 否 | 返回記錄數。最近逐筆預設 100、最多 1,000。中國期貨和美國期貨歷史逐筆預設 1,000、最多 10,000。 |
| type | 否 | 產品類型，可選。代碼無歧義時無需傳遞；若返回 `AMBIGUOUS_SYMBOL` 錯誤，按提示傳入對應值即可。可選值：`stock`、`indices`、`crypto`、`forex`、`futures`。查詢中國期貨和美國期貨歷史逐筆時傳入 `futures`。 |
| date | 否 | 歷史逐筆日期（`YYYYMMDD`）。中國期貨填交易日，美國期貨填交易時段結束日。與 `start_time`、`end_time` 互斥。 |
| start_time | 否 | 中國期貨和美國期貨歷史逐筆的起點（含），使用 RFC 3339 或 Unix 毫秒。須與 `end_time` 同時傳入，省略 `date`。 |
| end_time | 否 | 範圍終點（含），使用 RFC 3339 或 Unix 毫秒。須與 `start_time` 同時傳入且晚於起點。中國期貨按北京時間計算，起訖日期最多相隔 365 天。美國期貨最長 365 × 24 小時。 |

## 美國期貨最近逐筆

> 美國期貨合約有到期日，範例代碼僅供參考。查詢前請從[產品目錄](./api_symbols)選擇未到期的合約，換月後更新請求中的代碼。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESH7&type=futures&limit=5"
```

## 中國期貨和美國期貨歷史逐筆

從[產品目錄](./api_symbols)選擇合約，傳入 `type=futures`。按日查詢只傳 `date`，按時間範圍查詢同時傳入 `start_time` 和 `end_time`，兩種方式互斥。

| 市場 | `date` 的含義 | 時間範圍上限 |
|---|---|---|
| 中國期貨 | 交易所交易日，包含歸屬該交易日的夜盤 | 按北京時間計算，起訖日曆日最多相隔 365 天 |
| 美國期貨 | 交易時段結束日，該時段可能從前一天開始 | 起訖時間最多相隔 365 × 24 小時 |

時間範圍包含兩端，結束時間須晚於開始時間。歷史逐筆預設返回 1,000 筆，最多 10,000 筆，按成交時間升冪排列。

### 中國期貨

成交筆數超過 `limit` 時，保留所查時段內最近的 `limit` 筆。下例查詢主力連續合約 `TL8888` 在 2026 年 12 月 11 日交易日的最後一筆成交。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=TL8888&type=futures&date=20261211&limit=1"
```

成交物件節錄。成交數量為 2 手，`timestamp` 使用 Unix 毫秒，精度為秒。同一秒內可能有多筆成交。

```json
{
  "price": "119.49",
  "quantity": "2",
  "side": "buy",
  "timestamp": 1796973299000,
  "time_precision": "second"
}
```

按時間範圍查詢 `AU8888` 夜盤。北京時間 2026 年 12 月 10 日 21:00 至 21:01 屬於 12 月 11 日交易日。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=AU8888&type=futures&start_time=1796907600000&end_time=1796907660000&limit=20"
```

### 美國期貨

按交易時段結束日查詢 `ESZ6`。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&date=20261204&limit=10"
```

按時間範圍查詢 `ESZ6`，使用 RFC 3339 表示起訖時間。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&start_time=2026-12-04T14%3A30%3A07Z&end_time=2026-12-04T14%3A31%3A07Z&limit=25"
```

同一時間範圍也可用 Unix 毫秒表示。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/trades?symbol=ESZ6&type=futures&start_time=1796394607000&end_time=1796394667000&limit=25"
```

上面的時間範圍請求返回的第一筆成交物件節錄。

```json
{
  "price": "7357.75",
  "quantity": "1",
  "timestamp": 1796394607000
}
```

## 返回字段說明

| 字段 | 說明 |
|------|------|
| symbol | 交易產品 |
| type | 產品類型 |
| trades | 中國期貨和美國期貨歷史逐筆按成交時間升序返回。所查時段無成交時返回 HTTP 200，`data.trades` 為 `[]`。 |
| └─ id | 成交ID |
| └─ price | 成交價格 |
| └─ quantity | 成交數量。中國期貨歷史逐筆以手為單位。 |
| └─ side | 選填。成交方向為 `buy`、`sell` 或 `neutral`。中國期貨歷史逐筆方向不明時為 `unknown`。美國期貨省略此欄位。 |
| └─ timestamp | 成交時間（毫秒時間戳，UTC） |
| └─&nbsp;time_precision | 中國期貨歷史逐筆返回 `second`，表示時間戳精確到秒。 |
| └─&nbsp;open_interest_change | 持倉量變化。適用的期貨市場提供相關資料時返回。 |
| └─&nbsp;position_effect | 持倉影響。適用的期貨市場提供相關資料時返回，取值見下表。 |

### `position_effect` 取值說明

| 類型 | 取值 |
|------|------|
| 開倉 | `long_open`（多開）<br />`short_open`（空開）<br />`both_open`（雙開） |
| 平倉 | `long_close`（多平）<br />`short_close`（空平）<br />`both_close`（雙平） |
| 換手 | `long_transfer`（多換）<br />`short_transfer`（空換） |
