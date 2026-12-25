---
title: WebSocket 订阅查询
description: 查看当前 API Key 各个在线连接订阅的标的、市场、频道和订阅状态。
openapi: "openapi.yaml GET /v1/connections/subscriptions"
contextual:
  options:
    - copy
    - view
---

## 套餐权限

| 套餐 | 可用 |
|---|:---:|
| 免费版 | ✅ |
| 基础版 | ✅ |
| 专业版 | ✅ |
| 全量套餐（A 股、港股、美股） | ✅ |
| 企业版 | ✅ |

使用建立 WebSocket 连接时的 API Key。即使同一账户有多个 Key，也只返回本次请求使用的 Key 的在线连接。查询账户下各 Key 的有效期，请使用 [API Key 管理](./api_key_status)。

## 请求参数

无需查询参数。通过 `X-API-Key` 请求头传入有效且已开启 HTTP 访问权限的 Key。

## 请求示例

```bash
curl -H "X-API-Key: <YOUR_API_KEY>" \
  "https://api.tickdb.ai/v1/connections/subscriptions"
```

## 响应示例

下例中，连接 `conn-a` 订阅了 `700.HK` 的两个频道，连接 `conn-b` 订阅了美股全量行情。共 3 条订阅，其中 1 条仍在处理中。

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

## 返回字段说明

以下字段位于 `data` 中。要查看逐个订阅的标的，遍历 `connections[].subscriptions[]` 并读取 `symbol`。全量订阅只返回 `universe`，不展开成分股。

| 字段 | 说明 |
|---|---|
| api_key_id | 当前 API Key 的 ID。 |
| connection_count | 在线连接数，包含尚未订阅行情的连接。 |
| subscription_count | 订阅条目数，包含订阅中的条目。顶层为所有连接的合计，连接内为该连接的数量。 |
| connections | 在线连接列表。没有在线连接时返回 `[]`，两个计数均为 0。 |
| └─ connection_id | WebSocket 建连成功消息中的连接 ID。 |
| └─ subscriptions | 该连接的订阅列表。全部退订后连接仍保留，列表为 `[]`。 |
| &nbsp;&nbsp;└─ symbol | 单个标的的公开代码，如 `700.HK`。 |
| &nbsp;&nbsp;└─ type | 单个标的的产品类型，如 `stock`。 |
| &nbsp;&nbsp;└─ universe | 全量订阅的市场集合，如 `CN_Stock`、`HK_Stock`、`US_Stock`。此时省略 `symbol` 和 `type`。 |
| &nbsp;&nbsp;└─ channel | 订阅频道，如 `ticker`、`depth`、`trade`。 |
| &nbsp;&nbsp;└─ status | `subscribing` 表示正在处理，`subscribed` 表示已完成订阅登记。 |

## 计数与状态

- 每个连接按标的或市场集合、频道分别计数。同一标的订阅两个频道算两条，两个连接订阅同一标的的同一频道也算两条。
- 尚在排队的请求可能暂未显示。订阅失败或退订完成后，对应条目移除。连接关闭后，该连接及其订阅一并移除。
- `subscribed` 表示订阅已登记。休市或行情未变化时可能没有推送，命令结果以 WebSocket 响应为准。

## 错误处理

无法获取完整列表时返回 HTTP 503（`SUBSCRIPTIONS_UNAVAILABLE`）。请稍后重试，不要按零订阅处理。鉴权失败（401）、未开启 HTTP 权限（403）或请求过于频繁（429）请参阅[错误码](../errors)。
