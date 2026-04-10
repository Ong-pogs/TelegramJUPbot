# Telegram Keyword Reply Bot — Design Spec

## Overview

A lightweight Telegram bot built with TypeScript and grammY that listens in group chats and replies with a fixed message when someone types a matching keyword. Keywords and replies are configured in a JSON file.

## Requirements

- **Runtime**: Node.js + TypeScript
- **Framework**: grammY (TypeScript-first Telegram bot framework)
- **Scope**: Group chats only
- **Matching**: Exact word match using regex word boundaries (`\b`), case-insensitive
- **Replies**: Fixed text per keyword group
- **Configuration**: JSON config file for keyword-reply pairs
- **Token storage**: `.env` file (gitignored)

## Project Structure

```
TelegramJUPbot/
├── src/
│   └── bot.ts          # Main bot logic
├── config.json         # Keyword-reply pairs
├── .env                # BOT_TOKEN (gitignored)
├── .env.example        # Template showing required vars
├── .gitignore
├── package.json
└── tsconfig.json
```

## Config Format

`config.json` holds an array of rules. Each rule has one or more keywords and a single reply:

```json
{
  "rules": [
    {
      "keywords": ["jupiter", "jup"],
      "reply": "Check out Jupiter! Use my referral link: https://jup.ag/referral/..."
    }
  ]
}
```

## Bot Logic (`src/bot.ts`)

1. Load `.env` for `BOT_TOKEN`
2. Load and validate `config.json`
3. Compile regex patterns: for each keyword, create `new RegExp(\b${keyword}\b, "i")`
4. Create grammY `Bot` instance
5. Register `bot.on("message:text")` handler:
   - Iterate through rules
   - Test message text against each keyword regex
   - On first match, reply to the message with the rule's reply text
   - On no match, do nothing
6. Start bot with long polling via `bot.start()`

## Data Flow

```
User sends message in group
        |
        v
grammY receives update
        |
        v
Handler checks message text against compiled regexes
        |
    match? ----yes----> Reply with configured text
        |
        no
        |
        v
    Do nothing
```

## Error Handling

- **Missing BOT_TOKEN**: Log error, exit process with code 1
- **Missing/invalid config.json**: Log error, exit process with code 1
- **Runtime errors**: grammY's built-in error handler logs and continues polling

## Dependencies

- `grammy` — Telegram bot framework
- `dotenv` — Load `.env` file

Dev dependencies:
- `typescript`
- `ts-node` — Run TypeScript directly for development
- `@types/node`

## Verification

1. Create a test bot via BotFather, get token
2. Add bot to a test group chat
3. Send messages containing keywords (e.g., "jupiter", "jup") — bot should reply
4. Send messages without keywords — bot should stay silent
5. Send messages with keyword inside another word (e.g., "jupiterswap") — bot should NOT reply
6. Test case insensitivity (e.g., "JUPITER", "Jupiter") — bot should reply
