---
title: 數據規範
description: 交易品種命名、時間戳和 K 線間隔規則。
---

## 交易品種命名規則

- 外匯：`EURUSD`
- 貴金屬：`XAUUSD`
- 指數：`SPX`
- 美股：`AAPL.US`
- 美股期權：`NVDA270104C00132000`
- 港股：`700.HK`
- A 股：`000001.SZ`（深圳）、`600000.SH`（上海）、`920186.BJ`（北京）
- 中國期貨：`BU2609`（普通合約）、`AP7777`（次主力連續）、`AP8888`（主力連續）、`AP9999`（加權連續）
- 美國期貨：`ESH7`
- 香港期貨：`HSI8888`（恒生指數期貨）、`MHI8888`（小型恒生指數期貨）
- 加密貨幣：`BTCUSDT`

中國期貨使用 `market=CN` 和 `type=futures`。普通合約代碼會隨交割月份變化；連續合約用於行情跟蹤，不代表實際可交割合約。

## 美股期權

合約代碼 `NVDA270104C00132000` 由四部分組成。

| 組成部分 | 範例 | 說明 |
| --- | --- | --- |
| 合約根代碼 | NVDA | 可能與標的代碼不同 |
| 到期日 | 270104 | 2027 年 1 月 4 日（YYMMDD） |
| 期權方向 | C | C 表示買權，P 表示賣權 |
| 履約價 | 00132000 | 132000 ÷ 1000 = 132 美元 |

- 用**標的代碼**（如 NVDA）查詢[合約目錄](./rest/api_options_contracts)或[整鏈快照](./rest/api_options_chain)。
- 用目錄回傳的**完整合約代碼**查詢[期權快照](./rest/api_options_snapshot)或[訂閱行情](./websocket/websocket_quickstart#美股期權訂閱)。

## 美國期貨

在[產品查詢](./rest/api_symbols)中使用 `market=US` 和 `type=futures` 查找美國期貨合約。行情查詢和訂閱使用目錄返回的原始合約代碼，例如 `ESH7`，並傳入 `type=futures`。

到期日不同的合約使用不同的代碼。合約到期後可能查不到即時行情，最近成交也可能停留在最後交易日。換月時，請從目錄中選擇未到期的新合約，更新 REST 請求中的代碼，並用新代碼重新訂閱 WebSocket 行情。查詢歷史資料時，使用目標時段對應的合約代碼。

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

## 時間戳

- 期權快照中的 `timestamp` 為 Unix 毫秒整數，`timestamp_ns` 為同一時刻的 Unix 奈秒字串。
- 時間字段的格式和單位以具體接口的字段說明為準，不應統一按毫秒解析。
- Unix 時間戳通常以毫秒為單位；資金流向接口的時間戳以秒為單位。日期可使用 `YYYY-MM-DD` 格式；日期時間可使用 RFC 3339 標準，如 `2026-09-21T05:30:00Z`。
- Unix 時間戳表示基於 UTC 的時刻；帶時區偏移的日期時間字符串應按其偏移量解析。

## 期貨歷史逐筆

[歷史逐筆成交](./rest/api_trades)使用 `type=futures`。中國期貨支援月份合約（如 `TL2703`）和主力連續合約（如 `TL8888`），按交易所交易日歸屬夜盤。成交量以手為單位，時間戳使用 Unix 毫秒，精度為秒（`time_precision=second`）。美國期貨使用原始合約代碼（如 `ESZ6`），按交易時段結束日查詢。

## 成交方向

逐筆成交物件的 `side` 為選填欄位。市場提供方向資料時，可返回 `buy`、`sell` 或 `neutral`。中國期貨歷史逐筆方向不明時返回 `unknown`。
