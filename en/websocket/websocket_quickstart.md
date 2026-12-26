---
title: Best Practices
description: Connect to TickDB, subscribe to market data, check the connection and restore subscriptions after a disconnect.
---

## Connect

Use your [API key](../quick-start) to open a WebSocket connection. Keep the key out of public client code and logs.

```text
wss://api.tickdb.ai/v1/realtime?api_key=<YOUR_API_KEY>
```

Save `data.connection_id` from the `connected` message to [look up active subscriptions](../rest/api_connection_subscriptions).

## Subscription channels

| Data | Channel | Key fields |
| --- | --- | --- |
| Latest quotes | [ticker](./ticker) | `last_price`, `timestamp` |
| Bid and ask prices and quantities | [depth](./depth) | `bids`, `asks` |
| Price and size of each trade | [trade](./trade) | `price`, `quantity` |

### Subscribe by symbol

Pass [product symbols](../data-specification) in `data.symbols`. This example subscribes to real-time quotes for two products.

```json
{"cmd":"subscribe","data":{"channel":"ticker","symbols":["BTCUSDT","ETHUSDT"]}}
```

`data.type` applies to every symbol in a request. Omit it for mixed product types. For ambiguous symbols, subscribe separately by product type.

### Full-market subscriptions

Enable `permessage-deflate` during the handshake. Use `universes` to select [A-shares](./ticker_cn_stock), [Hong Kong stocks](./ticker_hk_stock) or [US stocks](./ticker_us_stock) and set `channels` to `["ticker"]`.

```json
{"cmd":"subscribe","data":{"universes":["HK_Stock"],"channels":["ticker"]}}
```

The initial market snapshot arrives in batches, followed by updates. Each batch is an array of up to 500 `ticker` messages.

### US options subscriptions

Choose an unexpired contract from the [contract directory](../rest/api_options_contracts) or [chain snapshot](../rest/api_options_chain). Pass the full contract symbol in `data.symbols` and set `data.type` to `options`. This example subscribes to the best bid and ask.

```json
{"cmd":"subscribe","data":{"channel":"depth","symbols":["NVDA270104C00132000"],"type":"options"}}
```

Read `data.bids` and `data.asks` as `[price, contract count]` pairs. For the latest price or individual trades, change `channel` to `ticker` or `trade` and keep the same contract symbol and type.

## Confirm and cancel subscriptions

### Check the acknowledgement

For subscriptions by symbol, check the `cmd=subscribe` acknowledgement and then watch for market updates.

- `data.symbols` lists confirmed symbols. Check `data.failed_symbols` even when `code=0`.
- When a message has `cmd=ticker` and `data.symbol` is `BTCUSDT`, read `data.last_price` for the latest price. Updates may pause when the market is closed or prices are unchanged.

### Unsubscribe

Send `unsubscribe` with the original channel and the symbols to remove. This example removes `ETHUSDT` and keeps quotes for `BTCUSDT`.

```json
{"cmd":"unsubscribe","data":{"channel":"ticker","symbols":["ETHUSDT"]}}
```

Track the desired subscriptions by channel, product type and symbol. Remove canceled symbols from this list so reconnecting does not restore them.

## Heartbeats

The `ws` library replies to WebSocket Ping frames automatically. The example also sends a [heartbeat](./ping) with `{"cmd":"ping"}` every 60 seconds and reconnects if no `pong` arrives within 20 seconds.

## Reconnect and Restore Subscriptions

### Restore subscriptions after a disconnect

**When the connection closes**, clear its heartbeat and retry timers. Schedule a single reconnect from the `close` handler. On the new connection, send `subscribe` again for both previously confirmed symbols and symbols awaiting retry. Preserve the original `channel` and `type`. For a full market, resend the original `universes` and `channels` and expect a fresh initial snapshot.

The example reconnects at the intervals below and resets the count after a successful connection. For a `401` or `403` handshake response, check the API key and permissions before retrying.

| Consecutive reconnect attempt | Wait before each attempt |
| --- | --- |
| 1–3 | 1 second |
| 4–6 | 5 seconds |
| 7 onward | 30 seconds |

### Retry part of a batch

Suppose you subscribe to `ticker` for three symbols and receive this acknowledgement.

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

`BTCUSDT` is already subscribed. Both failures appear in `failed_symbols`, but only `ETHUSDT` appears in `retryable_symbols`. Keep the connection open. After two seconds, send only the request below. Check `BAD_CODE` before trying it again.

```json
{"cmd":"subscribe","data":{"channel":"ticker","symbols":["ETHUSDT"]}}
```

### Reconnect while a retry is pending

Cancel the retry timer on the old connection. On the new connection, subscribe to both the previously confirmed `BTCUSDT` and the pending `ETHUSDT`.

```json
{"cmd":"subscribe","data":{"channel":"ticker","symbols":["BTCUSDT","ETHUSDT"]}}
```

After reconnecting, retry only the symbols listed in `data.retryable_symbols` when provided. The example below also shows how to retry a previously confirmed subscription once if it fails to recover without retry guidance.

## Node.js Example

### Run and configure the example

Install `ws` with `npm install ws` and set `TICKDB_API_KEY` to your API key. Save the code below as `client.cjs` and run `node client.cjs`.

The default subscription is `ticker` for `BTCUSDT`. `Connected` confirms the connection. `Subscribed BTCUSDT` confirms the subscription. A line showing `BTCUSDT` and the latest trade price confirms delivery.

For individual symbols, set `TICKDB_SYMBOLS` and optionally `TICKDB_TYPE`. For a full-market subscription, set `TICKDB_UNIVERSE` instead.

| Variable | Example or allowed values |
| --- | --- |
| `TICKDB_SYMBOLS` | `BTCUSDT,ETHUSDT` for a comma-separated list |
| `TICKDB_TYPE` | Product type for all symbols, such as `crypto`. Omit it for mixed product types. |
| `TICKDB_UNIVERSE` | `CN_Stock`, `HK_Stock`, or `US_Stock` |

### Retry policy

The example waits for one subscription reply at a time. It also retries full-market subscriptions on the same connection after `5003`. Adjust the delays as needed.

- On the same connection, retry up to five times after 2, 5, 10, 20, and 30 seconds. A longer `retry_after` in seconds takes precedence. The client logs any remaining failures for review.
- The client reconnects if it receives no acknowledgement within 30 seconds of sending `subscribe`.

### Complete example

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

// Keep the active subscription list outside the connection.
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

    // One response can report both successes and failures.
    const ok = new Set(data.symbols ?? []);
    const failed = new Set(data.failed_symbols ?? []);
    const wholeBatch = !data.symbols && !data.failed_symbols && !data.retryable_symbols &&
      ((code === "5004" && data.retryable === true) || (code === "3001" && data.retryable !== false && after > 0));
    const eligible = ["3001", "5004"].includes(code) && data.retryable !== false ? data.retryable_symbols : [];
    const retryable = new Set(wholeBatch ? sent : eligible ?? []);
    // Allow one recheck for a previously confirmed symbol if no retry guidance is available.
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

  // Schedule reconnects only on close. An error can also trigger close.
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
