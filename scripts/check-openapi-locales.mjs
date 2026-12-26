import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { addRequestExamples } from './openapi-request-examples.mjs';

const specs = {
  'zh-Hans': 'openapi.yaml',
  'zh-Hant': 'openapi.zh-Hant.yaml',
  en: 'openapi.en.yaml',
};
const parsed = Object.fromEntries(Object.entries(specs).map(([lang, file]) => [
  lang, YAML.parse(fs.readFileSync(file, 'utf8'), { intAsBigInt: true }),
]));
const base = YAML.parse(fs.readFileSync('openapi.base.yaml', 'utf8'), { intAsBigInt: true });
addRequestExamples(base);

function withoutDisplayText(value) {
  if (Array.isArray(value)) return value.map(withoutDisplayText);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value)
      .filter(([key]) => !['title', 'summary', 'description'].includes(key))
      .map(([key, child]) => [key, withoutDisplayText(child)]));
  }
  return value;
}

function filesUnder(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const filename = path.join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(filename) : /\.mdx?$/.test(filename) ? [filename] : [];
  });
}

function checkDisplayLanguage(value, lang, location = '') {
  if (Array.isArray(value)) return value.forEach((child, index) => checkDisplayLanguage(child, lang, `${location}/${index}`));
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (typeof child === 'string' && ['summary', 'description'].includes(key)) {
      const containsChinese = /[\u4e00-\u9fff]/.test(child);
      if (lang === 'en') assert.ok(!containsChinese, `Chinese text in ${lang}${location}/${key}`);
      else assert.ok(containsChinese || !/[A-Za-z]/.test(child), `English-only text in ${lang}${location}/${key}`);
    }
    checkDisplayLanguage(child, lang, `${location}/${key}`);
  }
}

function requestQueries(operation) {
  return operation['x-codeSamples'].map(sample => new URL(sample.source.match(/--url '([^']+)'/)[1]).searchParams);
}

function checkFirstRequests(spec) {
  const get = path => spec.paths['/v1/' + path].get;
  const media = path => get(path).responses[200].content['application/json'];
  const first = path => requestQueries(get(path))[0];
  for (const path of ['market/ticker', 'market/kline/latest']) {
    const result = media(path).schema.properties.data.example;
    assert.deepEqual(first(path).get('symbols').split(','), result.map(item => item.symbol), path);
    if (path.endsWith('/latest')) assert.ok(result.every(item => item.interval === first(path).get('interval')));
  }
  const kline = media('market/kline').schema.properties.data.properties;
  for (const key of ['symbol', 'interval']) assert.equal(first('market/kline').get(key), kline[key].example);
  const product = Object.values(media('symbols/available').examples)[0].value.data.products[0];
  for (const key of ['market', 'type']) assert.equal(first('symbols/available').get(key), product[key]);
  const trades = first('market/trades');
  const recent = Object.values(media('market/trades').examples)[0].value.data;
  assert.equal(trades.get('symbol'), recent.symbol);
  for (const key of ['date', 'start_time', 'end_time']) assert.ok(!trades.has(key));
  assert.ok(recent.trades.length > 0 && recent.trades.length <= Number(trades.get('limit')));
  for (const path of ['market/options/contracts', 'market/options/snapshot/chain']) {
    const queries = requestQueries(get(path));
    const row = Object.values(media(path).examples)[0].value.data;
    const details = row.products?.[0] ?? row.results[0].details;
    if (path.endsWith('/chain')) {
      assert.deepEqual([...queries[0]], [['symbol', details.underlying_symbol]]);
    }
    const filtered = queries.at(-1);
    assert.equal(filtered.get('symbol'), details.underlying_symbol);
    for (const key of ['expiration_date', 'strike_price', 'contract_type']) {
      assert.equal(filtered.get(key), String(details[key]), path + ' ' + key);
    }
  }
}

function checkOptionContract(spec) {
  const operation = route => spec.paths['/v1/market/options/' + route].get;
  const parameters = route => new Map(operation(route).parameters.map(p => {
    const param = p.$ref ? spec.components.parameters[p.$ref.split('/').at(-1)] : p;
    return [param.name, param];
  }));
  for (const [route, max] of [['contracts', 1000n], ['snapshot/chain', 250n]]) {
    const params = parameters(route);
    assert.equal(params.get('symbol').required, true);
    assert.ok(!params.has('underlying_symbol'));
    assert.ok(!params.has('symbols') && !params.has('contract_symbol'));
    assert.equal(params.get('limit').schema.default, 100n);
    assert.equal(params.get('limit').schema.maximum, max);
    if (route === 'contracts') assert.equal(params.get('offset').schema.maximum, 20000n);
    else assert.ok(params.has('cursor') && !params.has('expired') && !params.has('offset'));
  }

  const params = parameters('snapshot');
  assert.deepEqual([...params.keys()], ['symbols']);
  const symbols = params.get('symbols');
  assert.equal(symbols.required, true);
  assert.equal(symbols.style, 'form');
  assert.equal(symbols.explode, false);
  assert.equal(symbols.schema.type, 'array');
  assert.equal(symbols.schema.minItems, 1n);
  assert.equal(symbols.schema.maxItems, 50n);
  assert.ok(!symbols.schema.uniqueItems, 'Repeated contract codes are accepted');

  const op = operation('snapshot');
  for (const [status, expected] of Object.entries({ 400: '2001', 404: '2002', 429: 3001n, 503: 5004n })) {
    const response = spec.components.responses[op.responses[status].$ref.split('/').at(-1)];
    const media = response.content['application/json'];
    assert.equal(media.example.code, expected);
    assert.equal(media.schema.properties.code.const, expected);
    if (status === '429') assert.equal(response.headers['Retry-After'].example, media.example.data.retry_after);
  }
  const { schema, examples } = op.responses[200].content['application/json'];
  const ref = '#/components/schemas/OptionSnapshot';
  assert.equal(schema.properties.data.type, 'array');
  assert.equal(schema.properties.data.items.$ref, ref);
  assert.equal(schema.properties.data.minItems, 1n);
  assert.equal(schema.properties.data.maxItems, 50n);
  assert.ok(!schema.properties.data.oneOf);
  assert.equal(schema.properties.unavailable_symbols.items.type, 'string');
  assert.ok(!schema.required?.includes('unavailable_symbols'));
  const [common, extra] = spec.components.schemas.OptionChainData.properties.results.items.allOf;
  assert.equal(common.$ref, ref);
  const fields = spec.components.schemas.OptionSnapshot.properties;
  const contract = spec.components.schemas.OptionContractsData.properties.products.items.properties;
  assert.equal(contract.underlying_symbol.type, 'string');
  assert.equal(fields.details.properties.underlying_symbol.type, 'string');
  const chainDay = extra.properties.day;
  for (const field of ['vwap', 'timestamp', 'timestamp_ns']) {
    assert.ok(!(field in fields.day.properties), 'Chain-only field in option snapshot: ' + field);
    assert.ok(!chainDay.required?.includes(field));
  }
  assert.ok(chainDay.properties.vwap.type.includes('number'));
  for (const group of [chainDay, fields.last_quote, fields.last_trade]) {
    assert.equal(group.properties.timestamp.type, 'integer');
    assert.equal(group.properties.timestamp_ns.type, 'string');
  }
  assert.equal(fields.fair_market_value_timestamp_ns.type, 'string');
  assert.ok([fields.last_quote.properties.midpoint.type].flat().includes('number'));
  const depthOp = spec.paths['/v1/market/depth'].get;
  const depth = depthOp.responses[200].content['application/json'];
  assert.equal(depth.schema.properties.data.properties.midpoint.type, 'string');
  assert.equal(depth.examples.usOptions.value.data.midpoint, '0.845');
  const books = Object.values(depth.examples).map(example => example.value.data);
  assert.equal(books[0].symbol, depthOp.parameters.find(p => p.name === 'symbol').schema.default);
  assert.equal(books[0].type, 'stock');
  assert.equal(new Set(books.map(book => book.type)).size, 4);
  assert.ok(books.every(book => book.type === 'options' || !('midpoint' in book)));
  const depthQueries = requestQueries(depthOp);
  assert.equal(depthQueries[0].get('symbol'), books[0].symbol);
  for (const query of depthQueries) {
    assert.ok(books.some(book => book.symbol === query.get('symbol') &&
      (!query.has('type') || book.type === query.get('type'))), 'Depth sample has no matching response');
  }
  const catalog = spec.paths['/v1/symbols/available'].get.responses[200].content['application/json'];
  assert.ok(Object.keys(catalog.examples).length >= 13);
  assert.ok(Object.values(catalog.examples).every(item => item.value.data.products.length === 1));

  const queries = requestQueries(op);
  assert.equal(queries.length, 1);
  assert.deepEqual([...queries[0]], [['symbols', symbols.schema.example.join(',')]]);
  assert.deepEqual(Object.keys(examples), ['snapshots']);
  const result = examples.snapshots.value;
  assert.equal(result.code, 0n);
  assert.ok(Array.isArray(result.data) && result.data.length > 0);
  assert.deepEqual(result.data.map(row => row.details.symbol), symbols.schema.example);
  assert.ok(!('unavailable_symbols' in result));

  const optionData = (route, key) => operation(route).responses[200].content['application/json'].examples[key].value.data;
  const directory = optionData('contracts', 'contracts');
  const chain = optionData('snapshot/chain', 'chain');
  assert.deepEqual(Object.keys(directory.products[0]).sort(), Object.keys(contract).sort());
  assert.equal(directory.pagination.count, BigInt(directory.products.length));
  assert.equal(chain.results[0].details.symbol, directory.products[0].symbol);
  assert.equal(typeof chain.next_cursor, 'string');
  function checkSnapshotExample(row, extraDayFields = {}) {
    const label = row.details.symbol + ' snapshot example';
    assert.ok(row.details.symbol && row.details.underlying_symbol, label);
    for (const group of ['details', 'day', 'last_quote', 'last_trade', 'greeks']) {
      const keys = Object.keys(fields[group].properties);
      if (group === 'day') keys.push(...Object.keys(extraDayFields));
      assert.deepEqual(Object.keys(row[group]).sort(), keys.sort(), label + ' ' + group);
    }
    for (const key of ['open_interest', 'implied_volatility', 'break_even_price']) {
      assert.ok(key in row, label + ' missing ' + key);
    }
    for (const group of [row, row.day, row.last_quote, row.last_trade]) {
      const key = group === row ? 'fair_market_value_timestamp' : 'timestamp';
      if (!(key in group || key + '_ns' in group)) continue;
      assert.match(group[key + '_ns'], /^\d+$/, label);
      assert.equal(group[key], BigInt(group[key + '_ns']) / 1000000n, label);
    }
  }
  for (const row of result.data) checkSnapshotExample(row);
  for (const row of chain.results) checkSnapshotExample(row, chainDay.properties);
}

function checkOptionExamples(lang) {
  for (const [name, route] of Object.entries({ contracts: 'contracts', snapshot: 'snapshot', chain: 'snapshot/chain' })) {
    const file = path.join(lang, 'rest', 'api_options_' + name + '.md');
    const text = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /\b(?:underlying_asset|change_to_break_even|timeframe|DELAYED|fmv|fmv_last_updated|sip_timestamp)\b|details\.ticker/, file);
    const operation = base.paths['/v1/market/options/' + route].get;
    const urls = [...text.matchAll(/\/v1\/market\/options\/(?:contracts|snapshot(?:\/chain)?)\?([^"'\s`]+)/g)];
    const queries = urls.map(([, query]) => [...new URLSearchParams(query)]);
    const samples = requestQueries(operation).map(query => [...query]);
    // The chain page also shows how to paginate after the interactive requests.
    assert.deepEqual(name === 'chain' ? queries.slice(0, samples.length) : queries, samples, file + ' request examples differ');
    assert.doesNotMatch(text, /^```json\b/m, file + ' duplicates the interactive response');
  }
}

checkFirstRequests(base);
checkOptionContract(base);
const canonical = withoutDisplayText(parsed['zh-Hans']);
assert.deepEqual(canonical, withoutDisplayText(base), 'Localized specs differ from the source API contract');
for (const [schemaName, schema] of Object.entries(base.components.schemas || {})) {
  for (const [fieldName, field] of Object.entries(schema.properties || {})) {
    if (/\p{Script=Han}/u.test(field.description || '')) {
      assert.equal(parsed['zh-Hans'].components.schemas[schemaName].properties[fieldName].description,
        field.description, `${schemaName}.${fieldName} changed meaning in the simplified-Chinese spec`);
    }
  }
}
for (const [lang, spec] of Object.entries(parsed)) {
  assert.deepEqual(withoutDisplayText(spec), canonical, `${lang} API contract differs`);
  assert.equal(spec.info.version, '1.0.4', `${lang} version differs`);
  checkDisplayLanguage(spec, lang);
  for (const [route, { get }] of Object.entries(spec.paths)) {
    for (const [status, response] of Object.entries(get?.responses ?? {})) {
      if (response.$ref || status.startsWith('2')) continue;
      assert.ok(response.description && response.description !== get.responses[200]?.description,
        `${lang} ${route} ${status} needs an error description distinct from HTTP 200`);
    }
  }
  checkOptionExamples(lang);
  const documented = new Set();
  for (const filename of filesUnder(path.join(lang, 'rest'))) {
    const text = fs.readFileSync(filename, 'utf8');
    const match = text.match(/^openapi: ["']?([^\s"']+\.ya?ml) (GET|POST|PUT|PATCH|DELETE) (\/v1\/[^\r\n"']+)/m);
    if (!match) continue;
    assert.equal(match[1], specs[lang], `${filename} references the wrong language`);
    assert.ok(spec.paths[match[3]]?.[match[2].toLowerCase()], `${filename} references a missing operation`);
    const operation = [match[2], match[3]].join(' ');
    assert.ok(!documented.has(operation), filename + ' duplicates ' + operation);
    const samples = spec.paths[match[3]][match[2].toLowerCase()]['x-codeSamples'] ?? [];
    const labeled = samples.filter(sample => sample.label && sample.source.startsWith('curl '));
    if (labeled.length) {
      assert.equal(new Set(labeled.map(s => s.lang)).size, 1, filename + ' splits cURL examples between menus');
      assert.equal(new Set(labeled.map(s => s.label)).size, labeled.length, filename + ' repeats an example label');
      const firstUrl = labeled[0].source.match(/--url '([^']+)'/)[1];
      const firstInPage = text.match(/https:\/\/api\.tickdb\.ai\/v1\/[^"'\s`]+/)?.[0];
      assert.equal(firstInPage, firstUrl, filename + ' first request differs from the interactive example');
    }
    documented.add(operation);
  }
  assert.equal(documented.size, Object.keys(spec.paths).length, `${lang} page count differs from path count`);
  console.log(`${lang}: ${documented.size} API pages and ${Object.keys(spec.paths).length} matching operations`);
}
