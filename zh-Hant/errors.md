---
title: 錯誤碼說明
description: 接口返回的錯誤碼含義及處理建議。
---

## 錯誤響應約定

- 成功響應的 `code` 為數字 `0`
- 錯誤響應的 `code` 可能是整數或字符串；客戶端應先使用 `String(code)` 歸一化後再比較
- 不要根據 `message` 文本編寫判斷邏輯；`message` 用於說明錯誤，可能隨具體場景變化
- HTTP 狀態碼表示請求層面的結果，`code` 表示具體業務原因，客戶端應同時檢查兩者

### HTTP API

HTTP 錯誤響應至少包含 `code` 和 `message`，部分接口還會返回 `error` 或 `data`：

```json
{
  "code": "2001",
  "message": "symbol parameter is required",
  "error": "2001"
}
```

財務與基本面接口通常返回以下結構：

```json
{
  "code": 40001,
  "message": "granularity must be daily or monthly",
  "data": null
}
```

### WebSocket 建連失敗

在 WebSocket 升級完成前發生的鑒權錯誤是普通 HTTP 錯誤響應，此時連接尚未建立，客戶端不會收到 WebSocket 消息。

| HTTP 狀態 | `code` | 含義 | 處理建議 |
| ---: | --- | --- | --- |
| 401 | `UNAUTHORIZED` | 未提供 API Key | 在連接 URL 中傳入 `api_key` |
| 401 | `INVALID_TOKEN` | API Key 無效或已失效 | 檢查或重新生成 API Key |
| 403 | `PERMISSION_DENIED` | 當前 API Key 無權建立連接 | 檢查套餐權限或聯繫支持 |

### WebSocket 建連後錯誤

訂閱失敗時，請檢查 `cmd=subscribe` 回執中的 `code` 和 `data`。JSON 格式錯誤或無法辨識指令時，會收到 `cmd=error` 訊息。

```json
{
  "cmd": "error",
  "code": 2001,
  "message": "Invalid message format",
  "data": null
}
```

## 錯誤碼速查表

### 認證錯誤（1xxx）

| 錯誤碼 | HTTP／場景 | 含義 | 處理建議 |
| ---: | --- | --- | --- |
| `1001` | 401 | API Key 無效 | 檢查 API Key 是否正確 |
| `1002` | 401 | 未提供 API Key | 在請求頭中添加 `X-API-Key` |
| `1004` | 403 | 權限不足 | 確認目前方案是否支援所請求的介面和產品 |
| `1005` | 401 | API Key 已過期 | 續費或升級套餐後重試 |

### 參數錯誤（2xxx）

| 錯誤碼 | HTTP／場景 | 含義 | 處理建議 |
| ---: | --- | --- | --- |
| `2001` | 400／WS 訊息 | 請求參數或訊息格式錯誤 | 根據 `message` 檢查參數。WebSocket 請求也需核對 JSON 格式和 `cmd` 指令 |
| `2002` | 404／WS 訊息 | 找不到產品或暫無可用快照 | 在[產品查詢](./rest/api_symbols)或[期權合約目錄](./rest/api_options_contracts)中核對代碼 |
| `2003` | 400／WS 消息 | 時間範圍無效；在部分 WebSocket 訂閱中也表示代碼存在歧義 | 根據 `message` 和 `data` 修正時間，或補充 `type` |
| `2004` | 400 | 請求數量超過接口限制 | 根據對應接口說明減少請求數量 |
| `2005` | 400／WS 訊息 | 交易產品代碼格式不受支持 | 使用數據規範中公開的代碼格式 |
| `2006` | 400／WS 消息 | 代碼後綴與請求的 `type` 衝突 | 修正代碼或 `type`，確保二者一致 |
| `2008` | HTTP 406 | REST 全量行情快照請求未宣告支援的壓縮格式 | 在 `Accept-Encoding` 中宣告客戶端支援的 `gzip`、`br` 或 `zstd`，然後重新請求。[REST 壓縮範例](./rest/api_ticker_hk_stock) |
| `2008` | WebSocket 訂閱訊息 | 訂閱全量行情時，目前的連線未協商 `permessage-deflate` | 啟用該擴充功能並重新連線。確認交握回應包含該擴充功能後，再次訂閱。[WebSocket 壓縮範例](./websocket/ticker_hk_stock) |

HTTP 請求中的代碼歧義返回字符串 `AMBIGUOUS_SYMBOL`；WebSocket 訂閱中的代碼歧義當前返回數字 `2003`。兩者都應根據響應中的 `available_types` 補充 `type`。

### 訪問限制與配額錯誤（3xxx）

| 錯誤碼 | HTTP／場景 | 含義 | 處理建議 |
| ---: | --- | --- | --- |
| `3001` | 429／WS 訊息 | 請求受限 | HTTP 依 `Retry-After` 或 `data.retry_after` 指定的秒數等待後重試。WebSocket 查看 `data.retryable` 和 `data.retry_after` |
| `3002` | 403 | 配額已用盡 | 等待配額重置或升級套餐 |
| `3003` | 429 | WebSocket 連接數超限 | 關閉不再使用的連接 |
| `3004` | 403／WS 消息 | 訂閱數量超限 | 取消部分訂閱或減少代碼數量 |
| `3005` | 429 | 該代碼短時間內請求過於頻繁 | 短暫等待後重試，避免集中重複請求同一代碼 |
| `3006` | 403／WS 訊息 | 當前套餐不支持該交易產品 | 更換產品或調整套餐 |
| `3007` | 403 | K 線查詢範圍超過當前套餐限制 | 縮短歷史範圍或調整套餐 |
| `3008` | 403 | 當前套餐不支持按時間範圍查詢 K 線 | 改用支持的查詢方式或調整套餐 |
| `3009` | 403 | 當前 API Key 無權訪問該接口 | 檢查 API Key 權限或調整套餐 |
| `3010` | 403 | 當前 API Key 無權訪問該市場的財務與基本面數據 | 更換市場或調整套餐 |
| `3011` | 403 | 財務與基本面歷史查詢深度超過限制 | 縮短歷史範圍或調整套餐 |
| `3012` | 403 | 財務與基本面批量查詢數量超過限制 | 減少單次查詢的代碼數量 |

### WebSocket 頻道權限錯誤（4xxx）

| 錯誤碼 | 含義 | 處理建議 |
| ---: | --- | --- |
| `4005` | 當前 API Key 無權訂閱該頻道 | 檢查 WebSocket 頻道權限 |

### 服務錯誤（5xxx）

| 錯誤碼 | HTTP／場景 | 含義 | 處理建議 |
| ---: | --- | --- | --- |
| `5000` | 500 | 請求處理失敗 | 稍後重試，若問題持續請聯絡客服 |
| `5001` | 503 | 市場數據暫不可用 | 稍後重試 |
| `5002` | 503 | 服務暫時不可用 | 稍後重試 |
| `5003` | 503／WS 訊息 | 請求的資料暫時無法取得 | 稍後重試。若全量行情訂閱失敗，保留連線並重新傳送訂閱請求 |
| `5004` | 503／WS 訊息 | 行情暫時無法取得 | HTTP 稍後重試。WebSocket 依回執判斷哪些代碼需要重試 |
| `5005` | 503 | 復權因子暫不可用 | 稍後重試或改用未復權 K 線 |
| `5006` | 422 | 當前週期缺少生成復權 K 線所需的基礎數據 | 更換週期或改用未復權 K 線 |

### WebSocket 訂閱重試

收到 `3001` 時，若回執提供 `data.retry_after`，請等待指定秒數後再試。

以下 `5004` 回執中，`BTCUSDT` 已訂閱成功，只需重試 `ETHUSDT`。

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

- `data.symbols` 列出已成功訂閱的代碼，無須重複訂閱。
- `data.failed_symbols` 列出本次訂閱失敗的所有代碼。
- `data.retryable` 表示是否可以重試。若回傳 `data.retryable_symbols`，只重試其中列出的代碼。
- 若 `5004` 回執僅回傳 `data.retryable=true`，可稍後重試本次請求。

查看[斷線重連與重新訂閱範例](./websocket/websocket_quickstart)，了解如何保留已成功的訂閱並重試失敗項目。

## 字符串錯誤碼

| `code` | 場景 | 處理建議 |
| --- | --- | --- |
| `"2001"`、`"2002"`、`"5000"` 等 | 部分 HTTP 接口以字符串返回數字錯誤碼 | 使用 `String(code)` 後按相同數字錯誤碼處理 |
| `AMBIGUOUS_SYMBOL` | HTTP 請求中的代碼存在多個產品類型 | 根據 `data.available_types` 傳入 `type` |
| `SUBSCRIPTIONS_UNAVAILABLE` | [訂閱查詢](./rest/api_connection_subscriptions)暫時無法取得完整清單（HTTP 503） | 稍後重試，保留上次已知狀態 |
| `UNAUTHORIZED` | WebSocket 建連前缺少 API Key | 在連接 URL 中傳入 `api_key` |
| `INVALID_TOKEN` | WebSocket 建連前 API Key 無效或已失效 | 檢查或重新生成 API Key |
| `PERMISSION_DENIED` | WebSocket 建連前權限不足 | 檢查套餐和連接權限 |

## 財務與基本面接口錯誤

以下五位錯誤碼適用於標準財務與基本面接口；個股新聞接口可能使用不同的錯誤映射，應以其實際響應為準。

| 錯誤碼 | HTTP | 含義 | 處理建議 |
| ---: | ---: | --- | --- |
| `40001` | 400 | 請求參數錯誤 | 根據 `message` 檢查參數格式和組合 |
| `40101` | 401 | 身份驗證失敗 | 檢查 API Key |
| `40404` | 404 | 請求的資源不存在 | 檢查代碼、對象 ID 或查詢條件 |
| `40405` | 404 | 查詢條件下沒有可用業務數據 | 更換代碼、日期範圍或查詢條件 |
| `50001` | 500 | 請求處理失敗 | 稍後重試，若問題持續請聯絡客服 |

## 錯誤處理示例

### JavaScript

```javascript
const BASE_URL = 'https://api.tickdb.ai';
const API_KEY = 'YOUR_API_KEY';

async function fetchTicker(symbol) {
  const url = new URL('/v1/market/ticker', BASE_URL);
  url.searchParams.set('symbols', symbol);

  const response = await fetch(url, {
    headers: { 'X-API-Key': API_KEY }
  });

  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error(`HTTP ${response.status}：響應不是 JSON`);
  }

  if (!response.ok || String(body.code) !== '0') {
    const code = String(body.code ?? 'UNKNOWN');
    const retryAfter = response.headers.get('Retry-After') ?? body.data?.retry_after;
    const message = code === '3001' && retryAfter
      ? `請求頻率超限，請在 ${retryAfter} 秒後重試`
      : body.message || `HTTP ${response.status}`;

    const error = new Error(message);
    error.status = response.status;
    error.code = code;
    error.retryAfter = retryAfter;
    error.details = body;
    throw error;
  }

  return body.data;
}
```

### Python

```python
import requests

BASE_URL = 'https://api.tickdb.ai'

def fetch_ticker(symbol, api_key):
    response = requests.get(
        f'{BASE_URL}/v1/market/ticker',
        params={'symbols': symbol},
        headers={'X-API-Key': api_key},
        timeout=10,
    )

    try:
        body = response.json()
    except requests.exceptions.JSONDecodeError as exc:
        raise RuntimeError(f'HTTP {response.status_code}：響應不是 JSON') from exc

    code = str(body.get('code', 'UNKNOWN'))
    if not response.ok or code != '0':
        retry_after = response.headers.get('Retry-After')
        if not retry_after and isinstance(body.get('data'), dict):
            retry_after = body['data'].get('retry_after')
        if code == '3001' and retry_after:
            message = f'請求頻率超限，請在 {retry_after} 秒後重試'
        else:
            message = body.get('message') or f'HTTP {response.status_code}'
        raise RuntimeError(f'[{code}] {message}')

    return body['data']
```
