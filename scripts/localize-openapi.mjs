import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { addRequestExamples } from './openapi-request-examples.mjs';

// Preserve large integer examples. Option nanosecond timestamps stay strings.
const source = YAML.parse(fs.readFileSync('openapi.base.yaml', 'utf8'), { intAsBigInt: true });
addRequestExamples(source);
const languages = ['zh-Hans', 'zh-Hant', 'en'];
const meta = {
  'zh-Hans': {
    title: 'TickDB API',
    description: 'TickDB 统一实时行情数据 API，提供 REST 和 WebSocket 接入。',
    server: '生产环境',
    success: '请求成功。',
    response: '响应。',
    error: '错误响应。常见 HTTP 状态包括 400（参数错误）、401（鉴权失败）、403（权限或配额限制）、404（无匹配数据）、429（请求频率限制）和 503（服务暂不可用）。',
  },
  'zh-Hant': {
    title: 'TickDB API',
    description: 'TickDB 統一即時行情數據 API，提供 REST 和 WebSocket 接入。',
    server: '正式環境',
    success: '請求成功。',
    response: '回應。',
    error: '錯誤回應。常見 HTTP 狀態包括 400（參數錯誤）、401（驗證失敗）、403（權限或配額限制）、404（無符合條件的數據）、429（請求頻率限制）及 503（服務暫不可用）。',
  },
  en: {
    title: 'TickDB API',
    description: 'TickDB unified real-time market data API via REST and WebSocket.',
    server: 'Production server',
    success: 'Successful response.',
    response: ' response.',
    error: 'Error response. Common HTTP statuses include 400 (invalid parameters), 401 (authentication failed), 403 (permission or quota restriction), 404 (no matching data), 429 (rate limit), and 503 (service temporarily unavailable).',
  },
};

const overrides = {
  'zh-Hans': {
    'Complete subscription state is unavailable. Retry later.': '暂时无法获取完整订阅状态，请稍后重试。',
    'Bad Request - Invalid parameters': '请求参数有误，请检查产品代码和 K 线周期。',
    'Unauthorized - Invalid or missing API key': '请在 X-API-Key 请求头中提供有效的 API Key。',
    'Missing, invalid, ambiguous, or conflicting query parameters': '请检查必填参数、产品代码和查询条件。',
    'Adjustment factors are temporarily unavailable': '复权因子暂不可用，请稍后重试。',
    '客户端不支持服务要求的响应压缩格式。': '请在 Accept-Encoding 中指定 gzip、br 或 zstd。',
    '全量行情快照暂不可用，请稍后重试。': '全量行情快照暂不可用，请稍后重试。',
    '`normal`、`special`、`non_cash`、`unknown`': '分红类型：`normal`、`special`、`non_cash`、`unknown`。',
    'Single symbol response': '单个产品响应',
    'US option trades by date': '按日期查询美股期权逐笔成交',
    'US futures': '美国期货',
    'US option underlyings': '美股期权标的',
    'Option contracts': '期权合约目录',
    'Option snapshots': '期权快照',
    'Snapshots for an NVDA call and a SPY put.': 'NVDA 看涨期权和 SPY 看跌期权的行情快照。',
    'Filtered by expiration and strike': '按到期日和行权价筛选',
    'Illustrative response.': '响应示意，数值仅供参考。',
    'NVDA call expiring on 2027-01-04 with a strike of 132.': '2027 年 1 月 4 日到期、行权价为 132 美元的 NVDA 看涨期权。',
    'Invalid request parameters. Check the symbol and query filters.': '请求参数有误，请检查代码和查询条件。',
    'Missing or invalid API key.': 'API Key 缺失或无效。',
    'Access denied. Check your plan coverage.': '无访问权限，请确认当前套餐的覆盖范围。',
    'Contract not found or no snapshot available.': '未找到合约或暂无可用快照。',
    'Rate limit reached. Retry-After and data.retry_after are in seconds.': '请求受限。请按 `Retry-After` 和 `data.retry_after` 指定的秒数等待后重试。',
    'Retry delay in seconds.': '重试前需等待的秒数。',
    'Options data is temporarily unavailable.': '期权数据暂时不可用。',
    'US stocks': '美股',
    'US options': '美股期权',
    'Hong Kong stocks': '港股',
    'Hong Kong indices': '港股指数',
    'Hong Kong futures': '香港期货',
    'A-shares': 'A股',
    'A-share indices': 'A股指数',
    'China futures': '中国期货',
    'Forex': '外汇',
    'Precious metals': '贵金属',
    'Global indices': '全球指数',
    'Cryptocurrencies': '加密货币',
    'Illustrative excerpt. Use the underlying symbol to look up contracts.': '示例节选，用标的代码查询期权合约。',
    'Recent trades': '最近成交',
    'Recent China futures trades': '中国期货最近逐笔',
    'China futures history by trading day': '按交易日查询中国期货历史逐笔',
    'Recent US futures trades': '美国期货最近逐笔',
    'US futures history by session end date': '按交易时段结束日查询美国期货历史逐笔',
    'US futures history by time range': '按时间范围查询美国期货历史逐笔',
    'US futures history without trades': '美国期货所查时段无成交',
    'Response excerpt with an illustrative trade ID.': '响应节选，成交 ID 为示例值。',
    'Response excerpt showing one product.': '响应节选，仅展示一个产品。',
  },
  'zh-Hant': {
    'Complete subscription state is unavailable. Retry later.': '暫時無法取得完整訂閱狀態，請稍後重試。',
    'Bad Request - Invalid parameters': '請求參數有誤，請檢查產品代碼和 K 線週期。',
    'Unauthorized - Invalid or missing API key': '請在 X-API-Key 請求標頭中提供有效的 API Key。',
    'Missing, invalid, ambiguous, or conflicting query parameters': '請檢查必填參數、產品代碼和查詢條件。',
    'Adjustment factors are temporarily unavailable': '復權因子暫時無法取得，請稍後重試。',
    '客户端不支持服务要求的响应压缩格式。': '請在 Accept-Encoding 中指定 gzip、br 或 zstd。',
    '全量行情快照暂不可用，请稍后重试。': '全量行情快照暫時無法取得，請稍後重試。',
    '`normal`、`special`、`non_cash`、`unknown`': '分紅類型：`normal`、`special`、`non_cash`、`unknown`。',
    'Single symbol response': '單個產品回應',
    'US option trades by date': '按日期查詢美股期權逐筆成交',
    'US futures': '美國期貨',
    'US option underlyings': '美股期權標的',
    'Option contracts': '期權合約目錄',
    'Option snapshots': '期權快照',
    'Snapshots for an NVDA call and a SPY put.': 'NVDA 買權與 SPY 賣權的行情快照。',
    'Filtered by expiration and strike': '依到期日與履約價篩選',
    'Illustrative response.': '回應示意，數值僅供參考。',
    'NVDA call expiring on 2027-01-04 with a strike of 132.': '2027 年 1 月 4 日到期、履約價為 132 美元的 NVDA 買權。',
    'Invalid request parameters. Check the symbol and query filters.': '請求參數有誤，請檢查代碼和查詢條件。',
    'Missing or invalid API key.': 'API Key 缺失或無效。',
    'Access denied. Check your plan coverage.': '無存取權限，請確認目前方案的涵蓋範圍。',
    'Contract not found or no snapshot available.': '找不到合約或暫無可用快照。',
    'Rate limit reached. Retry-After and data.retry_after are in seconds.': '請求受限。請依 `Retry-After` 和 `data.retry_after` 指定的秒數等待後重試。',
    'Retry delay in seconds.': '重試前須等待的秒數。',
    'Options data is temporarily unavailable.': '期權資料暫時無法取得。',
    'US stocks': '美股',
    'US options': '美股期權',
    'Hong Kong stocks': '港股',
    'Hong Kong indices': '港股指數',
    'Hong Kong futures': '香港期貨',
    'A-shares': 'A股',
    'A-share indices': 'A股指數',
    'China futures': '中國期貨',
    'Forex': '外匯',
    'Precious metals': '貴金屬',
    'Global indices': '全球指數',
    'Cryptocurrencies': '加密貨幣',
    'Illustrative excerpt. Use the underlying symbol to look up contracts.': '範例節錄，用標的代碼查詢期權合約。',
    'Recent trades': '最近成交',
    'Recent China futures trades': '中國期貨最近逐筆',
    'China futures history by trading day': '按交易日查詢中國期貨歷史逐筆',
    'Recent US futures trades': '美國期貨最近逐筆',
    'US futures history by session end date': '按交易時段結束日查詢美國期貨歷史逐筆',
    'US futures history by time range': '按時間範圍查詢美國期貨歷史逐筆',
    'US futures history without trades': '美國期貨所查時段無成交',
    'Response excerpt with an illustrative trade ID.': '回應節錄，成交 ID 為示例值。',
    'Response excerpt showing one product.': '回應節錄，僅顯示一個產品。',
    '起始日期，格式 `YYYY-MM-DD`': '開始日期，格式 `YYYY-MM-DD`',
    '全量行情响应必须启用压缩，支持 gzip、br 和 zstd，至少选择一种；默认使用兼容性较好的 gzip。': '全量行情回應必須啟用壓縮，支援 gzip、br 和 zstd，至少選擇一種；預設使用相容性較好的 gzip。',
    '缺少 API Key': '缺少 API Key',
    '缺少必填参数': '缺少必填參數',
    'API Key 无权访问该接口': 'API Key 無權存取此介面',
    'API Key 未开放该市场': 'API Key 未開放該市場',
    '数据暂不可用': '數據暫不可用',
    '无匹配数据': '無符合條件的數據',
    '查询条件无有效业务数据': '查詢條件沒有有效業務數據',
    '兼容错误标识；仅部分错误响应返回。': '相容錯誤標識；僅部分錯誤回應返回。',
    '公司资料数据。': '公司資料數據。',
    '高管/董事数据。': '高管／董事數據。',
    '财务报表数据。实测数值字段会以字符串返回以避免 JSON 浮点精度问题。': '財務報表數據。數值欄位以字串返回，以免產生 JSON 浮點精度問題。',
    '最近一期营收构成数据。': '最近一期營收構成數據。',
    'RFC 3339 日期时间字符串，包含时区信息。': 'RFC 3339 日期時間字串，包含時區資訊。',
    '指标值。': '指標值。',
    '排名展示值。': '排名顯示值。',
    '股票信息': '股票資訊',
    '盘前行情时间戳，Unix 毫秒（UTC）。': '盤前行情時間戳，Unix 毫秒（UTC）。',
    '盘后行情时间戳，Unix 毫秒（UTC）。': '盤後行情時間戳，Unix 毫秒（UTC）。',
    '夜盘行情时间戳，Unix 毫秒（UTC）。': '夜盤行情時間戳，Unix 毫秒（UTC）。',
    '盘前参考昨收价。': '盤前參考昨收價。',
    '盘前成交额。': '盤前成交額。',
    '盘后参考昨收价。': '盤後參考昨收價。',
    '盘后成交额。': '盤後成交額。',
    '夜盘参考昨收价。': '夜盤參考昨收價。',
    '夜盘成交额。': '夜盤成交額。',
  },
  en: {
    'Complete subscription state is unavailable. Retry later.': 'Complete subscription state is unavailable. Retry later.',
    'Bad Request - Invalid parameters': 'Invalid parameters. Check the symbols and candlestick interval.',
    'Unauthorized - Invalid or missing API key': 'Provide a valid API key in the X-API-Key header.',
    'Missing, invalid, ambiguous, or conflicting query parameters': 'Check the required parameters, symbol and filters.',
    'Adjustment factors are temporarily unavailable': 'Adjustment factors are temporarily unavailable. Try again later.',
    '客户端不支持服务要求的响应压缩格式。': 'Specify gzip, br or zstd in the Accept-Encoding header.',
    '全量行情快照暂不可用，请稍后重试。': 'The full-market snapshot is temporarily unavailable. Try again later.',
    '单个产品响应': 'Single-symbol response',
    '全量行情响应必须启用压缩，支持 gzip、br 和 zstd，至少选择一种；默认使用兼容性较好的 gzip。': 'Full-market responses require compression. Support at least one of gzip, br, or zstd; gzip is the default.',
    '缺少 API Key': 'Missing API key',
    '缺少必填参数': 'Missing required parameter',
    'API Key 无权访问该接口': 'API key cannot access this endpoint',
    'API Key 未开放该市场': 'API key cannot access this market',
    '数据暂不可用': 'Data temporarily unavailable',
    '无匹配数据': 'No matching data',
    '查询条件无有效业务数据': 'No business data matches the query',
    '兼容错误标识；仅部分错误响应返回。': 'Compatibility error identifier; present only in some error responses.',
    '公司资料数据。': 'Company profile data.',
    '高管/董事数据。': 'Executive and director data.',
    '财务报表数据。实测数值字段会以字符串返回以避免 JSON 浮点精度问题。': 'Financial statement data. Numeric values are returned as strings to avoid JSON floating-point precision loss.',
    '最近一期营收构成数据。': 'Most recent revenue breakdown data.',
    'RFC 3339 日期时间字符串，包含时区信息。': 'RFC 3339 date-time string with time zone information.',
    '指标值。': 'Metric value.',
    '盘前行情时间戳，Unix 毫秒（UTC）。': 'Pre-market quote timestamp in Unix milliseconds (UTC).',
    '盘后行情时间戳，Unix 毫秒（UTC）。': 'Post-market quote timestamp in Unix milliseconds (UTC).',
    '夜盘行情时间戳，Unix 毫秒（UTC）。': 'Overnight quote timestamp in Unix milliseconds (UTC).',
    '盘前参考昨收价。': 'Pre-market reference close.',
    '盘前成交额。': 'Pre-market traded value.',
    '盘后参考昨收价。': 'Post-market reference close.',
    '盘后成交额。': 'Post-market traded value.',
    '夜盘参考昨收价。': 'Overnight reference close.',
    '夜盘成交额。': 'Overnight traded value.',
  },
};

// Generic field names can have different meanings in different response schemas.
// Keep these schema-specific translations separate from the page-table fallback.
const schemaOverrides = {
  'zh-Hant': {
    'ErrorEnvelope.code': 'TickDB API 業務錯誤碼；可能是整數或字串，客戶端應先轉為字串再比較。',
    'ErrorEnvelope.message': '錯誤說明。',
    'ErrorEnvelope.data': '可選的錯誤上下文；可能是 null、物件或陣列。',
    'NewsErrorEnvelope.code': 'TickDB API 業務錯誤碼；可能是整數或字串。',
    'NewsErrorEnvelope.message': '錯誤說明。',
    'NewsErrorEnvelope.data': '可選的錯誤上下文。',
    'ValuationMetricSnapshot.value': '目前指標值。',
    'IndustryChainNode.name': '行業名稱。',
    'FinancialRowsData.rows': '所選報表類型的指標記錄；同一報告期通常包含多條記錄。',
    'FinancialRow.period_type': '財務週期類型：q1 至 q4 分別為第一至第四季度，saf 為半年度，af 為年度，ttm 為滾動近 12 個月。',
    'TopShareholderMember.percent_shares_held': '持股比例數值，不含百分號；無法轉換時為 null。',
    'TopShareholderMember.percent_shares_changed': '持股比例變化數值，不含百分號；無法轉換時為 null。',
    'ShareholderTradingSummary.period': '交易統計期間。',
    'PageInfo.next_cursor': '下一頁游標；非空時原樣作為下一次請求的 cursor 參數，末頁為 null。',
    'FullMarketSessionQuote.last_done': '該時段最新成交價。',
    'FullMarketSessionQuote.timestamp': '該時段行情時間戳，Unix 毫秒。',
    'FullMarketSessionQuote.volume': '該時段成交量。',
    'FullMarketSessionQuote.quote_volume': '該時段成交額。',
    'FullMarketSessionQuote.high': '該時段最高價。',
    'FullMarketSessionQuote.low': '該時段最低價。',
    'FullMarketSessionQuote.prev_close': '該時段參考昨收價。',
    'FullCalendarEvent.data': '事件附加資料；沒有附加資料時省略。',
    'FullMarketTicker.symbol': '交易產品代碼。',
  },
  en: {
    'ErrorEnvelope.code': 'TickDB API business error code; may be an integer or string. Convert it to a string before comparing.',
    'ErrorEnvelope.message': 'Error description.',
    'ErrorEnvelope.data': 'Optional error context; may be null, an object, or an array.',
    'NewsErrorEnvelope.code': 'TickDB API business error code; may be an integer or string.',
    'NewsErrorEnvelope.message': 'Error description.',
    'NewsErrorEnvelope.data': 'Optional error context.',
    'ValuationMetricSnapshot.value': 'Current metric value.',
    'IndustryChainNode.name': 'Industry name.',
    'FinancialRowsData.rows': 'Metric records for the selected statement type; a reporting period usually contains multiple records.',
    'FinancialRow.period_type': 'Reporting period type: `q1` to `q4` are the four quarters, `saf` is semiannual, `af` is annual, and `ttm` is trailing 12 months.',
    'TopShareholderMember.percent_shares_held': 'Ownership percentage as a number without the percent sign; `null` if it cannot be converted.',
    'TopShareholderMember.percent_shares_changed': 'Ownership percentage change as a number without the percent sign; `null` if it cannot be converted.',
    'ShareholderTradingSummary.period': 'Trading-statistics period.',
    'PageInfo.next_cursor': 'Cursor for the next page; pass a non-empty value unchanged as the next request’s `cursor` parameter. `null` on the final page.',
    'FullMarketSessionQuote.last_done': 'Last traded price for the session.',
    'FullMarketSessionQuote.timestamp': 'Quote time in Unix milliseconds.',
    'FullMarketSessionQuote.volume': 'Session volume.',
    'FullMarketSessionQuote.quote_volume': 'Session traded value.',
    'FullMarketSessionQuote.high': 'Session high.',
    'FullMarketSessionQuote.low': 'Session low.',
    'FullMarketSessionQuote.prev_close': 'Previous close used for this session.',
    'FullCalendarEvent.data': 'Additional event data; omitted when unavailable.',
    'FullMarketTicker.symbol': 'Trading product symbol.',
  },
};

function applyOverrides(value, replacements) {
  if (Array.isArray(value)) return value.forEach(child => applyOverrides(child, replacements));
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (typeof child === 'string' && ['description', 'summary'].includes(key) && replacements[child]) {
      value[key] = replacements[child];
    } else applyOverrides(child, replacements);
  }
}

function normalizeTraditional(value) {
  if (Array.isArray(value)) return value.forEach(normalizeTraditional);
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (typeof child === 'string' && ['description', 'summary'].includes(key)) {
      value[key] = child.replaceAll('接口', '介面').replaceAll('字段', '欄位').replaceAll('支持', '支援');
    } else normalizeTraditional(child);
  }
}

function filesUnder(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const filename = path.join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(filename) : /\.mdx?$/.test(filename) ? [filename] : [];
  });
}

function tableRows(section, withPaths = false) {
  const fieldPattern = withPaths ? /^[A-Za-z]\w*(?:\[\])?(?:\.\w+)*$/ : /^[A-Za-z]\w*$/;
  const result = new Map();
  for (const line of section.split(/\r?\n/)) {
    if (!line.startsWith('|')) continue;
    const cells = line.split('|').slice(1, -1).map(x => x.trim());
    if (cells.length < 2) continue;
    const field = cells[0]
      .replace(/&nbsp;/g, '').replace(/<[^>]+>/g, '')
      .replace(/[└─`*]/g, '').trim();
    const value = cells.at(-1);
    if (!fieldPattern.test(field) || !value || /^[:\-\s]+$/.test(value)) continue;
    if (!result.has(field)) result.set(field, []);
    result.get(field).push(value);
  }
  return result;
}

function pageSections(body) {
  const sections = new Map();
  let heading;
  let lines = [];
  function flush() { if (heading) sections.set(heading.toLowerCase(), lines.join('\n')); }
  for (const line of body.split(/\r?\n/)) {
    if (line.startsWith('## ')) { flush(); heading = line.slice(3).trim(); lines = []; }
    else lines.push(line);
  }
  flush();
  return sections;
}

function readPages(lang) {
  const pages = new Map();
  for (const filename of filesUnder(path.join(lang, 'rest'))) {
    const text = fs.readFileSync(filename, 'utf8');
    const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    if (!front) continue;
    const attributes = Object.fromEntries(front[1].split(/\r?\n/).map(line => {
      const i = line.indexOf(':');
      return i < 0 ? [line, ''] : [line.slice(0, i), line.slice(i + 1).trim()];
    }));
    const operation = attributes.openapi?.replace(/^['"]|['"]$/g, '')
      .replace(/^\S+\.ya?ml\s+/, '');
    if (!operation) continue;
    const sections = pageSections(text.slice(front[0].length));
    const request = [...sections].find(([k]) => /^(请求参数|請求參數|request parameters)$/i.test(k));
    const response = [...sections].find(([k]) => /^(返回字段说明|返回字段說明|返回欄位說明|response fields)$/i.test(k));
    pages.set(operation, {
      title: attributes.title?.replace(/^['"]|['"]$/g, ''),
      description: attributes.description?.replace(/^['"]|['"]$/g, ''),
      request: request ? tableRows(request[1]) : new Map(),
      response: response ? tableRows(response[1], operation.startsWith('GET /v1/market/options/')) : new Map(),
    });
  }
  return pages;
}

function best(values) {
  if (!values.length) return undefined;
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) || 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0][0];
}

function addOwner(owners, name, page) {
  if (!page) return;
  if (!owners.has(name)) owners.set(name, []);
  owners.get(name).push(page);
}

function collectSchemaOwners(schema, page, owners, seen = new Set()) {
  if (!schema || typeof schema !== 'object') return;
  if (schema.$ref?.startsWith('#/components/schemas/')) {
    const name = schema.$ref.split('/').at(-1);
    addOwner(owners, name, page);
    if (seen.has(name)) return;
    seen.add(name);
    collectSchemaOwners(source.components.schemas[name], page, owners, seen);
    return;
  }
  for (const [key, value] of Object.entries(schema)) {
    if (key === 'properties') Object.values(value).forEach(child => collectSchemaOwners(child, page, owners, seen));
    else if (['items', 'allOf', 'oneOf', 'anyOf', 'additionalProperties'].includes(key)) {
      if (Array.isArray(value)) value.forEach(child => collectSchemaOwners(child, page, owners, seen));
      else collectSchemaOwners(value, page, owners, seen);
    }
  }
}

// Use full field paths so the daily, quote and trade timestamps stay distinct.
const optionPages = {
  OptionContractsData: 'GET /v1/market/options/contracts',
  OptionSnapshot: 'GET /v1/market/options/snapshot',
  OptionChainData: 'GET /v1/market/options/snapshot/chain',
};

function localizeFieldPaths(node, page, prefix = '') {
  for (const part of node.allOf ?? []) localizeFieldPaths(part, page, prefix);
  for (const [name, field] of Object.entries(node.properties ?? {})) {
    const path = prefix + name;
    const description = page.response.get(path)?.[0];
    if (!description) throw new Error(page.title + ': missing response field ' + path);
    field.description = description;
    if (field.properties) localizeFieldPaths(field, page, path + '.');
    if (field.items) localizeFieldPaths(field.items, page, path + '[].');
  }
}

function localizeProperties(node, pages, globalFields, lang) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { node.forEach(child => localizeProperties(child, pages, globalFields, lang)); return; }
  if (node.properties) {
    for (const [name, property] of Object.entries(node.properties)) {
      const candidates = pages.flatMap(page => page.response.get(name) || []);
      const replacement = overrides[lang][property.description] || best(candidates) || best(globalFields.get(name) || []);
      if (property.description && replacement && (lang !== 'zh-Hans' || !/\p{Script=Han}/u.test(property.description))) {
        property.description = replacement;
      }
      localizeProperties(property, pages, globalFields, lang);
    }
  }
  for (const [key, value] of Object.entries(node)) {
    if (key !== 'properties' && ['items', 'allOf', 'oneOf', 'anyOf', 'additionalProperties'].includes(key)) {
      localizeProperties(value, pages, globalFields, lang);
    }
  }
}

for (const lang of languages) {
  const spec = structuredClone(source);
  const pages = readPages(lang);
  const owners = new Map();
  const parameterOwners = new Map();
  const responseOwners = new Map();
  const globalFields = new Map();
  for (const [operation, page] of pages) {
    if (operation.startsWith('GET /v1/market/options/')) continue;
    for (const [name, values] of page.response) {
      if (!globalFields.has(name)) globalFields.set(name, []);
      globalFields.get(name).push(...values);
    }
  }
  spec.info.title = meta[lang].title;
  spec.info.description = meta[lang].description;
  for (const server of spec.servers || []) server.description = meta[lang].server;
  for (const [route, methods] of Object.entries(spec.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
      if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue;
      const page = pages.get(`${method.toUpperCase()} ${route}`);
      if (!page) continue;
      operation.summary = page.title;
      operation.description = page.description;
      for (const parameter of operation.parameters || []) {
        if (parameter.$ref?.startsWith('#/components/parameters/')) {
          addOwner(parameterOwners, parameter.$ref.split('/').at(-1), page);
        } else if (parameter.name) {
          const replacement = best(page.request.get(parameter.name) || []);
          if (replacement) parameter.description = replacement;
        }
      }
      for (const [status, response] of Object.entries(operation.responses || {})) {
        if (!response.$ref) {
          const fallback = status.startsWith('2') ? meta[lang].success : meta[lang].error;
          response.description = overrides[lang][response.description] ?? fallback;
        }
        const resolved = response.$ref?.startsWith('#/components/responses/')
          ? source.components.responses[response.$ref.split('/').at(-1)] : response;
        if (response.$ref?.startsWith('#/components/responses/')) {
          addOwner(responseOwners, response.$ref.split('/').at(-1), page);
        }
        const schema = resolved?.content?.['application/json']?.schema;
        collectSchemaOwners(schema, page, owners);
        if (response.content?.['application/json']?.schema) {
          localizeProperties(response.content['application/json'].schema, [page], globalFields, lang);
        }
      }
    }
  }
  for (const [name, parameter] of Object.entries(spec.components.parameters || {})) {
    const candidates = (parameterOwners.get(name) || []).flatMap(page => page.request.get(parameter.name) || []);
    const replacement = best(candidates);
    if (replacement) parameter.description = replacement;
  }
  for (const [name, schema] of Object.entries(spec.components.schemas || {})) {
    if (optionPages[name]) {
      const page = pages.get(optionPages[name]);
      if (!page) throw new Error(lang + ': missing page for ' + optionPages[name]);
      localizeFieldPaths(schema, page);
      continue;
    }
    localizeProperties(schema, owners.get(name) || [], globalFields, lang);
    for (const [property, value] of Object.entries(schema.properties || {})) {
      const override = schemaOverrides[lang]?.[`${name}.${property}`];
      if (override) value.description = override;
    }
  }
  for (const [name, response] of Object.entries(spec.components.responses || {})) {
    // Translate each options error (including retry guidance) via applyOverrides.
    if (name.startsWith('Option')) continue;
    const owner = responseOwners.get(name)?.[0];
    response.description = name.includes('Error') ? meta[lang].error
      : owner ? `${owner.title}${meta[lang].response}` : meta[lang].success;
  }
  applyOverrides(spec, overrides[lang]);
  if (lang === 'zh-Hant') normalizeTraditional(spec);
  const target = lang === 'zh-Hans' ? 'openapi.yaml' : `openapi.${lang}.yaml`;
  // Quote date strings so the documentation renderer keeps YYYY-MM-DD intact.
  fs.writeFileSync(target, YAML.stringify(spec, { lineWidth: 0, compat: ['timestamp'] }));
  console.log(`${target}: ${pages.size} translated operation pages`);
}
