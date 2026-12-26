---
title: 最佳實踐
description: 瞭解如何建立連線、訂閱行情、檢查心跳，以及在斷線後恢復訂閱。
---

## 建立連線

使用 [API Key](../quick-start) 建立 WebSocket 連線。請勿將密鑰寫入公開的前端程式碼或日誌。

```text
wss://api.tickdb.ai/v1/realtime?api_key=<YOUR_API_KEY>
```

收到 `connected` 訊息後，保留 `data.connection_id`，用於[查詢線上訂閱](../rest/api_connection_subscriptions)。

## 訂閱頻道

| 需要的資料 | 頻道 | 主要欄位 |
| --- | --- | --- |
| 最新行情 | [ticker](./ticker) | `last_price`、`timestamp` |
| 買賣盤報價和數量 | [depth](./depth) | `bids`、`asks` |
| 每筆成交的價格和數量 | [trade](./trade) | `price`、`quantity` |

### 按產品代碼訂閱

將[產品代碼](../data-specification)填入 `data.symbols`。下例訂閱兩個產品的即時行情。

```json
{"cmd":"subscribe","data":{"channel":"ticker","symbols":["BTCUSDT","ETHUSDT"]}}
```

`data.type` 適用於本次請求中的所有代碼。訂閱不同類型的產品時可省略 `type`。若代碼有歧義，請按產品類型分別訂閱。

### 全量行情訂閱

訂閱整個市場時，請在建立連線時啟用 `permessage-deflate` 壓縮。使用 `universes` 指定 [A 股](./ticker_cn_stock)、[港股](./ticker_hk_stock)或[美股](./ticker_us_stock)市場，`channels` 傳入 `["ticker"]`。

```json
{"cmd":"subscribe","data":{"universes":["HK_Stock"],"channels":["ticker"]}}
```

訂閱成功後，先分批接收全市場快照，再接收行情更新。每批為一個陣列，最多包含 500 則 `ticker` 訊息。

### 美股期權訂閱

從[合約目錄](../rest/api_options_contracts)或[整鏈快照](../rest/api_options_chain)選擇未到期合約。將完整合約代碼填入 `data.symbols`，並將 `data.type` 設為 `options`。下例訂閱買一和賣一報價。

```json
{"cmd":"subscribe","data":{"channel":"depth","symbols":["NVDA270104C00132000"],"type":"options"}}
```

從 `data.bids` 和 `data.asks` 讀取報價，每檔為 `[價格, 合約張數]`。訂閱最新價或逐筆成交時，將 `channel` 分別改為 `ticker` 或 `trade`，合約代碼和類型保持不變。

## 確認和取消訂閱

### 核對訂閱回執

按產品代碼訂閱時，先檢查 `cmd=subscribe` 的回執，再核對實際推送。

- `data.symbols` 列出已訂閱的代碼。即使 `code=0`，也要檢查 `data.failed_symbols` 是否有失敗項。
- 收到 `cmd=ticker` 且 `data.symbol` 為 `BTCUSDT` 的訊息後，可從 `data.last_price` 讀取最新價。休市或行情未變化時，可能暫時沒有推送。

### 取消訂閱

使用原頻道和要移除的代碼傳送 `unsubscribe`。下例只取消 `ETHUSDT`，保留 `BTCUSDT` 的即時行情。

```json
{"cmd":"unsubscribe","data":{"channel":"ticker","symbols":["ETHUSDT"]}}
```

在用戶端依頻道、產品類型和代碼記錄目前需要的訂閱。取消訂閱後，及時更新清單，避免重新連線時再次訂閱已移除的代碼。

## 心跳檢測

`ws` 會自動回應 WebSocket 協定層的 Ping。若需主動檢查連線，可傳送[心跳訊息](./ping)。下方範例每 60 秒傳送一次 `{"cmd":"ping"}`，若 20 秒內未收到 `pong`，就關閉連線並重新連線。

## 斷線重連與重新訂閱

### 連線中斷後恢復訂閱

**連線中斷時**，清除舊連線的心跳和重試計時器，只在 `close` 事件中安排一次重連。新連線建立後，依原來的 `channel` 和 `type` 重新傳送 `subscribe`，包括斷線前已成功和仍在等待重試的代碼。全量行情則重送原來的 `universes` 和 `channels`，並接收新的初始快照。

範例按以下間隔重新連線，連線成功後重新計數。若握手回傳 `401` 或 `403`，請先檢查 API Key 和存取權限。

| 連續重連次數 | 每次等待 |
| --- | --- |
| 第 1～3 次 | 1 秒 |
| 第 4～6 次 | 5 秒 |
| 第 7 次起 | 30 秒 |

### 批次訂閱部分失敗

假設在同一條連線上訂閱三個代碼的 `ticker`，收到以下回執。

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

`BTCUSDT` 已訂閱成功。`failed_symbols` 列出所有失敗項目，其中只有 `ETHUSDT` 出現在 `retryable_symbols` 中。保留目前連線，等待 2 秒後只傳送下方訊息。`BAD_CODE` 需核對後再訂閱。

```json
{"cmd":"subscribe","data":{"channel":"ticker","symbols":["ETHUSDT"]}}
```

### 等待重試時斷線

取消舊連線的重試計時器。新連線建立後，一併訂閱之前成功的 `BTCUSDT` 和仍待重試的 `ETHUSDT`。

```json
{"cmd":"subscribe","data":{"channel":"ticker","symbols":["BTCUSDT","ETHUSDT"]}}
```

重連後，優先依 `data.retryable_symbols` 補訂。對於斷線前已訂閱成功、重連後仍未恢復的代碼，下方範例也示範了如何延遲重試一次。

## Node.js 範例

### 執行與設定

安裝 `ws`（`npm install ws`），將環境變數 `TICKDB_API_KEY` 設為你的 API Key。將下方程式碼儲存為 `client.cjs`，執行 `node client.cjs`。

預設訂閱 `BTCUSDT` 的 `ticker`。`Connected` 表示連線已建立，`Subscribed BTCUSDT` 表示訂閱成功。看到 `BTCUSDT` 和最新成交價時，表示已收到行情。

按產品代碼訂閱時，設定 `TICKDB_SYMBOLS`，需要指定產品類型時再設定 `TICKDB_TYPE`。訂閱全量行情時，只需設定 `TICKDB_UNIVERSE`。

| 環境變數 | 範例或取值 |
| --- | --- |
| `TICKDB_SYMBOLS` | `BTCUSDT,ETHUSDT`，多個代碼以逗號分隔 |
| `TICKDB_TYPE` | 所有代碼的產品類型，例如 `crypto`。混合訂閱不同類型時請省略。 |
| `TICKDB_UNIVERSE` | `CN_Stock`、`HK_Stock` 或 `US_Stock` |

### 重試策略

範例一次只等待一批訂閱的回執。全量行情訂閱回傳 `5003` 時，範例也會在目前連線上重試。以下等待時間可依需要調整。

- 同一連線上最多重試 5 次，依序等待 2、5、10、20、30 秒。若 `retry_after` 指定更長的等待時間（秒），則以此為準。仍未成功的代碼會記錄到日誌，方便查找原因。
- 傳送 `subscribe` 後 30 秒內未收到訂閱回執，範例會重新連線。

### 完整程式碼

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

// 在連線之外保存仍需自動訂閱的代碼。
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

    // 同一批回執可能同時包含成功及失敗的項目。
    const ok = new Set(data.symbols ?? []);
    const failed = new Set(data.failed_symbols ?? []);
    const wholeBatch = !data.symbols && !data.failed_symbols && !data.retryable_symbols &&
      ((code === "5004" && data.retryable === true) || (code === "3001" && data.retryable !== false && after > 0));
    const eligible = ["3001", "5004"].includes(code) && data.retryable !== false ? data.retryable_symbols : [];
    const retryable = new Set(wholeBatch ? sent : eligible ?? []);
    // 僅對先前成功、重連後失敗且沒有重試提示的代碼再確認一次。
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

  // 只在 close 中安排重連，避免 error 和 close 各建立一條連線。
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
