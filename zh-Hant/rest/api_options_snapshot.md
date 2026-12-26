---
title: 期權快照
description: 依完整合約代碼查詢報價、成交、Greeks 與隱含波動率。
openapi: "openapi.zh-Hant.yaml GET /v1/market/options/snapshot"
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

- 請使用[期權合約目錄](./api_options_contracts)回傳的完整合約代碼。範例合約到期後，請改用未到期合約。
- 可查詢不同標的與到期日的合約。重複的合約代碼只回傳一份快照。
- 合約沒有成交時，`day` 和 `last_trade` 可能為空物件 `{}`。

## 支持的市場

| 市場 | 合約代碼示例 |
|---|---|
| 美股期權 | NVDA270104C00132000, SPY270219P00680000 |

## 請求參數

| 參數名 | 是否必須 | 描述 |
|--------|----------|------|
| symbols | 是 | 1–50 個完整合約代碼，以半形逗號分隔。重複項目計入上限。 |

## 請求範例

查詢 NVDA 買權與 SPY 賣權的行情快照。

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/market/options/snapshot?symbols=NVDA270104C00132000,SPY270219P00680000"
```

## 返回字段說明

| 字段 | 說明 |
|------|------|
| data | 合約快照陣列，依 `details.symbol` 比對合約。 |
| unavailable_symbols | 未回傳快照的合約代碼陣列（可選）。 |

以下欄位也適用於[整鏈快照](./api_options_chain)的 `data.results[]`。暫無資料的欄位可能省略或為 `null`。

`timestamp` 為 Unix 毫秒整數，`timestamp_ns` 為 Unix 奈秒字串。

### 合約條款

| 字段 | 說明 |
|------|------|
| details | 合約條款物件。 |
| details.symbol | 完整合約代碼。 |
| details.underlying_symbol | 實際標的代碼，如 `NVDA`。合約根符號可能與標的不同，例如根符號為 `SPXW` 時，標的為 `SPX`。 |
| details.contract_type | 期權方向，`call` 為買權，`put` 為賣權。 |
| details.exercise_style | 履約方式，`american` 為美式，`european` 為歐式。 |
| details.expiration_date | 合約到期日，格式為 `YYYY-MM-DD`。 |
| details.shares_per_contract | 每張合約對應的股數。指數期權的結算乘數須另查合約規則。 |
| details.strike_price | 合約履約價。 |

### 當日行情

| 字段 | 說明 |
|------|------|
| day | 合約當日行情統計。 |
| day.open | 當日開盤價。 |
| day.high | 當日最高價。 |
| day.low | 當日最低價。 |
| day.close | 截至統計時點的收盤價，盤中可能與最近成交價不同。 |
| day.prev_close | 上一交易日收盤價。 |
| day.price_change | 相對前收盤價的價格變動。 |
| day.price_change_percent | 相對前收盤價的漲跌幅。`-17` 表示下跌 17%，無須再乘以 100。 |
| day.volume | 當日累計成交張數。 |

### 最佳買賣報價

| 字段 | 說明 |
|------|------|
| last_quote | 該合約最近一次最佳買賣報價。 |
| last_quote.bid_price | 最佳買價。 |
| last_quote.bid_quantity | 最佳買價對應的合約張數。 |
| last_quote.bid_exchange | 最佳買價所在交易所的數字代碼。 |
| last_quote.ask_price | 最佳賣價。 |
| last_quote.ask_quantity | 最佳賣價對應的合約張數。 |
| last_quote.ask_exchange | 最佳賣價所在交易所的數字代碼。 |
| last_quote.midpoint | 最佳買價與最佳賣價的平均值。 |
| last_quote.timestamp | 報價更新時間，Unix 毫秒整數。 |
| last_quote.timestamp_ns | 報價更新時間，Unix 奈秒字串。 |

### 最近一筆成交

| 字段 | 說明 |
|------|------|
| last_trade | 該合約最近一筆成交。 |
| last_trade.price | 成交價。 |
| last_trade.quantity | 此筆成交張數。 |
| last_trade.exchange | 成交所在交易所的數字代碼。 |
| last_trade.conditions | 成交條件代碼陣列，元素為整數。 |
| last_trade.timestamp | 行情彙整系統（SIP）收到成交的時間，Unix 毫秒整數。 |
| last_trade.timestamp_ns | 行情彙整系統（SIP）收到成交的時間，Unix 奈秒字串。 |

### 風險指標與估值

| 字段 | 說明 |
|------|------|
| greeks | 期權理論價格對各因素的敏感度估計。 |
| greeks.delta | 標的價格每上漲一個單位，期權理論價格的近似變化量。 |
| greeks.gamma | 標的價格每上漲一個單位，Delta 的近似變化量。 |
| greeks.theta | 時間推移對期權理論價格的影響，反映時間價值衰減。 |
| greeks.vega | 期權理論價格對隱含波動率變化的敏感度。 |
| implied_volatility | 隱含波動率，以小數表示。例如 `0.245` 對應 24.5%。 |
| open_interest | 未平倉合約張數，與當日成交量分別統計。 |
| break_even_price | 期權到期時標的的損益兩平價。 |
| fair_market_value | 期權的估計公允價值。 |
| fair_market_value_timestamp | 公允價值更新時間，Unix 毫秒整數。 |
| fair_market_value_timestamp_ns | 公允價值更新時間，Unix 奈秒字串。 |
