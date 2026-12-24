# AI Assistant — Telegram Business Bot

Node.js webhook service that replies to Telegram Business messages with Cohere.

## Environment variables

- `TELEGRAM_BOT_TOKEN`: token from BotFather. Keep it private.
- `COHERE_API_KEY`: API key from Cohere. Keep it private.
- `PUBLIC_URL`: deployed Render URL, with no trailing slash.
- `WEBHOOK_SECRET`: optional Telegram webhook secret.
- `COHERE_MODEL`: optional Cohere model; defaults to `command-a-03-2025`.

## Deploy

1. Create a Render Web Service from this GitHub repository.
2. Add the environment variables above in Render.
3. Deploy. The app registers its Telegram webhook on startup.
4. Enable Business Mode for the bot in BotFather.
5. In Telegram Business settings, connect the bot and grant permission to reply to the chats you choose.

The bot handles incoming Telegram Business text messages that include a business connection ID. It does not reply to ordinary bot DMs.
