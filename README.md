# voice-translator

A private Telegram bot for chatting across languages with voice notes. Your chats stay on WhatsApp.

## Use
Forward or share a WhatsApp voice note to the bot. You get it as text in your language.

## Setup
The bot runs on a Cloudflare Worker. In Cloudflare, open Workers & Pages → voice-translator → Settings → Variables and Secrets, and add these as **Secret**:

| Name | Where to get it |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Telegram, message @BotFather, send `/newbot` |
| `GROQ_API_KEY` | Groq console |
| `ALLOWED_USER_ID` | Message the bot once, it tells you the number |
| `MY_LANGUAGE` | Optional, default `English` |

Then open `https://<worker address>/setup` once. It tests the Groq key and connects Telegram.

## Later: speaking back
Off for now because it costs more. The code is kept: adding `INWORLD_API_KEY` (and optionally `INWORLD_VOICE_ID` for a cloned voice) lets him reply to a translation with a voice note and get it spoken in their language.

## Scope
Voice notes only. No calls, accounts or chat history.

## Address
The bot is served at `https://voice-translator-9nl.pages.dev`. That Cloudflare Pages project only runs `pages/_worker.js`, which passes each request to the `voice-translator` Worker through a service binding named `BOT`. Keys stay on the Worker.
