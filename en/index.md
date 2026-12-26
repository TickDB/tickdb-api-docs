---
title: TickDB Documentation
description: Unified real-time market data API for Forex, indices, US stocks, HK stocks, A-shares, options, futures, and crypto.
---

Welcome to the **TickDB Online Documentation**.

TickDB is a **developer-first unified real-time market data API** that provides access to real-time and historical market data across multiple financial markets through a single connection, allowing developers to focus on products and strategies without managing multiple data sources or protocols.

---

## What is TickDB?

TickDB is built for developers who **require reliable, low-latency, and production-grade** market data.

Through **one connection**, you can seamlessly access market data across Forex, precious metals, indices, US stocks, HK stocks, A-shares, options, futures, and cryptocurrencies.

TickDB supports multiple data types, including **tick-level trades, order book depth, candlestick data, and full-market data**, together with **financial and fundamental data, financial calendars, and market information**. It is accessible through **REST APIs and WebSocket streams** for quantitative trading, real-time market systems, fundamental research, trading platforms, and data analytics.

---

## Key Features

- **Unified Access**  
  One API covering multiple markets and asset classes

- **Real-time Data**  
  WebSocket-based streaming suitable for real-time market applications

- **Full-Market Data**
  Covers A-shares, Hong Kong stocks, and US stocks. A single REST request retrieves a complete snapshot of a selected market, while one WebSocket subscription continuously delivers real-time updates for every symbol in that market

- **Multi-Market Support**  
  Forex, precious metals, indices, US stocks, HK stocks, A-shares, options, futures, and crypto

- **Financials and Fundamentals**
  Company profiles, financial statements, valuation, industry, dividends, and shareholder holdings

- **Financial Calendar**
  Earnings, dividends, splits, IPOs, and other events in dedicated categories

- **Market Information**
  Market status, trading sessions, trading calendar, and stock news

- **Developer-Friendly**  
  REST APIs and WebSocket with clear interfaces, complete documentation, and practical examples

- **AI-Friendly**  
  Structured real-time market, financial and fundamental, financial calendar, and market information inputs for company analysis, market monitoring, event tracking, and research assistance, with Skill, MCP, and CLI integration options

---

## AI Integration

TickDB offers three tiers of AI-native access, from zero-config chat to terminal automation.

### Skill

**Chat-ready, Zero Config**

Install via [ClawHub](https://clawhub.com) and use TickDB market data with any LLM instantly.

```bash
npx clawhub@latest install tickdb-market-data
```

- Zero signup, auto trial
- 72 core symbols free
- Works with any LLM

### MCP

**Permanent Integration, One-time Setup**

Connect via Hosted MCP Server, compatible with Claude Code, Cursor, Kiro, Zed, and all MCP clients.

Configuration example (Claude, path: `~/.claude/settings.json`):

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

- Hosted at mcp.tickdb.ai, no self-deployment needed
- HTTPS + Header authentication
- Compatible with all MCP protocol clients
- Query market quotes, candlestick data, financial statements, and valuations

### CLI

**Terminal & AI Agent Ready**

Install globally to query market data from the terminal, also suitable for Agent bash-tool invocation.

```bash
npm install -g tickdb
tickdb config set-key YOUR_API_KEY
tickdb ticker BTCUSDT,XAUUSD,AAPL.US
```

- JSON / table dual output
- 16 native commands
- Bash-tool friendly, ideal for Agent workflows

### llms.txt

**Documentation Context for AI**

Give your AI assistant the [English documentation index](https://docs.tickdb.ai/_llms/en.txt) for links to individual pages. The [main index](https://docs.tickdb.ai/llms.txt) also lists the other documentation languages.

The [full-text export](https://docs.tickdb.ai/llms-full.txt) contains the Simplified Chinese documentation.

For more details, visit [TickDB AI Access](https://tickdb.ai/ai-tools).

---

## Typical Use Cases

- **Quantitative Trading**  
  Real-time market data source for algorithmic and strategy systems

- **Market Dashboards**  
  Live price displays, asset tracking, and portfolio monitoring

- **Trading Applications**  
  Building TradingView-like market interfaces and charting systems

- **Data Analytics & Backtesting**  
  Historical market analysis, research, and strategy backtesting

- **Fundamental Research**
  Analyze companies using financial statements, valuation, industry data, and shareholder holdings

- **Market Monitoring**
  Track market changes and important events using full-market data, news, and the financial calendar

- **Financial Services Integration**  
  Integration into existing trading platforms or financial infrastructure

---

## Getting Started

- [Quick Start](./quick-start) - Get up and running in minutes
- [Changelog](./release-notes) - Version update history

## REST API

### Market Data APIs

- [Symbol Query](./rest/api_symbols) - Find symbols by market and product type
- [Ticker Snapshot](./rest/api_ticker) - Get the latest quotes for one or more symbols
- [Candlestick Data](./rest/api_kline) - Query candlesticks for one symbol by interval and time range
- [Latest Candlesticks](./rest/api_kline_latest) - Get the latest candle for each symbol at a given interval
- [Order Book](./rest/api_depth) - View bid and ask prices and quantities at each level
- [Tick-by-Tick Trades](./rest/api_trades) - Get recent trades or look up historical trades in supported markets

### Options APIs

- [Option Contracts](./rest/api_options_contracts) - Find contracts by underlying, expiration, and strike
- [Option Snapshots](./rest/api_options_snapshot) - Get quotes, trades, Greeks and implied volatility by full contract code
- [Option Chain Snapshot](./rest/api_options_chain) - Get snapshots for all available option contracts on one underlying

### Stock Market APIs

#### Full-Market Data
Complete [A-share](./rest/api_ticker_cn_stock), [Hong Kong stock](./rest/api_ticker_hk_stock), and [US stock](./rest/api_ticker_us_stock) market snapshots

#### Stock Quotes and Metrics
[Stock information](./rest/api_stock_info), intraday data, comprehensive metrics, and capital flow

#### Company Overview
[Company profiles](./rest/fundamentals/api_profile), executives and directors, and revenue breakdowns

#### Financial Statements
[Recent financial statements](./rest/fundamentals/api_financials_latest), annual and TTM financial data, and the [field dictionary](./rest/fundamentals/financial_fields_dictionary)

#### Valuation and Industries
[Latest valuations](./rest/fundamentals/api_valuation_latest), historical valuation, peer comparison, and industry data

#### Dividends and Corporate Actions
[Dividends](./rest/fundamentals/api_dividends), dividend TTM, share buybacks, and corporate actions

#### Shareholders and Institutional Holdings
[Shareholder structure](./rest/fundamentals/api_shareholders_latest), shareholder holdings, and funds holding a stock

#### Financial Calendar
[Earnings Calendar](./rest/fundamentals/api_calendar_report), Dividend Calendar, Stock Split Calendar, IPO Calendar, and Other Calendar Events

#### Market Information
[Market status](./rest/fundamentals/api_market_status), trading sessions, trading calendar, and stock news

### Other APIs

- [API Key Management](./rest/api_key_status) - Check the plan, status and expiration date of each API key on your account
- [List Subscriptions](./rest/api_connection_subscriptions) - View symbols, channels, and subscription status by WebSocket connection for the current API key

## WebSocket Docs

### Best Practices

Follow the [WebSocket examples](./websocket/websocket_quickstart) to connect, subscribe, monitor heartbeats, and restore subscriptions after a disconnect.

### Playground

- Subscribe to [quotes](./websocket/ticker), [order book updates](./websocket/depth), and [trades](./websocket/trade) by symbol
- Check the connection with [Ping](./websocket/ping)
- Subscribe to full-market quotes for [A-shares](./websocket/ticker_cn_stock), [Hong Kong stocks](./websocket/ticker_hk_stock), and [US stocks](./websocket/ticker_us_stock)

## Reference

- [Data Specification](./data-specification) - Symbol naming and formats
- [Error Codes](./errors) - Error codes and handling

---

**Docs Version**: v1.0.4
