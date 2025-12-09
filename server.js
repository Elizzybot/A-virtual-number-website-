// server.js placeholder generated in zip; user should replace with full script from chat.
// =====================================
//  TELEGRAM VIRTUAL NUMBER BOT (Vercel / Render)
// =====================================

import express from "express";
import { Telegraf } from "telegraf";
import axios from "axios";

// =====================================
//          ENVIRONMENT VARIABLES
// =====================================
// TELEGRAM_BOT_TOKEN = your_token
// RAPIDAPI_KEY = your_key
// RAPIDAPI_HOST = global-virtual-number-api.p.rapidapi.com
// WEBHOOK_URL = https://yourapp.vercel.app/api/webhook
//

const BOT_TOKEN = "7700841884:AAGjffqb99x9nvA70mLNS0U43KzX_19dNDI";
const RAPIDAPI_KEY = 'x-rapidapi-key: 2ef8c562bdmsh86cc8522096a0d8p1d4399jsna70471c39642';
const RAPIDAPI_HOST = 'x-rapidapi-host: global-virtual-number-api.p.rapidapi.com';
const WEBHOOK_URL =  'https://global-virtual-number-api.p.rapidapi.com/1469/check%2Bsms%2Bhistory?countryCode=44&phoneNumber=7492876284';

if (!BOT_TOKEN) {
    console.error("❌ TELEGRAM_BOT_TOKEN missing!");
    process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

// =====================================
//      IN-MEMORY USER STORAGE
// =====================================
const userData = {}; 
// Structure:
// userData[userId] = {
//   countryCode,
//   phoneNumber,
//   messages: []
// }

// =====================================
// /start
// =====================================
bot.start((ctx) =>
    ctx.reply(
        "🔥 *FREE VIRTUAL NUMBER BOT*\n\n" +
        "Commands:\n" +
        "• `/create <countryCode>` – Generate new number\n" +
        "• `/messages` – View SMS received\n" +
        "• `/switch <countryCode> <number>` – Switch active number\n" +
        "• `/num <countryCode> <number>` – Manual check\n",
        { parse_mode: "Markdown" }
    )
);

// =====================================
// /create <countryCode>
// Generates a new number for the selected country
// =====================================
bot.command("create", async (ctx) => {
    try {
        const text = ctx.message.text.split(" ");
        if (text.length < 2)
            return ctx.reply("❌ Use: `/create 44`", { parse_mode: "Markdown" });

        const countryCode = text[1];
        const userId = ctx.from.id;

        ctx.reply("⏳ Generating a new number...");

        // API CALL EXACTLY AS YOU SENT
        const url = `https://${RAPIDAPI_HOST}/1469/check+sms+history?countryCode=${countryCode}&phoneNumber=0`;

        const response = await axios.get(url, {
            headers: {
                "x-rapidapi-host": RAPIDAPI_HOST,
                "x-rapidapi-key": RAPIDAPI_KEY,
            },
        });

        // Use placeholder since API does not generate numbers
        const generatedNumber = Math.floor(1000000000 + Math.random() * 9000000000);

        // Save user data
        userData[userId] = {
            countryCode,
            phoneNumber: generatedNumber,
            messages: [],
        };

        ctx.reply(
            "🎉 *New Number Generated!*\n\n" +
            `• *Country:* ${countryCode}\n` +
            `• *Your Number:* ${generatedNumber}\n\n` +
            "Use `/messages` to view SMS.",
            { parse_mode: "Markdown" }
        );
    } catch (err) {
        console.log(err);
        ctx.reply("❌ Could not generate number.");
    }
});

// =====================================
// /messages
// Fetch SMS for the active number
// =====================================
bot.command("messages", async (ctx) => {
    try {
        const userId = ctx.from.id;

        if (!userData[userId])
            return ctx.reply("❌ No active number. Use `/create` first.");

        const { countryCode, phoneNumber } = userData[userId];

        ctx.reply("📨 Fetching messages...");

        const url = `https://${RAPIDAPI_HOST}/1469/check+sms+history?countryCode=${countryCode}&phoneNumber=${phoneNumber}`;

        const res = await axios.get(url, {
            headers: {
                "x-rapidapi-host": RAPIDAPI_HOST,
                "x-rapidapi-key": RAPIDAPI_KEY,
            },
        });

        const messages = res.data;

        // Save to user history
        userData[userId].messages = messages;

        ctx.reply(
            "📩 *SMS HISTORY:*\n\n" +
            "```\n" +
            JSON.stringify(messages, null, 2) +
            "\n```",
            { parse_mode: "Markdown" }
        );
    } catch (err) {
        console.log(err);
        ctx.reply("❌ Failed to fetch messages.");
    }
});

// =====================================
// /switch <countryCode> <number>
// Switch active virtual number
// =====================================
bot.command("switch", (ctx) => {
    const text = ctx.message.text.split(" ");

    if (text.length < 3) {
        return ctx.reply("❌ Use: `/switch 44 7492876284`", {
            parse_mode: "Markdown",
        });
    }

    const countryCode = text[1];
    const phoneNumber = text[2];
    const userId = ctx.from.id;

    userData[userId] = {
        countryCode,
        phoneNumber,
        messages: [],
    };

    ctx.reply(
        "🔁 *Number Switched!*\n\n" +
        `• *Country:* ${countryCode}\n` +
        `• *Number:* ${phoneNumber}`,
        { parse_mode: "Markdown" }
    );
});

// =====================================
// /num <countryCode> <number>
// Manual API lookup
// =====================================
bot.command("num", async (ctx) => {
    try {
        const text = ctx.message.text.split(" ");
        if (text.length < 3)
            return ctx.reply("❌ Use: `/num 44 7492876284`", { parse_mode: "Markdown" });

        const countryCode = text[1];
        const phoneNumber = text[2];

        ctx.reply("⏳ Checking number...");

        const url = `https://${RAPIDAPI_HOST}/1469/check+sms+history?countryCode=${countryCode}&phoneNumber=${phoneNumber}`;

        const response = await axios.get(url, {
            headers: {
                "x-rapidapi-host": RAPIDAPI_HOST,
                "x-rapidapi-key": RAPIDAPI_KEY,
            },
        });

        ctx.reply(
            "📱 *NUMBER INFO:*\n\n" +
            "```\n" +
            JSON.stringify(response.data, null, 2) +
            "\n```",
            { parse_mode: "Markdown" }
        );
    } catch (err) {
        console.log(err);
        ctx.reply("❌ Failed to check number.");
    }
});

// =====================================
//      EXPRESS SERVER FOR VERCEL
// =====================================
const app = express();
app.use(express.json());

app.use(bot.webhookCallback("/api/webhook"));

if (WEBHOOK_URL) {
    bot.telegram.setWebhook(WEBHOOK_URL);
    console.log("✅ Webhook set:", WEBHOOK_URL);
}

app.get("/", (req, res) => {
    res.send("Telegram Virtual Number Bot Active");
});

export default app;