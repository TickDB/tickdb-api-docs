---
title: TickDB 文檔
description: 統一即時行情數據 API，支援外匯、指數、美股、港股、A 股、期貨與加密貨幣。
---

歡迎使用 **TickDB 在線文檔**。

TickDB 是一個**面向開發者的統一即時行情數據 API**，透過單一連線即可存取多個金融市場的即時與歷史行情數據，幫助你避免管理多個資料來源與協議的複雜性，專注於產品與策略本身。

---

## 什麼是 TickDB？

TickDB 專為需要**可靠、低延遲、可長期依賴**行情數據的開發者所構建。

透過 **一次接入（one connection）**，即可無縫存取外匯、貴金屬、指數、美股、港股、A 股、期貨與加密貨幣等市場的行情資料。

TickDB 支援多種數據形式，包括 **tick 級成交數據、盤口深度（Order Book）、K 線（Candlestick）與全量市場行情**，並提供 **財務與基本面數據、財經日曆與市場資訊**。可透過 **REST API 與 WebSocket** 接入，適用於量化交易、即時行情系統、基本面研究、交易平台與資料分析等場景。

---

## 核心特性

- **統一接入**  
  一套 API 覆蓋多個市場與資產類別

- **即時數據**  
  基於 WebSocket 的串流推送，適用於即時行情場景

- **全量行情**
  覆蓋A股、港股和美股；單次 REST 請求即可取得指定市場的完整行情快照，一次 WebSocket 訂閱即可持續接收該市場全部標的的即時行情更新

- **多市場支援**  
  外匯、貴金屬、指數、美股、港股、A 股、期貨、加密貨幣

- **財務與基本面**
  提供公司資料、財務報表、估值、行業、分紅和股東持倉等數據

- **財經日曆**
  按財報、股息、拆股、新股及其他事件分類查詢

- **市場資訊**
  提供市場狀態、交易時段、交易日曆和個股新聞

- **開發者友好**  
  REST API + WebSocket，文件完整、範例清晰

- **AI 友好**  
  提供即時行情、財務與基本面、財經日曆與市場資訊等結構化數據輸入，便於 AI 開展公司分析、市場監控、事件追蹤與研究輔助；支援 Skill、MCP、CLI 多種接入方式

---

## AI 整合

TickDB 提供三檔 AI 原生接入方式，從零配置對話到終端自動化全覆蓋。

### Skill

**對話即用，零配置**

透過 [ClawHub](https://clawhub.com) 一鍵安裝，任意 LLM 即可調用 TickDB 行情數據。

```bash
npx clawhub@latest install tickdb-market-data
```

- 零註冊自動試用
- 72 核心品種免費
- 任意 LLM 通用

### MCP

**永久整合，一次配置**

透過 Hosted MCP Server 接入，相容 Claude Code、Cursor、Kiro、Zed 等所有 MCP 客戶端。

配置示例（以 Claude 為例，路徑：`~/.claude/settings.json`）：

```json
{
  "mcpServers": {
    "tickdb": {
      "type": "http",
      "url": "https://mcp.tickdb.ai/",
      "headers": {
        "X-TickDB-Key": "<YOUR_API_KEY>"
      }
    }
  }
}
```

- Hosted mcp.tickdb.ai，無需自部署
- HTTPS + Header 鑑權
- 相容所有 MCP 協議客戶端
- 可查詢行情快照、K 線、財務報表和估值數據

### CLI

**終端 & AI Agent 就緒**

全域安裝後即可在終端直接查詢行情，也適合 Agent 透過 bash-tool 調用。

```bash
npm install -g tickdb
tickdb config set-key YOUR_API_KEY
tickdb ticker BTCUSDT,XAUUSD,AAPL.US
```

- JSON / 表格雙輸出
- 16 個原生命令
- Bash-tool 友好，適合 Agent 調用

### llms.txt

**為 AI 提供文檔上下文**

可向 AI 助手提供[繁體中文文檔索引](https://docs.tickdb.ai/_llms/zh-hant.txt)，以查找各頁內容。[主索引](https://docs.tickdb.ai/llms.txt)也列出其他語言的入口。

如需簡體中文文檔的完整正文，請使用[全文匯出](https://docs.tickdb.ai/llms-full.txt)。

詳細資訊請訪問 [TickDB AI 接入](https://tickdb.ai/ai-tools)。

---

## 典型使用場景

- **量化交易**  
  作為策略與算法系統的即時行情數據來源

- **行情看板**  
  即時價格顯示、資產與投資組合監控

- **交易應用**  
  建構類似 TradingView 的行情介面與圖表系統

- **數據分析與回測**  
  歷史行情分析、策略研究與回測

- **基本面研究**
  結合財務報表、估值、行業和股東持倉進行公司分析

- **市場監控**
  利用全量行情、新聞和財經日曆追蹤市場變化與重要事件

- **金融服務整合**  
  整合至既有交易平台或金融基礎設施

---

## 入門指南

- [快速開始](./quick-start) - 幾分鐘內開始使用
- [更新日誌](./release-notes) - 版本更新記錄

## REST API

### 通用行情接口

- [可用交易品種](./rest/api_symbols) - 查詢支持的交易品種
- [行情快照](./rest/api_ticker) - 即時行情快照
- [K 線查詢](./rest/api_kline) - 按週期和時間範圍查詢 K 線數據
- [實時 K 線](./rest/api_kline_latest) - 查詢各標的的最新 K 線
- [盤口深度](./rest/api_depth) - 即時買賣盤口數據
- [逐筆成交](./rest/api_trades) - 最近逐筆及中國期貨、美國期貨歷史逐筆

### 股票市場接口

#### 全量行情
[A 股](./rest/api_ticker_cn_stock)、[港股](./rest/api_ticker_hk_stock)和[美股](./rest/api_ticker_us_stock)全市場行情快照

#### 個股行情與指標
[股票資訊](./rest/api_stock_info)、當日分時、綜合指標和資金流向

#### 公司概況
[公司資料](./rest/fundamentals/api_profile)、高管董事和營收構成

#### 財務報表
[近期財務報表](./rest/fundamentals/api_financials_latest)、年度和 TTM 財務數據及[字段字典](./rest/fundamentals/financial_fields_dictionary)

#### 估值與行業
[最新估值](./rest/fundamentals/api_valuation_latest)、歷史估值、同行比較和行業數據

#### 分紅與公司行動
[分紅](./rest/fundamentals/api_dividends)、股息 TTM、股票回購和公司行動

#### 股東與機構持倉
[股東結構](./rest/fundamentals/api_shareholders_latest)、股東持倉和持股基金

#### 財經日曆
[財報日曆](./rest/fundamentals/api_calendar_report)、股息日曆、拆股日曆、新股日曆及其他日曆

#### 市場資訊
[市場狀態](./rest/fundamentals/api_market_status)、交易時段、交易日曆和個股新聞

### 其他介面

- [API Key 管理](./rest/api_key_status) - 查看帳戶下各 Key 的套餐和有效期
- [WebSocket 訂閱查詢](./rest/api_connection_subscriptions) - 依連線查看目前 Key 訂閱的標的、頻道和狀態

## WebSocket 文檔

### 最佳實踐
[WebSocket 連線、壓縮、心跳與斷線重連](./websocket/websocket_quickstart)

### Playground
直接在七個頻道頁面查看訂閱方式與消息格式，包括 [A 股](./websocket/ticker_cn_stock)、[港股](./websocket/ticker_hk_stock)、[美股](./websocket/ticker_us_stock)全量行情及 [ticker](./websocket/ticker)、[depth](./websocket/depth)、[trade](./websocket/trade)、[ping](./websocket/ping)。

## 參考

- [數據規範](./data-specification) - 交易品種命名與格式
- [錯誤碼說明](./errors) - 錯誤碼與處理方式

---

**文檔版本**: v1.0.3
