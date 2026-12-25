// Mintlify groups samples by language. Keep each language unique per operation.
const futuresRequests = {
  '/v1/symbols/available': { market: 'US', type: 'futures', exchange: 'CME', category: 'equity', limit: 3, offset: 0 },
  '/v1/market/ticker': { symbols: 'ESH7,CLG7,GCG7,ZNH7', type: 'futures' },
  '/v1/market/depth': { symbol: 'ESH7', type: 'futures' },
  '/v1/market/kline': { symbol: 'ESH7', type: 'futures', interval: '1m', adjust: 'none', limit: 3 },
  '/v1/market/kline/latest': { symbols: 'ESH7', type: 'futures', interval: '1m' },
  '/v1/market/trades': [
    {
      lang: 'console', label: 'ESZ6 · start_time + end_time',
      query: {
        symbol: 'ESZ6',
        type: 'futures',
        start_time: '2026-12-04T14:30:07Z',
        end_time: '2026-12-04T14:31:07Z',
        limit: 25,
      },
    },
    {
      lang: 'bash', label: 'TL8888 · date',
      query: { symbol: 'TL8888', type: 'futures', date: '20261211', limit: 1 },
    },
  ],
};

export function addRequestExamples(spec) {
  for (const [route, { get }] of Object.entries(spec.paths)) {
    if (!get) continue;
    const parameters = (get.parameters ?? [])
      .map(parameter => parameter.$ref ? spec.components.parameters[parameter.$ref.split('/').at(-1)] : parameter);
    const futures = futuresRequests[route];
    if (futures) {
      const queryNames = new Set(parameters.filter(parameter => parameter.in === 'query').map(parameter => parameter.name));
      const requests = Array.isArray(futures) ? futures : [{ lang: 'console', label: 'type=futures', query: futures }];
      const samples = requests.map(({ lang, label, query }) => {
        for (const name of Object.keys(query)) {
          if (!queryNames.has(name)) throw new Error(`${route}: unknown query parameter ${name} in the futures sample`);
        }
        const url = new URL(route, spec.servers[0].url);
        url.search = new URLSearchParams(query).toString();
        const source = [
          `curl --url '${url.href}'`,
          "--header 'X-API-Key: <YOUR_API_KEY>'",
        ].join(' \\\n  ');
        return { lang, label, source };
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
