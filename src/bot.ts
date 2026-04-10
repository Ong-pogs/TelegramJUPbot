import "dotenv/config";
import { Bot } from "grammy";
import { readFileSync } from "fs";
import { join } from "path";

interface Rule {
  keywords: string[];
  reply: string;
}

interface Config {
  rules: Rule[];
}

// Load config
const configPath = join(__dirname, "..", "config.json");
const config: Config = JSON.parse(readFileSync(configPath, "utf-8"));

if (!config.rules || config.rules.length === 0) {
  console.error("No rules found in config.json");
  process.exit(1);
}

// Compile keyword regexes
const compiledRules = config.rules.map((rule) => ({
  patterns: rule.keywords.map((kw) => new RegExp(`\\b${kw}\\b`, "i")),
  reply: rule.reply,
}));

// Create bot
const token = process.env.BOT_TOKEN;
if (!token) {
  console.error("BOT_TOKEN is not set in .env");
  process.exit(1);
}

const bot = new Bot(token);

bot.on("message:text", async (ctx) => {
  const text = ctx.message.text;

  for (const rule of compiledRules) {
    if (rule.patterns.some((pattern) => pattern.test(text))) {
      await ctx.reply(rule.reply, {
        reply_parameters: { message_id: ctx.message.message_id },
      });
      return;
    }
  }
});

bot.catch((err) => {
  console.error("Bot error:", err.message);
});

bot.start({
  onStart: () => console.log("Bot is running..."),
});

process.once("SIGINT", () => bot.stop());
process.once("SIGTERM", () => bot.stop());
