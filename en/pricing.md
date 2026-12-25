---
title: Pricing
description: TickDB offers flexible plans for individual developers to enterprise teams.
---

TickDB offers flexible pricing with monthly, quarterly (-10%), semi-annual (-15%), and annual (-20%) billing options.

All plans include Skill, MCP, and CLI access at no additional cost.

<a href="https://tickdb.ai/pricing" target="_blank">
  View full pricing on our website →
</a>

---

## General Plans

| | Free | Starter | Professional | Enterprise |
|---|---|---|---|---|
| **Price** | Free 7-day trial | $99/mo | $299/mo | $899/mo |
| **Symbols** | Selected | All | All | All |
| **Full-Market HTTP Snapshots** | - | - | - | A-shares, HK stocks, and US stocks |
| **Real-Time Subscriptions** | 5 | 100 | 500 | 5,000 |
| **Real-time Quotes** | ✅ | ✅ | ✅ | ✅ |
| **Real-time K-line** | ✅ | ✅ | ✅ | ✅ |
| **Real-time Order Book** | - | ✅ | ✅ | ✅ |
| **Real-time Trades** | - | ✅ | ✅ | ✅ |
| **Historical Data** | - | 1 year | 3 years | 10 years |
| **WebSocket Connections** | 1 | 1 | 3 | 10 |
| **API Rate Limit** | 30/min | 120/min | 600/min | 1,800/min |
| **Financial Data** | - | Basic | Professional | Professional |
| **News Data** | - | - | ✅ | ✅ |
| **Support** | Email | Email | Telegram | Telegram |

Each channel for an individual symbol counts separately. For example, subscribing to `ticker`, `depth`, and `trade` for `NVDA.US` uses three subscriptions. [Check current subscriptions](./rest/api_connection_subscriptions) for your API key.

## Full-Market Plans

| | All HK-Shares | All A-Shares | All US-Shares |
|---|---|---|---|
| **Price** | $499/mo | $599/mo | $699/mo |
| **Symbols** | All | All | All |
| **Full-Market HTTP Snapshots and WebSocket Feeds** | All Hong Kong stocks | All A-shares | All US stocks |
| **Additional Real-Time Subscriptions** | 1,000 | 1,500 | 3,000 |
| **Real-time Quotes** | ✅ | ✅ | ✅ |
| **Real-time K-line** | ✅ | ✅ | ✅ |
| **Real-time Order Book** | ✅ | ✅ | ✅ |
| **Real-time Trades** | ✅ | ✅ | ✅ |
| **Historical Data** | 5 years | 5 years | 5 years |
| **WebSocket Connections** | 5 | 5 | 5 |
| **API Rate Limit** | 1,200/min | 1,200/min | 1,500/min |
| **Financial Data** | Professional | Professional | Professional |
| **News Data** | ✅ | ✅ | ✅ |
| **Support** | Telegram | Telegram | Telegram |

---

## Choosing a Plan

- **Free** — Quick evaluation, no credit card required
- **Starter** — Individual developers and small projects
- **Professional** — Quant teams that need professional financial data, news, and higher request limits
- **All HK-Shares / All A-Shares / All US-Shares** — For continuous coverage of every stock in one market. One HTTP request retrieves the complete market snapshot. One full-market WebSocket subscription streams updates for that market.
- **Enterprise** — For teams that need snapshots across markets and up to 5,000 individual real-time subscriptions. Each HTTP request returns a full snapshot of one market (A-shares, Hong Kong stocks, or US stocks). For a full-market WebSocket feed, choose the corresponding full-market plan.

---

## Get Started

1. Sign up at [tickdb.ai](https://tickdb.ai)
2. Choose a plan (start with Free)
3. Generate your API Key in the dashboard
4. Follow the [Quick Start](/en/quick-start) guide to integrate

For custom plans or questions, contact [support@tickdb.ai](mailto:support@tickdb.ai) or reach us on [Telegram](https://t.me/TickDB_Support).
