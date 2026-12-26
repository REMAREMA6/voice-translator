# voice-translator

A private Telegram bot for chatting across languages with voice notes. Your chats stay on WhatsApp.

## Use
1. Forward or share a WhatsApp voice note to the bot. You get it as text in your language.
2. **Reply to that message** with your own voice note.
3. The bot sends it back spoken in their language. Share it to WhatsApp.

## Setup
The bot runs on a Cloudflare Worker. In Cloudflare, open Workers & Pages → voice-translator → Settings → Variables and Secrets, and add these as **Secret**:

| Name | Where to get it |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Telegram, message @BotFather, send `/newbot` |
| `GROQ_API_KEY` | Groq console |
| `INWORLD_API_KEY` | Inworld portal, the Base64 key, with write access |
| `ALLOWED_USER_ID` | Message the bot once, it tells you the number |
| `INWORLD_VOICE_ID` | Optional: the cloned voice (below) |
| `MY_LANGUAGE` | Optional, default `English` |

Then open `https://<worker address>/setup` once. It tests the keys and connects Telegram.

## His own voice
Clone it once in the Inworld portal (record or upload 10–30 seconds), and copy the voice ID into `INWORLD_VOICE_ID`. Without it a stock voice is used.

## Scope
Voice notes only. No calls, accounts or chat history.
