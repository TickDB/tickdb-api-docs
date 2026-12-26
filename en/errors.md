---
title: Error Codes
description: Error codes returned by the API and recommended handling.
---

## Error Response Contract

- A successful response uses the numeric `code` value `0`
- An error response may return `code` as an integer or a string; normalize it with `String(code)` before comparison
- Do not branch on the `message` text. It explains the error and may vary by context
- The HTTP status describes the request-level outcome, while `code` identifies the specific business reason; clients should check both

### HTTP API

HTTP error responses contain at least `code` and `message`. Some endpoints also return `error` or `data`:

```json
{
  "code": "2001",
  "message": "symbol parameter is required",
  "error": "2001"
}
```

Financial and fundamental endpoints generally use this structure:

```json
{
  "code": 40001,
  "message": "granularity must be daily or monthly",
  "data": null
}
```

### WebSocket Connection Failures

Authentication errors that occur before the WebSocket upgrade completes are regular HTTP error responses. The connection has not been established, so no WebSocket message is delivered.

| HTTP Status | `code` | Meaning | Recommended Action |
| ---: | --- | --- | --- |
| 401 | `UNAUTHORIZED` | API Key is missing | Pass `api_key` in the connection URL |
| 401 | `INVALID_TOKEN` | API Key is invalid or no longer valid | Check or regenerate the API Key |
| 403 | `PERMISSION_DENIED` | The API Key cannot establish this connection | Check plan permissions or contact support |

### Errors After WebSocket Connection

For subscription failures, check `code` and `data` in the `cmd=subscribe` acknowledgement. Invalid JSON or an unknown command produces a `cmd=error` message.

```json
{
  "cmd": "error",
  "code": 2001,
  "message": "Invalid message format",
  "data": null
}
```

## Error Code Reference

### Authentication Errors (1xxx)

| Code | HTTP / Context | Meaning | Recommended Action |
| ---: | --- | --- | --- |
| `1001` | 401 | Invalid API Key | Check the API Key |
| `1002` | 401 | API Key is missing | Add `X-API-Key` to the request headers |
| `1004` | 403 | Insufficient permissions | Check whether your plan covers the requested endpoint and product |
| `1005` | 401 | API Key has expired | Renew or upgrade the plan, then retry |

### Parameter Errors (2xxx)

| Code | HTTP / Context | Meaning | Recommended Action |
| ---: | --- | --- | --- |
| `2001` | 400 / WS message | Invalid parameters or message format | Check the parameters indicated by `message`. For WebSocket requests, also check the JSON syntax and `cmd` value |
| `2002` | 404 / WS message | Product not found or no snapshot available | Verify the symbol in [Available Symbols](./rest/api_symbols) or the [option contract directory](./rest/api_options_contracts) |
| `2003` | 400 / WS message | Invalid time range; in some WebSocket subscriptions it also indicates an ambiguous symbol | Correct the time range, or use `message` and `data` to provide `type` |
| `2004` | 400 | Request count exceeds an endpoint limit | Reduce the request size according to that endpoint's documentation |
| `2005` | 400 / WS message | Symbol format is unsupported | Use a public symbol format from the data specification |
| `2006` | 400 / WS message | Symbol suffix conflicts with the requested `type` | Correct the symbol or `type` so they agree |
| `2008` | HTTP 406 | The REST full-market snapshot request did not advertise a supported compression format | Set `Accept-Encoding` to a format your client can decode (`gzip`, `br`, or `zstd`), then retry. [REST compression example](./rest/api_ticker_hk_stock) |
| `2008` | WebSocket subscription message | The connection did not negotiate `permessage-deflate` for a full-market subscription | Enable the extension and reconnect. Confirm that the handshake negotiated it, then resubscribe. [WebSocket compression example](./websocket/ticker_hk_stock) |

An ambiguous symbol in an HTTP request returns the string `AMBIGUOUS_SYMBOL`. An ambiguous symbol in a WebSocket subscription currently returns the numeric code `2003`. In both cases, use `available_types` in the response to provide `type`.

### Access and Quota Errors (3xxx)

| Code | HTTP / Context | Meaning | Recommended Action |
| ---: | --- | --- | --- |
| `3001` | 429 / WS message | Request limited | For HTTP, wait the number of seconds in `Retry-After` or `data.retry_after`. For WebSocket, check `data.retryable` and `data.retry_after` |
| `3002` | 403 | Quota exhausted | Wait for quota reset or upgrade the plan |
| `3003` | 429 | WebSocket connection limit exceeded | Close unused connections |
| `3004` | 403 / WS message | Subscription limit exceeded | Unsubscribe or reduce the number of symbols |
| `3005` | 429 | Too many requests for the same symbol in a short period | Wait briefly and avoid concentrated duplicate requests |
| `3006` | 403 / WS message | Product is unavailable on the current plan | Use another product or change the plan |
| `3007` | 403 | K-line history range exceeds the current plan limit | Shorten the range or change the plan |
| `3008` | 403 | K-line time-range queries are unavailable on the current plan | Use a supported query mode or change the plan |
| `3009` | 403 | The API Key cannot access this endpoint | Check API Key permissions or change the plan |
| `3010` | 403 | The API Key cannot access fundamental data for this market | Use another market or change the plan |
| `3011` | 403 | Fundamental history depth exceeds the limit | Shorten the history range or change the plan |
| `3012` | 403 | Fundamental batch size exceeds the limit | Reduce the number of symbols in one request |

### WebSocket Channel Permission Errors (4xxx)

| Code | Meaning | Recommended Action |
| ---: | --- | --- |
| `4005` | The API Key cannot subscribe to this channel | Check WebSocket channel permissions |

### Service Errors (5xxx)

| Code | HTTP / Context | Meaning | Recommended Action |
| ---: | --- | --- | --- |
| `5000` | 500 | The request could not be processed | Retry later. Contact support if the problem persists |
| `5001` | 503 | Market data temporarily unavailable | Retry later |
| `5002` | 503 | Service temporarily unavailable | Retry later |
| `5003` | 503 / WS message | Requested data temporarily unavailable | Retry later. For a full-market subscription, resend the request on the same connection |
| `5004` | 503 / WS message | Market data temporarily unavailable | Retry HTTP later. For WebSocket, check the acknowledgement for retry instructions |
| `5005` | 503 | Adjustment factors temporarily unavailable | Retry later or request unadjusted K-lines |
| `5006` | 422 | Base data required to generate adjusted K-lines is unavailable for this interval | Use another interval or request unadjusted K-lines |

### Retrying WebSocket Subscriptions

For `3001`, wait the number of seconds in `data.retry_after` if the acknowledgement includes it.

In this `5004` acknowledgement, `BTCUSDT` is already subscribed. Retry only `ETHUSDT`.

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

- `data.symbols` lists successful subscriptions. Keep them active without resubscribing.
- `data.failed_symbols` lists all symbols that failed in this request.
- `data.retryable` indicates whether you can retry. If `data.retryable_symbols` is present, retry only the symbols on that list.
- If the only information in `data` for `5004` is `retryable=true`, retry the request after a short delay.

See the [reconnection and resubscription example](./websocket/websocket_quickstart) for how to keep successful subscriptions and retry eligible symbols.

## String Error Codes

| `code` | Context | Recommended Action |
| --- | --- | --- |
| `"2001"`, `"2002"`, `"5000"`, and similar | Some HTTP endpoints serialize numeric error codes as strings | Normalize with `String(code)` and handle them like the corresponding numeric code |
| `AMBIGUOUS_SYMBOL` | An HTTP symbol matches multiple product types | Pass `type` using `data.available_types` |
| `SUBSCRIPTIONS_UNAVAILABLE` | [List Subscriptions](./rest/api_connection_subscriptions) could not retrieve the complete list (HTTP 503) | Keep the last known state and retry later |
| `UNAUTHORIZED` | API Key is missing before WebSocket connection | Pass `api_key` in the connection URL |
| `INVALID_TOKEN` | API Key is invalid or no longer valid before WebSocket connection | Check or regenerate the API Key |
| `PERMISSION_DENIED` | Insufficient permission before WebSocket connection | Check plan and connection permissions |

## Financial and Fundamental API Errors

The following five-digit codes apply to standard financial and fundamental endpoints. Stock news endpoints may use a different error mapping; use the `code` and `message` returned by those endpoints.

| Code | HTTP | Meaning | Recommended Action |
| ---: | ---: | --- | --- |
| `40001` | 400 | Invalid request parameters | Use `message` to check parameter formats and combinations |
| `40101` | 401 | Authentication failed | Check the API Key |
| `40404` | 404 | Requested resource not found | Check the symbol, object ID, or query |
| `40405` | 404 | No business data is available for the query | Change the symbol, date range, or query |
| `50001` | 500 | The request could not be processed | Retry later. Contact support if the problem persists |

## Error Handling Examples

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
    throw new Error(`HTTP ${response.status}: response is not JSON`);
  }

  if (!response.ok || String(body.code) !== '0') {
    const code = String(body.code ?? 'UNKNOWN');
    const retryAfter = response.headers.get('Retry-After') ?? body.data?.retry_after;
    const message = code === '3001' && retryAfter
      ? `Rate limit exceeded; retry after ${retryAfter} seconds`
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
        raise RuntimeError(f'HTTP {response.status_code}: response is not JSON') from exc

    code = str(body.get('code', 'UNKNOWN'))
    if not response.ok or code != '0':
        retry_after = response.headers.get('Retry-After')
        if not retry_after and isinstance(body.get('data'), dict):
            retry_after = body['data'].get('retry_after')
        if code == '3001' and retry_after:
            message = f'Rate limit exceeded; retry after {retry_after} seconds'
        else:
            message = body.get('message') or f'HTTP {response.status_code}'
        raise RuntimeError(f'[{code}] {message}')

    return body['data']
```
