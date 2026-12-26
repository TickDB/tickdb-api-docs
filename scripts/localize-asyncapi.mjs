import fs from 'node:fs';

// asyncapi.base.json is the canonical protocol contract. Only human-readable
// title, summary and description strings differ between generated files.
const base = JSON.parse(fs.readFileSync('asyncapi.base.json', 'utf8'));
const translations = {
  'TickDB WebSocket API': ['TickDB WebSocket 接口', 'TickDB WebSocket 介面'],
  'Subscribe to real-time quotes, order books and trades across markets.': ['通过 WebSocket 订阅多个市场的实时行情、盘口深度和逐笔成交。', '透過 WebSocket 訂閱多個市場的即時行情、盤口深度和逐筆成交。'],
  'Production WebSocket server': ['生产环境 WebSocket 服务', '正式環境 WebSocket 服務'],
  'WebSocket Error Response': ['WebSocket 错误响应', 'WebSocket 錯誤回應'],
  'Subscription or command error returned after the WebSocket connection is established': ['WebSocket 连接建立后返回的订阅或命令错误。', 'WebSocket 連線建立後返回的訂閱或命令錯誤。'],
  'Command that caused the error': ['触发错误的命令。', '觸發錯誤的命令。'],
  'Error code; clients should normalize it to a string before comparison': ['错误码；比较前应统一转为字符串。', '錯誤碼；比較前應統一轉為字串。'],
  'Human-readable error message': ['错误说明。', '錯誤說明。'],
  'For failed subscriptions, retryable indicates whether to retry, retryable_symbols lists the symbols to retry, and retry_after gives the wait in seconds.': ['订阅失败时，retryable 表示能否重试，retryable_symbols 列出可重试的代码，retry_after 为重试前需等待的秒数。', '訂閱失敗時，retryable 表示能否重試，retryable_symbols 列出可重試的代碼，retry_after 為重試前需等待的秒數。'],
  'Subscribe to real-time quotes for one or more symbols. Each update includes the latest price and a Unix timestamp in milliseconds.': ['订阅一个或多个交易品种的实时行情。每条更新包含最新价和毫秒级 Unix 时间戳。', '訂閱一個或多個交易品種的即時行情。每則更新包含最新價和毫秒級 Unix 時間戳。'],
  'Subscribe/Unsubscribe to Real-Time Quotes': ['订阅或取消订阅实时行情', '訂閱或取消訂閱即時行情'],
  'Subscribe or unsubscribe to real-time ticker updates for one or multiple symbols': ['订阅或取消订阅一个或多个标的的实时行情。', '訂閱或取消訂閱一個或多個標的的即時行情。'],
  'Command type (subscribe or unsubscribe)': ['命令类型：订阅或取消订阅。', '命令類型：訂閱或取消訂閱。'],
  'Channel name': ['频道名称。', '頻道名稱。'],
  'Symbols to subscribe to or unsubscribe from.': ['订阅或退订的产品代码。', '訂閱或取消訂閱的產品代碼。'],
  'Product type for all symbols in this request. Omit it when combining product types.': ['适用于本次请求中的所有代码。混合订阅不同产品类型时请省略。', '適用於本次請求中的所有代碼。混合訂閱不同產品類型時請省略。'],
  'Real-Time Quotes Data': ['实时行情数据', '即時行情數據'],
  'Real-time ticker data pushed from server': ['实时推送的行情数据。', '即時推送的行情數據。'],
  'Message type': ['消息类型。', '消息類型。'],
  'Trading symbol': ['交易代码。', '交易代碼。'],
  'Product name': ['产品名称。', '產品名稱。'],
  'Symbol type': ['标的类型。', '標的類型。'],
  'Product category': ['产品细分类别。', '產品細分類別。'],
  'Latest price': ['最新价。', '最新價。'],
  'Opening price': ['开盘价。', '開盤價。'],
  'Previous close or reference price': ['昨收价或参考价。', '昨收價或參考價。'],
  'Best bid': ['最优买价。', '最優買價。'],
  'Best ask': ['最优卖价。', '最優賣價。'],
  'Bid-ask spread for forex or metals': ['外汇或贵金属的买卖价差。', '外匯或貴金屬的買賣價差。'],
  'Trading volume over the rolling 24 hours for crypto or usually the current day or session for stocks, options and futures.': ['加密货币通常返回滚动 24 小时成交量，股票、期权和期货通常返回当日或当前交易时段成交量。', '加密貨幣通常回傳滾動 24 小時成交量，股票、期權和期貨通常回傳當日或目前交易時段成交量。'],
  'Turnover over the same window as volume_24h': ['与 volume_24h 相同统计窗口内的成交额。', '與 volume_24h 相同統計區間內的成交額。'],
  'High price over the same window as volume_24h': ['与 volume_24h 相同统计窗口内的最高价。', '與 volume_24h 相同統計區間內的最高價。'],
  'Low price over the same window as volume_24h': ['与 volume_24h 相同统计窗口内的最低价。', '與 volume_24h 相同統計區間內的最低價。'],
  'Price change over the same statistics window': ['相同统计窗口内的价格变化。', '相同統計區間內的價格變化。'],
  'Price change percentage': ['价格变化百分比。', '價格變化百分比。'],
  'US stock extended trading session': ['美股扩展交易时段。', '美股延長交易時段。'],
  'Turnover in the current extended trading session': ['当前扩展交易时段的成交额。', '目前延長交易時段的成交額。'],
  'Pre-market quote': ['盘前行情。', '盤前行情。'],
  'Post-market quote': ['盘后行情。', '盤後行情。'],
  'Overnight quote': ['夜盘行情。', '夜盤行情。'],
  'Unix timestamp in milliseconds': ['Unix 时间戳，单位为毫秒。', 'Unix 時間戳，單位為毫秒。'],
  'Unix timestamp in milliseconds. Bid and ask prices may change without a change in the timestamp.': ['Unix 毫秒时间戳。买卖报价变化时，时间戳可能不变。', 'Unix 毫秒時間戳。買賣報價變動時，時間戳可能不變。'],
  'Subscribe to real-time bid and ask prices and quantities.': ['订阅买卖盘各档的实时报价和数量。', '訂閱買賣盤各檔的即時報價和數量。'],
  'Subscribe/Unsubscribe to Orderbook': ['订阅或取消订阅盘口深度', '訂閱或取消訂閱盤口深度'],
  'Subscribe or unsubscribe to real-time order book depth updates': ['订阅或取消订阅实时盘口深度。', '訂閱或取消訂閱即時盤口深度。'],
  'Orderbook Data': ['盘口深度数据', '盤口深度數據'],
  'Real-time order book depth data pushed from server': ['实时推送的盘口深度数据。', '即時推送的盤口深度數據。'],
  'Bid levels as [price, quantity] pairs.': ['买盘档位，每档为 [价格, 数量]。', '買盤檔位，每檔為 [價格, 數量]。'],
  'Ask levels as [price, quantity] pairs.': ['卖盘档位，每档为 [价格, 数量]。', '賣盤檔位，每檔為 [價格, 數量]。'],
  'Subscribe to tick-by-tick trades for selected symbols. Each trade includes its price, quantity, and timestamp.': ['订阅指定交易品种的逐笔成交，获取每笔成交的价格、数量和时间戳。', '訂閱指定交易品種的逐筆成交，取得每筆成交的價格、數量和時間戳。'],
  'Subscribe/Unsubscribe to Tick-by-Tick Trades': ['订阅或取消订阅逐笔成交', '訂閱或取消訂閱逐筆成交'],
  'Subscribe or unsubscribe to real-time trade execution updates': ['订阅或取消订阅实时成交记录。', '訂閱或取消訂閱即時成交記錄。'],
  'Tick-by-Tick Trade Data': ['逐笔成交数据', '逐筆成交數據'],
  'Real-time trade execution data pushed from server': ['实时推送的成交记录数据。', '即時推送的成交記錄數據。'],
  'Trade records for HK stocks, US stocks, and cryptocurrencies': ['港股、美股和加密货币的成交记录。', '港股、美股和加密貨幣的成交記錄。'],
  'An array containing one trade.': ['每条消息的成交数组包含一笔成交。', '每則訊息的成交陣列包含一筆成交。'],
  'Trade ID': ['成交 ID。', '成交 ID。'],
  'Trade execution price': ['成交价格。', '成交價格。'],
  'Trade quantity': ['成交数量。', '成交數量。'],
  'Trade side, when available': ['成交方向，有数据时返回。', '成交方向，有數據時回傳。'],
  'US extended trading session': ['美股延长交易时段。', '美股延長交易時段。'],
  'Trade ID; returned for Hong Kong futures': ['成交 ID；香港期货返回。', '成交 ID；香港期貨返回。'],
  'Change in open interest; returned for China futures when available': ['持仓量变化；中国期货有数据时返回。', '未平倉量變化；中國期貨有數據時返回。'],
  'Position effect; returned for China futures when available': ['开平仓类型；中国期货有数据时返回。', '開平倉類型；中國期貨有數據時返回。'],
  'Send a ping command to check the WebSocket connection. The server replies with pong and a Unix timestamp in milliseconds.': ['发送 ping 命令检查 WebSocket 连接。服务端返回 pong 和毫秒级 Unix 时间戳。', '傳送 ping 命令檢查 WebSocket 連線。伺服器回傳 pong 和毫秒級 Unix 時間戳。'],
  'Ping Request': ['Ping 请求', 'Ping 請求'],
  'Send ping to check connection': ['发送 ping 检查连接状态。', '傳送 ping 檢查連線狀態。'],
  'Ping command (fixed value)': ['Ping 命令，固定值。', 'Ping 命令，固定值。'],
  'Pong Response': ['Pong 响应', 'Pong 回應'],
  'Server response to ping': ['服务端对 ping 的响应。', '服務端對 ping 的回應。'],
  'Pong response': ['Pong 响应。', 'Pong 回應。'],
  'Response code': ['响应码。', '回應碼。'],
  'Response message': ['响应消息。', '回應訊息。'],
  'Server timestamp in milliseconds': ['服务端时间戳，单位为毫秒。', '服務端時間戳，單位為毫秒。'],
  'Full-market A-share ticker subscription; negotiate permessage-deflate during the WebSocket handshake': ['A 股全量行情订阅；建立 WebSocket 连接时须协商 permessage-deflate 压缩。', 'A 股全量行情訂閱；建立 WebSocket 連線時須協商 permessage-deflate 壓縮。'],
  'Full-market Hong Kong stock ticker subscription; negotiate permessage-deflate during the WebSocket handshake': ['港股全量行情订阅；建立 WebSocket 连接时须协商 permessage-deflate 压缩。', '港股全量行情訂閱；建立 WebSocket 連線時須協商 permessage-deflate 壓縮。'],
  'Full-market US stock ticker subscription; negotiate permessage-deflate during the WebSocket handshake': ['美股全量行情订阅；建立 WebSocket 连接时须协商 permessage-deflate 压缩。', '美股全量行情訂閱；建立 WebSocket 連線時須協商 permessage-deflate 壓縮。'],
  'Subscribe/Unsubscribe to A-share Full-Market Ticker': ['订阅或取消订阅 A 股全量行情', '訂閱或取消訂閱 A 股全量行情'],
  'Subscribe/Unsubscribe to Hong Kong stock Full-Market Ticker': ['订阅或取消订阅港股全量行情', '訂閱或取消訂閱港股全量行情'],
  'Subscribe/Unsubscribe to US stock Full-Market Ticker': ['订阅或取消订阅美股全量行情', '訂閱或取消訂閱美股全量行情'],
  'Subscribe or unsubscribe to ticker updates for all A-share symbols; permessage-deflate is required': ['订阅或取消订阅全部 A 股标的的行情更新；连接必须启用 permessage-deflate。', '訂閱或取消訂閱全部 A 股標的的行情更新；連線必須啟用 permessage-deflate。'],
  'Subscribe or unsubscribe to ticker updates for all Hong Kong stock symbols; permessage-deflate is required': ['订阅或取消订阅全部港股标的的行情更新；连接必须启用 permessage-deflate。', '訂閱或取消訂閱全部港股標的的行情更新；連線必須啟用 permessage-deflate。'],
  'Subscribe or unsubscribe to ticker updates for all US stock symbols; permessage-deflate is required': ['订阅或取消订阅全部美股标的的行情更新；连接必须启用 permessage-deflate。', '訂閱或取消訂閱全部美股標的的行情更新；連線必須啟用 permessage-deflate。'],
  'Full-market universe to subscribe or unsubscribe': ['要订阅或取消订阅的全市场标识。', '要訂閱或取消訂閱的全市場標識。'],
  'Ticker channel for full-market updates': ['全量行情固定使用 ticker 频道。', '全量行情固定使用 ticker 頻道。'],
  'Initial snapshot and subsequent ticker updates are sent as arrays of up to 500 messages': ['初始快照和后续行情更新均以数组分批发送，每批最多 500 条消息。', '初始快照和後續行情更新均以陣列分批傳送，每批最多 500 條訊息。'],
  'A-share Full-Market Ticker Batch': ['A 股全量行情批次', 'A 股全量行情批次'],
  'Hong Kong stock Full-Market Ticker Batch': ['港股全量行情批次', '港股全量行情批次'],
  'US stock Full-Market Ticker Batch': ['美股全量行情批次', '美股全量行情批次'],
  'Subscription acknowledgement': ['订阅与取消订阅回执', '訂閱與取消訂閱回執'],
  'Confirms the channel and symbols added to or removed from a subscription.': ['确认本次订阅或退订的频道和产品代码。', '確認本次訂閱或取消訂閱的頻道和產品代碼。'],
  'Symbols added to or removed from the subscription.': ['订阅成功或已退订的产品代码。', '訂閱成功或已取消訂閱的產品代碼。'],
  'Symbols that failed in a partially successful subscription': ['部分订阅成功时，列出订阅失败的代码。', '部分訂閱成功時，列出訂閱失敗的代碼。'],
  'Order book update time in Unix milliseconds.': ['盘口更新时间，Unix 毫秒时间戳。', '盤口更新時間，Unix 毫秒時間戳。'],
};

function localize(value, languageIndex) {
  if (Array.isArray(value)) return value.map(child => localize(child, languageIndex));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, child]) => {
    if (['title', 'summary', 'description'].includes(key) && typeof child === 'string') {
      if (!translations[child]) throw new Error(`Missing AsyncAPI translation: ${child}`);
      return [key, translations[child][languageIndex]];
    }
    return [key, localize(child, languageIndex)];
  }));
}

for (const [language, index, filename] of [
  ['zh-Hans', 0, 'asyncapi.json'],
  ['zh-Hant', 1, 'asyncapi.zh-Hant.json'],
]) {
  fs.writeFileSync(filename, `${JSON.stringify(localize(base, index), null, 2)}\n`);
  console.log(`${filename}: ${language}`);
}
fs.writeFileSync('asyncapi.en.json', `${JSON.stringify(base, null, 2)}\n`);
console.log('asyncapi.en.json: en');
