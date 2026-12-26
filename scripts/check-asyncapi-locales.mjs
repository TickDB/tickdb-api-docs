import assert from 'node:assert/strict';
import fs from 'node:fs';

const files = {
  'zh-Hans': 'asyncapi.json',
  'zh-Hant': 'asyncapi.zh-Hant.json',
  en: 'asyncapi.en.json',
};
const base = JSON.parse(fs.readFileSync('asyncapi.base.json', 'utf8'));
const channels = Object.keys(base.channels);

function withoutDisplayText(value) {
  if (Array.isArray(value)) return value.map(withoutDisplayText);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value)
      .filter(([key]) => !['title', 'summary', 'description'].includes(key))
      .map(([key, child]) => [key, withoutDisplayText(child)]));
  }
  return value;
}

function checkLanguage(value, language, location = '') {
  if (Array.isArray(value)) return value.forEach((child, index) => checkLanguage(child, language, `${location}/${index}`));
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (['title', 'summary', 'description'].includes(key) && typeof child === 'string') {
      assert.ok(language === 'en' ? !/\p{Script=Han}/u.test(child) : /\p{Script=Han}/u.test(child),
        `${language}${location}/${key} is not localized`);
    }
    checkLanguage(child, language, `${location}/${key}`);
  }
}

function jsonFrames(content) {
  return [...content.matchAll(/^```json\r?\n([\s\S]+?)^```/gm)]
    .map(match => JSON.parse(match[1]));
}

// Keep the first Playground examples in sync with each channel's introductory examples.
function checkChannelExamples(messages, channel, page, content) {
  const frames = jsonFrames(content);
  const requests = messages.subscribeRequest.examples;
  const replies = messages.subscriptionAck.examples;
  const symbols = requests[0].payload.data.symbols;
  const examples = messages.subscribeRequest.payload.properties.data.properties.symbols.examples;
  assert.deepEqual(examples[0], symbols, page);
  assert.ok(examples.every(Array.isArray), page);
  if (channel !== 'ticker') {
    assert.ok(!examples.flat().some(symbol => ['EURUSD', 'XAUUSD', 'SPX'].includes(symbol)), page);
  }
  for (const [index, cmd] of ['subscribe', 'unsubscribe'].entries()) {
    const request = requests[index].payload;
    const reply = replies[index].payload;
    assert.equal(request.cmd, cmd, page);
    assert.equal(request.data.channel, channel, page);
    assert.deepEqual(request, frames.find(frame => frame.cmd === cmd && frame.code === undefined), page);
    assert.equal(reply.cmd, cmd, page);
    assert.equal(reply.code, 0, page);
    assert.equal(reply.data.channel, channel, page);
    assert.deepEqual(reply.data.symbols, request.data.symbols, page);
  }
  const update = messages[`${channel}Data`].examples[0].payload;
  assert.equal(update.cmd, channel, page);
  assert.ok(symbols.includes(update.data.symbol), page);
  assert.ok(!requests[1].payload.data.symbols.includes(update.data.symbol), page + ' shows an update for a removed symbol');
  assert.deepEqual(update, frames.find(frame => frame.cmd === channel && frame.data.symbol === update.data.symbol), page);
}

// Best practices demonstrates one depth subscription. All three channels
// keep their own request, acknowledgement and market update examples.
function checkOptionsExamples(spec, language) {
  const guide = `${language}/websocket/websocket_quickstart.md`;
  const frames = jsonFrames(fs.readFileSync(guide, 'utf8'));
  const optionRequest = frames.find(frame => frame.cmd === 'subscribe' && frame.data.type === 'options');
  const depthExamples = spec.channels.depth.messages.subscribeRequest.examples;
  assert.deepEqual(optionRequest, depthExamples.find(item => item.name === 'subscribe-us-options').payload,
    `${guide} differs from the depth example`);
  const ackSchema = spec.components.schemas.SubscriptionAcknowledgement;
  assert.ok(ackSchema.properties.data.properties.channel);
  for (const channel of ['ticker', 'depth', 'trade']) {
    const messages = spec.channels[channel].messages;
    const request = messages.subscribeRequest;
    const ack = messages.subscriptionAck;
    assert.equal(ack.payload.$ref, '#/components/schemas/SubscriptionAcknowledgement');
    const update = messages[`${channel}Data`].examples.find(item => item.name === 'us-options').payload;
    assert.ok(request.payload.properties.data.properties.type.enum.includes('options'));
    for (const cmd of ['subscribe', 'unsubscribe']) {
      const { payload } = request.examples.find(item => item.name === `${cmd}-us-options`);
      assert.equal(payload.cmd, cmd);
      assert.equal(payload.data.type, 'options');
      assert.equal(payload.data.channel, channel);
      assert.deepEqual(payload.data.symbols, [update.data.symbol]);
      const reply = ack.examples.find(item => item.name === `${cmd}-us-options-ack`).payload;
      assert.equal(reply.cmd, cmd);
      assert.equal(reply.code, 0);
      assert.equal(reply.data.channel, channel);
      assert.deepEqual(reply.data.symbols, payload.data.symbols);
    }
    assert.equal(update.cmd, channel);
    assert.equal(update.data.type, 'options');
    if (channel === 'depth') {
      assert.ok(!('midpoint' in update.data), 'Option midpoint is only available in HTTP depth');
      assert.ok(!('midpoint' in messages.depthData.payload.properties.data.properties));
    }
  }
}

for (const [language, filename] of Object.entries(files)) {
  const spec = JSON.parse(fs.readFileSync(filename, 'utf8'));
  assert.deepEqual(withoutDisplayText(spec), withoutDisplayText(base), `${filename} changes the protocol contract`);
  checkLanguage(spec, language);
  checkOptionsExamples(spec, language);
  assert.deepEqual(Object.keys(spec.channels), channels);
  for (const channel of channels) {
    const page = `${language}/websocket/${channel}.mdx`;
    const content = fs.readFileSync(page, 'utf8');
    assert.ok(content.includes(`asyncapi: "/${filename} ${channel}"`), `${page} references the wrong specification`);
    if (['ticker', 'depth', 'trade'].includes(channel)) {
      checkChannelExamples(spec.channels[channel].messages, channel, page, content);
    }
  }
  console.log(`${language}: ${channels.length} channels match the base contract`);
}
