# Plan

**Problem:** a friend copies, transcribes and translates WhatsApp voice notes by hand, both ways.

**Version 1:** a Telegram bot on a Cloudflare Worker.
- Hearing: Whisper on Groq
- Translating: a text model on Groq
- Speaking: Inworld TTS-2, optionally in his cloned voice

The reply's language comes from the message he replies to, so nothing is stored.

**Left out on purpose:** calls, accounts, history, a custom app, cloning inside the bot.

**Still to check:** his friends' languages with real voice notes, and how the reply appears when shared to WhatsApp.
