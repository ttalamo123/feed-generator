# Morning Brief Slack Integration

This repository includes an automated morning brief system that posts daily updates to Slack at 7:00 AM.

## Features

- **Daily Scheduled Briefs**: Automatically posts at 7:00 AM every day
- **Content Pipeline Integration**: Pulls items from your Slack "Content Pipeline" list
- **User Mentions**: Mentions the configured user in the brief
- **Rich Formatting**: Uses Slack blocks for beautiful, structured messages

## Configuration

### 1. Set up a Slack App

1. Go to https://api.slack.com/apps
2. Click "Create New App" → "From scratch"
3. Name your app (e.g., "Morning Brief Bot")
4. Select your workspace

### 2. Configure Bot Permissions

Add the following OAuth scopes in **OAuth & Permissions**:
- `chat:write` - Post messages to channels
- `chat:write.public` - Post to public channels without joining
- `users:read` - Read user information
- `channels:read` - Read channel information
- `lists:read` - Read Slack lists (for Content Pipeline)

### 3. Install the App to Your Workspace

1. Click "Install to Workspace" 
2. Authorize the app
3. Copy the **Bot User OAuth Token** (starts with `xoxb-`)

### 4. Configure Environment Variables

Create a `.env` file in the project root (copy from `.env.example`):

```bash
# Slack Integration for Morning Brief
SLACK_BOT_TOKEN=xoxb-your-slack-bot-token
SLACK_USER_ID=U0B465E7N03
SLACK_CHANNEL_ID=C0B56M8EMUH
SLACK_CONTENT_PIPELINE_LIST_ID=F0B52QP1YKG
```

**How to find these IDs:**

- **User ID** (`SLACK_USER_ID`): 
  - Right-click on the user in Slack → View profile → ⋯ (More) → Copy member ID
  - Example: `U0B465E7N03`

- **Channel ID** (`SLACK_CHANNEL_ID`):
  - Right-click on the channel → View channel details → Copy channel ID
  - Example: `C0B56M8EMUH`

- **List ID** (`SLACK_CONTENT_PIPELINE_LIST_ID`):
  - Open the list in Slack
  - The ID is in the URL: `slack.com/lists/YOUR_WORKSPACE/F0B52QP1YKG`
  - Example: `F0B52QP1YKG`

## Usage

### Start the Application with Scheduler

```bash
yarn start
```

The scheduler will start automatically if all Slack environment variables are configured. You'll see:

```
✅ Morning brief scheduler started - will run daily at 7:00 AM
```

### Test the Morning Brief Manually

```bash
yarn test:morning-brief
```

This will immediately post a morning brief to your configured channel for testing.

## Schedule Details

- **Time**: 7:00 AM (in the server's timezone)
- **Frequency**: Daily
- **Cron Expression**: `0 7 * * *`

To change the schedule, edit `src/slack/scheduler.ts` and modify the cron expression:

```typescript
// Examples:
'0 7 * * *'     // 7:00 AM daily
'0 8 * * 1-5'   // 8:00 AM Monday-Friday only
'0 */6 * * *'   // Every 6 hours
```

## What's Included in the Brief

Each morning brief contains:
1. **Date Header**: Current date with greeting
2. **User Mention**: Mentions the configured user
3. **Content Pipeline Items**: Lists all items from the Content Pipeline Slack list
4. **Timestamp**: When the brief was generated

## Architecture

```
src/slack/
├── morning-brief.ts   # Core brief generation logic
├── scheduler.ts       # Cron scheduling
└── index.ts          # Public exports

scripts/
└── testMorningBrief.ts  # Manual testing script
```

## Troubleshooting

### Scheduler not starting
- Verify all environment variables are set in `.env`
- Check that your `.env` file is in the project root
- Look for error messages in console output

### Messages not posting to Slack
- Verify the bot token is valid (starts with `xoxb-`)
- Check that the bot has been added to the target channel
- Verify OAuth scopes are correctly configured
- Check bot has permission to post to the channel

### Content Pipeline items not showing
- Verify the List ID is correct
- Ensure bot has `lists:read` scope
- The bot may need access to the list (share it with the bot)

### Wrong timezone
- The cron scheduler uses the server's system timezone
- Set the `TZ` environment variable to change timezone:
  ```bash
  TZ=America/New_York yarn start
  ```

## Development

### Dependencies

- `@slack/web-api` - Official Slack Web API client
- `node-cron` - Task scheduler for Node.js
- `@types/node-cron` - TypeScript definitions

### Manual Testing

Run the test script to immediately post a brief:

```bash
yarn test:morning-brief
```

### Disable the Scheduler

Simply remove or comment out the Slack environment variables in `.env`:

```bash
# SLACK_BOT_TOKEN=xoxb-...
```

The application will run normally without the scheduler.

## Support

For issues with:
- Slack API: https://api.slack.com/support
- This implementation: Check the project's GitHub issues
