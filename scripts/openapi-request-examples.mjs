// Keep the first request on each page usable with minimal input.
const optionSymbol = 'NVDA270104C00132000';
const historicalOption = { symbol: 'SPY261222C00725000', type: 'options' };
const filteredOptionSearch = {
  label: 'NVDA · 2027-01-04 · 132 C',
  query: { symbol: 'NVDA', expiration_date: '2027-01-04', strike_price: '132', contract_type: 'call' },
};
const requestsByRoute = {
  '/v1/symbols/available': [
    { label: 'HK · stock', query: { market: 'HK', type: 'stock', limit: 3 } },
    { label: 'HK · offset=3', query: { market: 'HK', type: 'stock', limit: 3, offset: 3 } },
    { label: 'GLOBAL · forex', query: { market: 'GLOBAL', type: 'forex', limit: 3 } },
    { label: 'US · options', query: { market: 'US', type: 'options', limit: 3 } },
    { label: 'CME · equity', query: { market: 'US', type: 'futures', exchange: 'CME', category: 'equity', limit: 3 } },
  ],
  '/v1/market/ticker': [
    { label: '700.HK · AAPL.US', query: { symbols: '700.HK,AAPL.US' } },
    { label: 'EURUSD', query: { symbols: 'EURUSD' } },
    { label: 'BTCUSDT · ETHUSDT', query: { symbols: 'BTCUSDT,ETHUSDT', type: 'crypto' } },
  ],
  '/v1/market/depth': [
    { label: '700.HK', query: { symbol: '700.HK' } },
    { label: 'BTCUSDT', query: { symbol: 'BTCUSDT', type: 'crypto' } },
    { label: 'ESH7', query: { symbol: 'ESH7', type: 'futures' } },
    { label: optionSymbol, query: { symbol: optionSymbol, type: 'options' } },
  ],
  '/v1/market/kline': [
    { label: '700.HK · 1h', query: { symbol: '700.HK', interval: '1h' } },
    { label: '700.HK · 2026-03-12', query: { symbol: '700.HK', interval: '1h', start_time: 1773291600000, end_time: 1773298799999 } },
    { label: 'BTCUSDT · 1d', query: { symbol: 'BTCUSDT', interval: '1d', limit: 30 } },
  ],
  '/v1/market/kline/latest': [
    { label: 'AAPL.US · 00700.HK', query: { symbols: 'AAPL.US,00700.HK', interval: '3m' } },
    { label: 'EURUSD · 1h', query: { symbols: 'EURUSD', interval: '1h' } },
    { label: 'SPX · NDX · 1d', query: { symbols: 'SPX,NDX', interval: '1d', type: 'indices' } },
  ],
  '/v1/market/trades': [
    { label: '700.HK · limit=3', query: { symbol: '700.HK', limit: 3 } },
    { label: 'TL8888 · 2026-12-11', query: { symbol: 'TL8888', type: 'futures', date: '20261211', limit: 1 } },
    { label: 'SPY · 2026-12-22', query: { ...historicalOption, date: '20261222', limit: 3 } },
    {
      label: 'ESZ6 · start_time + end_time',
      query: { symbol: 'ESZ6', type: 'futures', start_time: 1796394607000, end_time: 1796394667000, limit: 25 },
    },
  ],
  '/v1/market/options/contracts': [filteredOptionSearch],
  '/v1/market/options/snapshot/chain': [
    { label: 'symbol=NVDA', query: { symbol: 'NVDA' } },
    filteredOptionSearch,
  ],
  '/v1/market/options/snapshot': [
    { label: 'NVDA · SPY', query: { symbols: `${optionSymbol},SPY270219P00680000` } },
  ],
};

export function addRequestExamples(spec) {
  for (const [route, { get }] of Object.entries(spec.paths)) {
    if (!get) continue;
    const parameters = (get.parameters ?? [])
      .map(parameter => parameter.$ref ? spec.components.parameters[parameter.$ref.split('/').at(-1)] : parameter);
    const requests = requestsByRoute[route];
    if (requests) {
      const queryNames = new Set(parameters.filter(parameter => parameter.in === 'query').map(parameter => parameter.name));
      const samples = requests.map(({ label, query }) => {
        for (const name of Object.keys(query)) {
          if (!queryNames.has(name)) throw new Error(`${route}: unknown query parameter ${name} in the request sample`);
        }
        const url = new URL(route, spec.servers[0].url);
        url.search = new URLSearchParams(query).toString().replaceAll('%2C', ',');
        const source = [
          `curl --url '${url.href}'`,
          "--header 'X-API-Key: <YOUR_API_KEY>'",
        ].join(' \\\n  ');
        // Group every labeled request in the same cURL example menu.
        return { lang: 'bash', label, source };
      });
      get['x-codeSamples'] = [...samples, ...(get['x-codeSamples'] ?? [])];
      continue;
    }

    const required = parameters.filter(parameter => parameter.required);
    if (!required.length && route !== '/v1/connections/subscriptions') continue;

    let pathname = route;
    const query = new URLSearchParams();
    const options = [];
    for (const parameter of required) {
      const value = parameter.example ?? parameter.schema?.examples?.[0] ?? parameter.schema?.example;
      if (value == null) throw new Error(`${route}: missing request example for ${parameter.name}`);
      if (parameter.in === 'query') query.set(parameter.name, value);
      if (parameter.in === 'path') pathname = pathname.replace(`{${parameter.name}}`, encodeURIComponent(value));
      if (parameter.in === 'header') {
        if (parameter.name.toLowerCase() === 'accept-encoding') options.push('--compressed');
        options.push(`--header '${parameter.name}: ${value}'`);
      }
    }

    const url = new URL(pathname, spec.servers[0].url);
    url.search = query.toString();
    const source = [
      `curl --url '${url.href}'`,
      ...options,
      route === '/v1/connections/subscriptions'
        ? "--header 'X-API-Key: <YOUR_API_KEY>'"
        : '--header "X-API-Key: $TICKDB_API_KEY"',
    ].join(' \\\n  ');
    get['x-codeSamples'] = [{ lang: 'console', source }, ...(get['x-codeSamples'] ?? [])];
  }
}
