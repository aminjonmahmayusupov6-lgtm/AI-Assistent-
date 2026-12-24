# AI Assistant — Telegram Business Bot

Node.js webhook service that replies to Telegram Business messages with Google Gemini.

## Environment variables

- `TELEGRAM_BOT_TOKEN`: token from BotFather. Keep it private.
- `GEMINI_API_KEY`: Google AI Studio API key. Keep it private.
- `PUBLIC_URL`: deployed Render URL, for example `https://your-service.onrender.com` (no trailing slash).
- `WEBHOOK_SECRET`: optional webhook secret; Render Blueprint can generate one.
- `GEMINI_MODEL`: optional model name; defaults to `gemini-2.5-flash`.

## Deploy

1. Create a Render Web Service from this GitHub repository.
2. Add the environment variables above in Render.
3. Deploy. The app registers its Telegram webhook on startup.
4. In BotFather, enable Business Mode / Secretary Mode for the bot.
5. In Telegram Business settings, connect the bot and grant permission to reply to the chats you choose.

The bot only handles incoming Telegram Business text messages that include a business connection ID. It does not reply to ordinary bot DMs.
