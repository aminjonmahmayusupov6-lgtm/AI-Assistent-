const express = require("express");

const app = express();
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3000;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const COHERE_API_KEY = process.env.COHERE_API_KEY;
const COHERE_MODEL = process.env.COHERE_MODEL || "command-a-03-2025";
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;
const PUBLIC_URL = process.env.PUBLIC_URL;

const telegramApi = (method) =>
  `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`;

async function telegram(method, body) {
  const response = await fetch(telegramApi(method), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok || !data.ok) {
    throw new Error(data.description || `Telegram API error: ${response.status}`);
  }
  return data.result;
}

async function askCohere(userText) {
  if (!COHERE_API_KEY) throw new Error("COHERE_API_KEY is not configured");

  const response = await fetch("https://api.cohere.com/v2/chat", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${COHERE_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: COHERE_MODEL,
      messages: [
        {
          role: "system",
          content: "Sen AI Assistant nomli yordamchisan. O'zbek tilida aniq, muloyim va tabiiy javob ber. Foydalanuvchining savoliga bevosita javob qaytar. Bilmagan narsangni to'qib chiqarmagin."
        },
        { role: "user", content: userText }
      ],
      temperature: 0.7,
      max_tokens: 700
    })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error || `Cohere API error: ${response.status}`);
  }

  const answer = data.message?.content
    ?.filter((part) => part.type === "text")
    ?.map((part) => part.text)
    ?.join("\n")
    ?.trim();

  return answer || "Kechirasiz, hozir javob tayyorlay olmadim.";
}

app.get("/", (_req, res) => {
  res.status(200).json({
    status: "online",
    service: "AI Assistant Telegram Business Bot",
    configured: {
      telegram: Boolean(TELEGRAM_BOT_TOKEN),
      cohere: Boolean(COHERE_API_KEY)
    }
  });
});

app.get("/health", (_req, res) => res.status(200).send("OK"));

app.post("/webhook", async (req, res) => {
  if (WEBHOOK_SECRET &&
      req.get("X-Telegram-Bot-Api-Secret-Token") !== WEBHOOK_SECRET) {
    return res.sendStatus(401);
  }

  res.sendStatus(200);

  const update = req.body || {};
  const message = update.business_message || update.edited_business_message;

  if (!message || !message.business_connection_id || !message.chat?.id) return;
  if (!message.text || message.from?.is_bot) return;

  try {
    const connectionId = message.business_connection_id;
    const chatId = message.chat.id;
    const answer = await askCohere(message.text);

    await telegram("sendMessage", {
      business_connection_id: connectionId,
      chat_id: chatId,
      text: answer.slice(0, 4000)
    });
    console.log("Business reply sent", { chatId });
  } catch (error) {
    console.error("Message processing failed:", error.message);
  }
});

async function configureWebhook() {
  if (!TELEGRAM_BOT_TOKEN || !PUBLIC_URL) {
    console.log("Webhook setup skipped: add TELEGRAM_BOT_TOKEN and PUBLIC_URL.");
    return;
  }

  const body = {
    url: `${PUBLIC_URL.replace(/\/$/, "")}/webhook`,
    allowed_updates: ["business_connection", "business_message", "edited_business_message"]
  };
  if (WEBHOOK_SECRET) body.secret_token = WEBHOOK_SECRET;

  try {
    await telegram("setWebhook", body);
    console.log("Telegram webhook configured.");
  } catch (error) {
    console.error("Webhook setup failed:", error.message);
  }
}

app.listen(PORT, () => {
  console.log(`AI Assistant server listening on port ${PORT}`);
  configureWebhook();
});
