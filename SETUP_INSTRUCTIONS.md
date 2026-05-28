# Morning Brief Setup Instructions

## Quick Start Guide

This guide will help you set up the automated morning brief system that posts daily updates to Slack at 7:00 AM.

### Step 1: Create a Slack App

1. Visit https://api.slack.com/apps
2. Click **"Create New App"** → **"From scratch"**
3. Name: `Morning Brief Bot` (or your preferred name)
4. Select your Slack workspace: **Trillion Digital Marketing**

### Step 2: Configure Bot Permissions

1. In your app settings, go to **"OAuth & Permissions"**
2. Scroll down to **"Scopes"** → **"Bot Token Scopes"**
3. Add these scopes:
   - `chat:write` - Post messages
   - `chat:write.public` - Post to public channels
   - `users:read` - Read user information
   - `channels:read` - Read channel information
   - `lists:read` - Read Slack lists (for Content Pipeline)

### Step 3: Install the App

1. Scroll to the top of the **"OAuth & Permissions"** page
2. Click **"Install to Workspace"**
3. Click **"Allow"** to authorize
4. **Copy the Bot User OAuth Token** (starts with `xoxb-`)
   - You'll need this in the next step!

### Step 4: Add Bot to Channel

1. Open the **#kae** channel in Slack
2. Type `/invite @Morning Brief Bot` (or your bot's name)
3. Press Enter to add the bot to the channel

### Step 5: Configure Environment Variables

1. In this project, copy `.env.local.example` to `.env`:
   ```bash
   cp .env.local.example .env
   ```

2. Edit `.env` and add your Bot Token:
   ```bash
   SLACK_BOT_TOKEN=xoxb-YOUR-ACTUAL-TOKEN-HERE
   ```

3. The other values are already pre-configured:
   - `SLACK_USER_ID=U0B465E7N03` (Kaegan)
   - `SLACK_CHANNEL_ID=C0B56M8EMUH` (#kae)
   - `SLACK_CONTENT_PIPELINE_LIST_ID=F0B52QP1YKG` (Content Pipeline list)

### Step 6: Install Dependencies

```bash
yarn install
```

### Step 7: Test the Setup

Run a test to make sure everything works:

```bash
yarn test:morning-brief
```

You should see:
- ✅ Success message in the terminal
- 📱 A morning brief message in the #kae channel

### Step 8: Start the Service

```bash
yarn start
```

You should see:
```
✅ Morning brief scheduler started - will run daily at 7:00 AM
```

## Schedule Details

- **Time**: 7:00 AM every day
- **Timezone**: Server timezone (configure with `TZ` env var if needed)
- **Target**: Kaegan (@U0B465E7N03) in #kae (C0B56M8EMUH)

## What the Morning Brief Includes

Each morning at 7 AM, Kaegan will receive a Slack message with:
1. ☀️ Friendly greeting with the date
2. 👤 Personal mention
3. 📋 Items from the "Content Pipeline" list
4. 🤖 Timestamp and channel reference

## Troubleshooting

### "Missing required environment variables" error
- Make sure you created a `.env` file (not `.env.local.example`)
- Verify `SLACK_BOT_TOKEN` is filled in

### Bot can't post messages
- Ensure the bot has been added to the #kae channel
- Check that all OAuth scopes are configured
- Verify the bot token is valid

### Wrong timezone
Set the `TZ` environment variable:
```bash
TZ=America/New_York yarn start
```

### Content Pipeline items not showing
- The Slack Lists API may require additional configuration
- Share the "Content Pipeline" list with the bot
- Check bot has `lists:read` permission

## Running in Production

### Option 1: Keep the process running
```bash
yarn start
```

### Option 2: Use PM2 (recommended)
```bash
npm install -g pm2
pm2 start "yarn start" --name morning-brief
pm2 save
```

### Option 3: Docker
Create a `Dockerfile` and deploy to your preferred platform.

### Option 4: Cloud Functions
Deploy as a scheduled cloud function on:
- AWS Lambda (with EventBridge)
- Google Cloud Functions (with Cloud Scheduler)
- Azure Functions (with Timer trigger)

## Modifying the Schedule

Edit `src/slack/scheduler.ts`:

```typescript
// Current: 7:00 AM daily
'0 7 * * *'

// Examples:
'0 8 * * 1-5'   // 8 AM Monday-Friday
'0 9 * * *'     // 9 AM daily
'0 */6 * * *'   // Every 6 hours
```

## Support

- **Slack API docs**: https://api.slack.com/
- **Cron syntax**: https://crontab.guru/
- **Project issues**: See GitHub issues

---

Need help? Check `MORNING_BRIEF.md` for detailed documentation.
