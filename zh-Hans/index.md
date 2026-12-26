---
title: TickDB 文档
description: 统一实时行情数据 API，支持外汇、指数、美股、港股、A 股、期权、期货和加密货币。
---

欢迎使用 **TickDB 在线文档**。

TickDB 是一个**面向开发者的统一实时行情数据 API**，通过单一连接即可访问多个金融市场的实时与历史行情数据，帮助你专注于业务和策略本身。

---

## 什么是 TickDB？

TickDB 专为需要**可靠、低延迟、可长期依赖**行情数据的开发者而构建。

通过 **一次接入（one connection）**，即可无缝访问外汇、贵金属、指数、美股、港股、A 股、期权、期货和加密货币等多个市场的行情数据。

TickDB 支持多种数据形式，包括 **tick 级成交数据、盘口深度（Order Book）、K 线（Candlestick）和全量市场行情**，并提供 **财务与基本面数据、财经日历和市场资讯**。可通过 **REST API 与 WebSocket** 接入，适用于量化交易、实时行情系统、基本面研究、交易平台与数据分析等场景。

---

## 核心特性

- **统一接入**  
  一套 API 覆盖多个市场和资产类别

- **实时数据**  
  基于 WebSocket 的流式推送，适用于实时行情场景

- **全量行情**
  覆盖A股、港股和美股；单次 REST 请求即可获取指定市场的完整行情快照，一次 WebSocket 订阅即可持续接收该市场全部标的的实时行情更新

- **多市场支持**  
  外汇、贵金属、指数、美股、港股、A 股、期权、期货、加密货币

- **财务与基本面**
  提供公司资料、财务报表、估值、行业、分红和股东持仓等数据

- **财经日历**
  按财报、股息、拆股、新股和其他事件分类查询

- **市场资讯**
  提供市场状态、交易时段、交易日历和个股新闻

- **开发者友好**  
  REST API + WebSocket，接口清晰、文档完整、示例齐全

- **AI 友好**  
  提供实时行情、财务与基本面、财经日历和市场资讯等结构化数据输入，便于 AI 开展公司分析、市场监控、事件跟踪与研究辅助；支持 Skill、MCP、CLI 多种接入方式

---

## AI 集成

TickDB 提供三档 AI 原生接入方式，从零配置对话到终端自动化全覆盖。

### Skill

**对话即用，零配置**

通过 [ClawHub](https://clawhub.com) 一键安装，任意 LLM 即可调用 TickDB 行情数据。

```bash
npx clawhub@latest install tickdb-market-data
```

- 零注册自动试用
- 72 核心品种免费
- 任意 LLM 通用

### MCP

**永久集成，一次配置**

通过 Hosted MCP Server 接入，兼容 Claude Code、Cursor、Kiro、Zed 等所有 MCP 客户端。

配置示例（以 Claude 为例，路径：`~/.claude/settings.json`）：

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

- Hosted mcp.tickdb.ai，无需自部署
- HTTPS + Header 鉴权
- 兼容所有 MCP 协议客户端
- 可查询行情快照、K 线、财务报表和估值数据

### CLI

**终端 & AI Agent 就绪**

全局安装后即可在终端直接查询行情，也适合 Agent 通过 bash-tool 调用。

```bash
npm install -g tickdb
tickdb config set-key YOUR_API_KEY
tickdb ticker BTCUSDT,XAUUSD,AAPL.US
```

- JSON / 表格双输出
- 16 个原生命令
- Bash-tool 友好，适合 Agent 调用

### llms.txt

**为 AI 提供文档上下文**

可向 AI 助手提供[文档索引](https://docs.tickdb.ai/llms.txt)，其中列出简体中文页面及其他语言的索引。

如需简体中文文档的完整正文，请使用[全文导出](https://docs.tickdb.ai/llms-full.txt)。

详细信息请访问 [TickDB AI 接入](https://tickdb.ai/ai-tools)。

---

## 典型使用场景

- **量化交易**  
  作为策略与算法系统的实时行情数据源

- **行情看板**  
  实时价格展示、资产与投资组合监控

- **交易应用**  
  构建类似 TradingView 的行情界面与图表系统

- **数据分析与回测**  
  历史行情分析、策略研究与回测

- **基本面研究**
  结合财务报表、估值、行业和股东持仓进行公司分析

- **市场监控**
  利用全量行情、新闻和财经日历跟踪市场变化与重要事件

- **金融服务集成**  
  集成到现有交易平台或金融基础设施中

---

## 入门指南

- [快速开始](./quick-start) - 几分钟内开始使用
- [更新日志](./release-notes) - 版本更新记录

## REST API

### 通用行情接口

- [产品查询](./rest/api_symbols) - 按市场和产品类型查找产品代码
- [行情快照](./rest/api_ticker) - 查询一个或多个产品的最新行情
- [K 线查询](./rest/api_kline) - 按周期和时间范围查询单个产品的 K 线
- [实时 K 线](./rest/api_kline_latest) - 获取一个或多个产品在指定周期的最新一根 K 线
- [盘口深度](./rest/api_depth) - 查看各档买卖报价和挂单数量
- [逐笔成交](./rest/api_trades) - 查询最近成交，部分市场支持查询历史成交

### 期权接口

- [期权合约目录](./rest/api_options_contracts) - 按标的、到期日和行权价查找合约代码
- [期权快照](./rest/api_options_snapshot) - 按完整合约代码查询报价、成交、Greeks 和隐含波动率
- [整链快照](./rest/api_options_chain) - 查询同一标的下所有可用合约的行情快照

### 股票市场接口

#### 全量行情
[A 股](./rest/api_ticker_cn_stock)、[港股](./rest/api_ticker_hk_stock)和[美股](./rest/api_ticker_us_stock)全市场行情快照

#### 个股行情与指标
[股票信息](./rest/api_stock_info)、当日分时、综合指标和资金流向

#### 公司概况
[公司资料](./rest/fundamentals/api_profile)、高管董事和营收构成

#### 财务报表
[近期财务报表](./rest/fundamentals/api_financials_latest)、年度和 TTM 财务数据及[字段字典](./rest/fundamentals/financial_fields_dictionary)

#### 估值与行业
[最新估值](./rest/fundamentals/api_valuation_latest)、历史估值、同行对比和行业数据

#### 分红与公司行动
[分红](./rest/fundamentals/api_dividends)、股息 TTM、股票回购和公司行动

#### 股东与机构持仓
[股东结构](./rest/fundamentals/api_shareholders_latest)、股东持仓和持股基金

#### 财经日历
[财报日历](./rest/fundamentals/api_calendar_report)、股息日历、拆股日历、新股日历和其他日历

#### 市场资讯
[市场状态](./rest/fundamentals/api_market_status)、交易时段、交易日历和个股新闻

### 其他接口

- [密钥管理](./rest/api_key_status) - 查看账户下各密钥的套餐、状态和有效期
- [订阅查询](./rest/api_connection_subscriptions) - 按 WebSocket 连接查看当前 API Key 订阅的标的、频道和状态

## WebSocket 文档

### 最佳实践

通过[连接与订阅示例](./websocket/websocket_quickstart)了解如何订阅行情、检测心跳，以及在断线后自动重连和恢复订阅。

### Playground

- 按产品订阅[实时行情](./websocket/ticker)、[盘口深度](./websocket/depth)和[逐笔成交](./websocket/trade)
- 通过[心跳检测](./websocket/ping)检查连接状态
- 按市场订阅 [A 股](./websocket/ticker_cn_stock)、[港股](./websocket/ticker_hk_stock)和[美股](./websocket/ticker_us_stock)全量行情

## 参考

- [数据规范](./data-specification) - 交易品种命名与格式
- [错误码说明](./errors) - 错误码与处理方式

---

**文档版本**: v1.0.4
