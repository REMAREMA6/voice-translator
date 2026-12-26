import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../src/index.js';

const env = { TELEGRAM_BOT_TOKEN: 't', GROQ_API_KEY: 'g', INWORLD_API_KEY: 'i', ALLOWED_USER_ID: '7' };
const base = { message_id: 1, chat: { id: 7 }, from: { id: 7 } };

// Stand-ins for the three services; records what the bot sends.
function stub() {
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ url, init });
    const json = (d) => new Response(JSON.stringify(d));
    if (url.includes('/file/bot')) return new Response('audio');
    if (url.endsWith('/getFile')) return json({ ok: true, result: { file_path: 'a.ogg' } });
    if (url.includes('telegram')) return json({ ok: true, result: {} });
    if (url.includes('transcriptions')) return json({ text: 'Bonjour', language: 'french' });
    if (url.includes('chat/completions')) return json({ choices: [{ message: { content: JSON.stringify({ source_language: 'French', source_code: 'fr', translation: 'Hello' }) } }] });
    return json({ audioContent: Buffer.from('speech').toString('base64') });
  };
  return calls;
}
const sent = (calls) => calls.filter((c) => c.url.endsWith('/sendMessage')).map((c) => JSON.parse(c.init.body).text);

test('incoming voice note becomes tagged text', async () => {
  const calls = stub();
  await handle(env, { ...base, voice: { file_id: 'f' } });
  assert.match(sent(calls)[0], /^🌍 French \[fr\]\n\nHello/);
  assert.ok(!calls.some((c) => c.url.includes('inworld')));
});

test('reply to a translation becomes speech in that language', async () => {
  const calls = stub();
  await handle(env, { ...base, voice: { file_id: 'f' }, reply_to_message: { text: '🌍 French [fr]\n\nHello' } });
  const tts = calls.find((c) => c.url.includes('inworld'));
  assert.equal(JSON.parse(tts.init.body).language, 'fr');
  assert.ok(calls.some((c) => c.url.endsWith('/sendVoice')));
});

test('without an Inworld key nothing is spoken', async () => {
  const calls = stub();
  await handle({ ...env, INWORLD_API_KEY: undefined }, { ...base, voice: { file_id: 'f' }, reply_to_message: { text: '🌍 French [fr]\n\nHello' } });
  assert.ok(!calls.some((c) => c.url.includes('inworld')));
  assert.doesNotMatch(sent(calls)[0], /Reply to this/);
});

test('strangers are refused before any paid call', async () => {
  const calls = stub();
  await handle(env, { ...base, from: { id: 8 }, voice: { file_id: 'f' } });
  assert.deepEqual(sent(calls), ['This bot is private.']);
  assert.equal(calls.length, 1);
});
