---
title: 最佳实践
description: 建立 WebSocket 连接，订阅行情并确认推送，了解如何在断线后恢复订阅。
---

## 建立连接

使用 [API Key](../quick-start) 建立 WebSocket 连接。请勿将密钥写入公开的前端代码或日志。

```text
wss://api.tickdb.ai/v1/realtime?api_key=<YOUR_API_KEY>
```

收到 `connected` 消息后，保存 `data.connection_id`，用于[查询在线订阅](../rest/api_connection_subscriptions)。

## 订阅频道

| 需要的数据 | 频道 | 主要字段 |
| --- | --- | --- |
| 最新行情 | [ticker](./ticker) | `last_price`、`timestamp` |
| 买卖盘报价和数量 | [depth](./depth) | `bids`、`asks` |
| 每笔成交的价格和数量 | [trade](./trade) | `price`、`quantity` |

### 按产品代码订阅

将[产品代码](../data-specification)填入 `data.symbols`。下例订阅两个产品的实时行情。

```json
{"cmd":"subscribe","data":{"channel":"ticker","symbols":["BTCUSDT","ETHUSDT"]}}
```

`data.type` 对本次请求中的所有代码生效。订阅不同类型的产品时可省略 `type`。若代码有歧义，请按产品类型分别订阅。

### 全量行情订阅

订阅全量行情前，请在握手时启用 `permessage-deflate` 压缩。用 `universes` 指定 [A 股](./ticker_cn_stock)、[港股](./ticker_hk_stock)或[美股](./ticker_us_stock)市场，`channels` 传入 `["ticker"]`。

```json
{"cmd":"subscribe","data":{"universes":["HK_Stock"],"channels":["ticker"]}}
```

订阅成功后，先分批接收全市场快照，再接收行情更新。每批为一个数组，最多包含 500 条 `ticker` 消息。

### 美股期权订阅

从[合约目录](../rest/api_options_contracts)或[整链快照](../rest/api_options_chain)选择未到期合约。将完整合约代码填入 `data.symbols`，并将 `data.type` 设为 `options`。下例订阅买一和卖一报价。

```json
{"cmd":"subscribe","data":{"channel":"depth","symbols":["NVDA270104C00132000"],"type":"options"}}
```

从 `data.bids` 和 `data.asks` 读取报价，每档为 `[价格, 合约张数]`。订阅最新价或逐笔成交时，将 `channel` 分别改为 `ticker` 或 `trade`，合约代码和类型保持不变。

## 确认和取消订阅

### 核对订阅回执

按产品代码订阅时，先检查 `cmd=subscribe` 的回执，再核对实际推送。

- `data.symbols` 列出已订阅的代码。即使 `code=0`，也要检查 `data.failed_symbols` 是否有失败项。
- 收到 `cmd=ticker` 且 `data.symbol` 为 `BTCUSDT` 的消息后，可从 `data.last_price` 读取最新价。休市或行情未变化时，可能暂时没有推送。

### 取消订阅

使用原频道和要移除的代码发送 `unsubscribe`。下例只取消 `ETHUSDT`，保留 `BTCUSDT` 的实时行情。

```json
{"cmd":"unsubscribe","data":{"channel":"ticker","symbols":["ETHUSDT"]}}
```

在客户端按频道、产品类型和代码记录当前需要的订阅。取消订阅后，及时更新清单，避免重连时再次订阅已移除的代码。

## 心跳检测

`ws` 会自动响应 WebSocket 协议级 Ping。若需主动检查连接，可发送[心跳消息](./ping)。下方示例每 60 秒发送一次 `{"cmd":"ping"}`，20 秒内没有收到 `pong` 就关闭连接并重连。

## 断线重连与重新订阅

### 连接断开后恢复订阅

**连接断开时**，清除旧连接的心跳和重试定时器，只在 `close` 事件中安排一次重连。新连接打开后，按原来的 `channel` 和 `type` 重新发送 `subscribe`，包括断线前已成功和仍在等待重试的代码。全量行情重发原来的 `universes` 和 `channels`，并接收新的初始快照。

示例按以下间隔重连，连接成功后重新计数。若握手返回 `401` 或 `403`，请先检查 API Key 和访问权限。

| 连续重连次数 | 每次等待 |
| --- | --- |
| 第 1～3 次 | 1 秒 |
| 第 4～6 次 | 5 秒 |
| 第 7 次起 | 30 秒 |

### 批量订阅部分失败

假设在同一条连接上订阅三个代码的 `ticker`，收到以下回执。

```json
{
  "cmd": "subscribe",
  "code": 5004,
  "message": "Subscription temporarily unavailable, please retry",
  "data": {
    "channel": "ticker",
    "symbols": ["BTCUSDT"],
    "failed_symbols": ["ETHUSDT", "BAD_CODE"],
    "retryable_symbols": ["ETHUSDT"],
    "retryable": true
  }
}
```

`BTCUSDT` 已订阅成功。`failed_symbols` 列出全部失败项，其中只有 `ETHUSDT` 出现在 `retryable_symbols` 中。保留当前连接，等待 2 秒后只发送下面这条消息。`BAD_CODE` 需核对后再订阅。

```json
{"cmd":"subscribe","data":{"channel":"ticker","symbols":["ETHUSDT"]}}
```

### 等待补订时断线

取消旧连接的补订定时器。新连接建立后，把之前成功的 `BTCUSDT` 和仍待重试的 `ETHUSDT` 一起订阅。

```json
{"cmd":"subscribe","data":{"channel":"ticker","symbols":["BTCUSDT","ETHUSDT"]}}
```

重连后，优先按 `data.retryable_symbols` 补订。对于断线前已订阅成功、重连后仍未恢复的代码，下方示例还演示了如何延迟重试一次。

## Node.js 示例

### 运行与配置

安装 `ws`（`npm install ws`），将环境变量 `TICKDB_API_KEY` 设为你的 API Key。把下方代码保存为 `client.cjs`，运行 `node client.cjs`。

默认订阅 `BTCUSDT` 的 `ticker`。`Connected` 表示连接已建立，`Subscribed BTCUSDT` 表示订阅成功。看到 `BTCUSDT` 和最新成交价时，表示已收到行情。

按产品代码订阅时，设置 `TICKDB_SYMBOLS`，需要指定产品类型时再设置 `TICKDB_TYPE`。订阅全量行情时，只需设置 `TICKDB_UNIVERSE`。

| 环境变量 | 示例或取值 |
| --- | --- |
| `TICKDB_SYMBOLS` | `BTCUSDT,ETHUSDT`，多个代码用逗号分隔 |
| `TICKDB_TYPE` | 所有代码的产品类型，例如 `crypto`。混合订阅不同类型时请省略。 |
| `TICKDB_UNIVERSE` | `CN_Stock`、`HK_Stock` 或 `US_Stock` |

### 重试策略

示例一次只等待一批订阅的回执。全量行情订阅返回 `5003` 时，示例也会在当前连接上重试。以下等待时间可按需调整。

- 同一连接上最多补订 5 次，依次等待 2、5、10、20、30 秒。如果 `retry_after` 指定了更长的等待时间（秒），以它为准。仍未成功的代码会记录到日志，便于排查。
- 发送 `subscribe` 后 30 秒内未收到订阅回执，示例会重新连接。

### 完整代码

```javascript
const WebSocket = require("ws");

const { TICKDB_API_KEY: key, TICKDB_UNIVERSE: universe,
        TICKDB_SYMBOLS: list, TICKDB_TYPE: type } = process.env;
if (!key) throw new Error("Set TICKDB_API_KEY first");
if (universe && (list || type)) throw new Error("Choose symbols or a full market");
if (type && !list) throw new Error("Set TICKDB_SYMBOLS when using TICKDB_TYPE");
if (universe && !["CN_Stock", "HK_Stock", "US_Stock"].includes(universe)) {
  throw new Error("Invalid TICKDB_UNIVERSE");
}

// 在连接之外保存仍需自动订阅的代码。
function normalize(value) {
  const s = value.trim().toUpperCase();
  return /^(\d{1,5}|\d+\.HK)$/.test(s) ? s.replace(/^0+(?=\d)/, "") : s;
}
const targets = new Set(universe ? [universe] :
  (list || "BTCUSDT").split(",").map(normalize).filter(Boolean));
const confirmed = new Set();
if (!targets.size) throw new Error("Empty symbol list");
const retrySeconds = [2, 5, 10, 20, 30];
let attempts = 0;
let stopped = false;
let resumeAt = 0;

const RECONNECT_STAGES = new Map([[1_000, 3], [5_000, 3], [30_000, Infinity]]);
function reconnectDelay(attempt) {
  for (const [delayMs, count] of RECONNECT_STAGES) {
    if (attempt <= count) return delayMs;
    attempt -= count;
  }
}

function connect() {
  const url = new URL("wss://api.tickdb.ai/v1/realtime");
  url.searchParams.set("api_key", key);
  const ws = new WebSocket(url, { perMessageDeflate: true, handshakeTimeout: 15_000 });
  let heartbeat, pongTimeout, ackTimeout, retryTimer;
  let pending = null;
  let retries = 0;

  function stop(reason) {
    stopped = true;
    console.error(reason);
    ws.close();
  }

  function subscribe(symbols) {
    if (ws.readyState !== WebSocket.OPEN || pending) return;
    const data = universe
      ? { universes: [universe], channels: ["ticker"] }
      : { channel: "ticker", symbols, type: type || undefined };
    pending = symbols;
    ws.send(JSON.stringify({ cmd: "subscribe", data }));
    ackTimeout = setTimeout(() => {
      console.error("Subscription acknowledgement timed out");
      ws.terminate();
    }, 30_000);
  }

  function onReply(item) {
    const data = item.data ?? {};
    const code = String(item.code);
    const after = Number(data.retry_after) || 0;
    if (!pending || (data.channel && data.channel !== "ticker")) return;
    clearTimeout(ackTimeout);
    const sent = pending;
    pending = null;

    if (universe) {
      if (code === "0" && data.universes?.includes(universe) && data.channels?.includes("ticker")) {
        console.log("Subscribed", universe);
      } else if (code === "5003" && data.retryable !== false) {
        scheduleRetry(sent, after);
      } else stop("Check full-market subscription: " + code);
      return;
    }

    // 同一批回执可能同时含有成功项和失败项。
    const ok = new Set(data.symbols ?? []);
    const failed = new Set(data.failed_symbols ?? []);
    const wholeBatch = !data.symbols && !data.failed_symbols && !data.retryable_symbols &&
      ((code === "5004" && data.retryable === true) || (code === "3001" && data.retryable !== false && after > 0));
    const eligible = ["3001", "5004"].includes(code) && data.retryable !== false ? data.retryable_symbols : [];
    const retryable = new Set(wholeBatch ? sent : eligible ?? []);
    // 仅对之前成功、重连后失败且没有重试提示的代码再确认一次。
    const recheck = retries === 0 && (code === "0" || code === "2002") &&
      data.retryable == null && data.retryable_symbols == null && !after;
    const retry = [];
    for (const symbol of sent) {
      if (ok.has(symbol)) {
        confirmed.add(symbol);
        console.log("Subscribed", symbol);
      } else if (retryable.has(symbol)) {
        retry.push(symbol);
      } else if (recheck && failed.has(symbol) && confirmed.has(symbol)) {
        confirmed.delete(symbol);
        retry.push(symbol);
      } else {
        confirmed.delete(symbol);
        targets.delete(symbol);
        console.error(failed.has(symbol) ? "Failed" : "Unconfirmed", symbol, code, item.message);
      }
    }
    if (!targets.size) return stop("Check subscription settings");
    if (retry.length) scheduleRetry(retry, after, recheck ? 30 : 0);
  }

  function scheduleRetry(retry, after, minimum = 0) {
    if (after > 0) resumeAt = Date.now() + after * 1000;
    if (retries === retrySeconds.length) {
      console.error("Retry limit reached, check subscriptions", retry);
      return;
    }
    const wait = Math.max(retrySeconds[retries++], after, minimum) * 1000;
    console.warn("Retry in ms", wait, retry);
    retryTimer = setTimeout(() => subscribe(retry), wait);
  }

  ws.on("unexpected-response", (_request, response) => {
    if ([401, 403].includes(response.statusCode)) stopped = true;
    const after = Number(response.headers?.["retry-after"]);
    if (after > 0) resumeAt = Date.now() + after * 1000;
    console.error("Handshake failed", response.statusCode);
    response.resume();
    ws.terminate();
  });

  ws.on("open", () => {
    attempts = 0;
    if (universe && !ws.extensions.includes("permessage-deflate")) {
      return stop("Full-market subscriptions require permessage-deflate");
    }
    subscribe([...targets]);
    heartbeat = setInterval(() => {
      if (ws.readyState !== WebSocket.OPEN || pongTimeout) return;
      ws.send(JSON.stringify({ cmd: "ping" }));
      pongTimeout = setTimeout(() => ws.terminate(), 20_000);
    }, 60_000);
  });

  ws.on("message", raw => {
    let message;
    try { message = JSON.parse(raw.toString()); }
    catch { return; }
    for (const item of Array.isArray(message) ? message : [message]) {
      if (ws.readyState !== WebSocket.OPEN) return;
      if (item.cmd === "connected") {
        console.log("Connected", item.data?.connection_id);
      } else if (item.cmd === "pong") {
        clearTimeout(pongTimeout);
        pongTimeout = undefined;
      } else if (item.cmd === "subscribe") {
        onReply(item);
      } else if (item.cmd === "ticker") {
        console.log(item.data.symbol, item.data.last_price);
      } else if (item.cmd === "error") {
        return stop("WebSocket error: " + item.code);
      }
    }
  });

  // 只在 close 中安排重连，避免 error 和 close 各建一条连接。
  ws.on("error", error => console.error("Socket error", error.code));
  ws.on("close", code => {
    clearInterval(heartbeat);
    clearTimeout(pongTimeout);
    clearTimeout(ackTimeout);
    clearTimeout(retryTimer);
    if (stopped) return;
    if ([1008, 1009].includes(code)) return console.error("Check policy or message size", code);
    setTimeout(connect, Math.max(reconnectDelay(++attempts), resumeAt - Date.now()));
  });
}

connect();
```
