import { TAG, transcribe, translate, speak } from './lib.js';

async function tg(env, method, body) {
  const form = body instanceof FormData;
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: form ? undefined : { 'Content-Type': 'application/json' },
    body: form ? body : JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`Telegram ${method} failed: ${data.description}`);
  return data.result;
}

function audioOf(msg) {
  if (msg.voice) return { id: msg.voice.file_id, name: 'voice.ogg' };
  const file = msg.audio || msg.document;
  if (!file) return null;
  const name = (file.file_name || 'audio.ogg').replace(/\.opus$/i, '.ogg');
  const isAudio = file.mime_type?.startsWith('audio/') || /\.(ogg|mp3|m4a|wav|webm|flac)$/i.test(name);
  return isAudio ? { id: file.file_id, name } : null;
}

export async function handle(env, msg) {
  const chat_id = msg.chat.id;
  const say = (text) => tg(env, 'sendMessage', { chat_id, text, reply_parameters: { message_id: msg.message_id } });

  if (!env.ALLOWED_USER_ID) return say(`Setup: add ${msg.from.id} as the ALLOWED_USER_ID secret in Cloudflare, then send that again.`);
  if (String(msg.from.id) !== String(env.ALLOWED_USER_ID).trim()) return say('This bot is private.');

  const audio = audioOf(msg);
  if (!audio) {
    return say('Forward me a voice note and I will translate it.\nTo answer, reply to my translation with your own voice note.');
  }

  try {
    await tg(env, 'sendChatAction', { chat_id, action: 'typing' });
    const { file_path } = await tg(env, 'getFile', { file_id: audio.id });
    const res = await fetch(`https://api.telegram.org/file/bot${env.TELEGRAM_BOT_TOKEN}/${file_path}`);
    if (!res.ok) throw new Error('I could not download that voice note.');
    const heard = await transcribe(env, await res.arrayBuffer(), audio.name);

    const target = msg.reply_to_message?.text?.match(TAG);
    if (!target) {
      // Incoming: their language -> his language, as text.
      const out = await translate(env, heard.text, env.MY_LANGUAGE || 'English');
      return say(`🌍 ${out.source_language} [${out.source_code}]\n\n${out.translation}\n\n↩️ Reply to this message with a voice note to answer.`);
    }

    // Outgoing: his language -> their language, as speech.
    const [, language, code] = target;
    const out = await translate(env, heard.text, language);
    const voice = await speak(env, out.translation, code);
    const form = new FormData();
    form.append('chat_id', String(chat_id));
    form.append('voice', new Blob([voice], { type: 'audio/ogg' }), 'reply.ogg');
    await tg(env, 'sendVoice', form);
    return say(`You said: ${heard.text}\n\nIn ${language}: ${out.translation}`);
  } catch (error) {
    console.error(error);
    return say(`Sorry, that didn't work. ${error.message}`);
  }
}

export async function webhookSecret(token) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Buffer.from(hash).toString('hex');
}

// Opened once in a browser after the keys are added: tests them, then connects Telegram.
export async function setup(env, url) {
  const missing = ['TELEGRAM_BOT_TOKEN', 'GROQ_API_KEY', 'INWORLD_API_KEY'].filter((n) => !env[n]);
  if (missing.length) return `Missing secrets: ${missing.join(', ')}`;
  try {
    const info = await tg(env, 'getWebhookInfo', {});
    if (info.url === url) return 'Already connected.';
    const audio = await speak(env, 'Bonjour, est-ce que tu es libre demain ?', 'fr');
    const heard = await transcribe(env, audio, 'check.ogg');
    const out = await translate(env, heard.text, env.MY_LANGUAGE || 'English');
    const secret_token = await webhookSecret(env.TELEGRAM_BOT_TOKEN);
    await tg(env, 'setWebhook', { url, secret_token, allowed_updates: ['message'] });
    return `Connected. Test heard "${heard.text}" and translated it to "${out.translation}".`;
  } catch (error) {
    return `Not connected. ${error.message}`;
  }
}

export default {
  async fetch(request, env, ctx) {
    const { origin, pathname } = new URL(request.url);
    if (pathname === '/setup') return new Response(await setup(env, origin));
    if (request.method !== 'POST') return new Response('voice-translator is running');
    const secret = request.headers.get('X-Telegram-Bot-Api-Secret-Token');
    if (secret !== await webhookSecret(env.TELEGRAM_BOT_TOKEN)) return new Response('forbidden', { status: 403 });
    const { message } = await request.json();
    // Answer Telegram at once so it doesn't resend while we work.
    if (message?.from) ctx.waitUntil(handle(env, message).catch(console.error));
    return new Response('ok');
  },
};
