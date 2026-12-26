# voice-translator

A private Telegram bot for chatting across languages with voice notes. Your chats stay on WhatsApp.

## Use
1. Forward or share a WhatsApp voice note to the bot. You get it as text in your language.
2. **Reply to that message** with your own voice note.
3. The bot sends it back spoken in their language. Share it to WhatsApp.

## Setup
Add these under Settings → Secrets and variables → Actions.

| Secret | Where to get it |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Telegram, message @BotFather, send `/newbot` |
| `GROQ_API_KEY` | Groq console |
| `INWORLD_API_KEY` | Inworld portal, the Base64 key, with write access |
| `CLOUDFLARE_API_TOKEN` | Cloudflare, "Edit Cloudflare Workers" token |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard |
| `ALLOWED_USER_ID` | Deploy once, message the bot, it tells you the number |
| `INWORLD_VOICE_ID` | Optional: the cloned voice (below) |

Optional **variable** `MY_LANGUAGE` (default `English`).

Then run Actions → Deploy.

## His own voice
Clone it once in the Inworld portal (record or upload 10–30 seconds), copy the voice ID into `INWORLD_VOICE_ID`, and deploy again. Without it a stock voice is used.

## Scope
Voice notes only. No calls, accounts or chat history.
