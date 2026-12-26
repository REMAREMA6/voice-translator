// Real check against Inworld and Groq, using the real keys.
import { speak, transcribe, translate } from '../src/lib.js';
const env = process.env;
const audio = await speak(env, 'Bonjour, est-ce que tu es libre demain ?', 'fr');
const heard = await transcribe(env, audio, 'check.ogg');
const out = await translate(env, heard.text, env.MY_LANGUAGE || 'English');
console.log('Heard:', heard.text);
console.log('Translated:', out.translation);
