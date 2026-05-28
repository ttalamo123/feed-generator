# Morning Brief Scheduler

This feature automatically generates and posts a daily morning brief to a specified Slack channel at 7:00 AM.

## Features

- **Scheduled Daily Brief**: Automatically runs every day at 7:00 AM
- **Slack Integration**: Posts formatted messages to a specified Slack channel
- **Content Pipeline Integration**: Fetches and displays items from the Content Pipeline list
- **Manual Testing**: Includes a test script for manual triggering

## Setup

### 1. Install Dependencies

Dependencies are already included in `package.json`. If you need to reinstall:

```bash
yarn install
```

### 2. Configure Slack Bot

1. Go to [Slack API](https://api.slack.com/apps)
2. Create a new app or use an existing one
3. Add the following OAuth scopes:
   - `chat:write` - To post messages
   - `chat:write.public` - To post to public channels
   - `channels:read` - To read channel information
4. Install the app to your workspace
5. Copy the Bot User OAuth Token (starts with `xoxb-`)

### 3. Set Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Slack Bot Token for posting morning briefs
SLACK_BOT_TOKEN="xoxb-your-bot-token"

# Slack User ID for the morning brief recipient (e.g., U0B465E7N03)
SLACK_USER_ID="U0B465E7N03"

# Slack Channel ID where the morning brief will be posted (e.g., C0B56M8EMUH)
SLACK_CHANNEL_ID="C0B56M8EMUH"

# Content Pipeline List ID (e.g., F0B52QP1YKG)
CONTENT_PIPELINE_LIST_ID="F0B52QP1YKG"
```

#### Finding Slack IDs

- **User ID**: Right-click on user → View profile → More → Copy member ID
- **Channel ID**: Right-click on channel → View channel details → About → Channel ID at the bottom

### 4. Configure Timezone

The scheduler defaults to `America/New_York` timezone. To change it, edit `/home/user/feed-generator/src/scheduler/morningBrief.ts`:

```typescript
timezone: 'America/Los_Angeles', // Change to your timezone
```

Common timezones:
- `America/New_York` (EST/EDT)
- `America/Chicago` (CST/CDT)
- `America/Denver` (MST/MDT)
- `America/Los_Angeles` (PST/PDT)
- `UTC` (Universal Time)

### 5. Configure Schedule Time

To change the time the brief is sent, edit the cron expression in `/home/user/feed-generator/src/scheduler/morningBrief.ts`:

```typescript
// Current: 7:00 AM
'0 7 * * *'

// Examples:
'0 9 * * *'     // 9:00 AM
'30 8 * * *'    // 8:30 AM
'0 7 * * 1-5'   // 7:00 AM, Monday-Friday only
```

Cron format: `minute hour day month weekday`

## Usage

### Starting the Service

The morning brief scheduler starts automatically when you run the application:

```bash
yarn start
```

You should see:
```
🤖 running feed generator at http://localhost:3000
📅 Morning brief scheduler initialized
✅ Morning brief scheduler started (runs daily at 7:00 AM)
```

### Manual Testing

To test the morning brief without waiting for 7:00 AM:

```bash
yarn test:morning-brief
```

This will immediately generate and post a morning brief to the configured channel.

## Message Format

The morning brief includes:

1. **Header**: "🌅 Morning Brief"
2. **Greeting**: Personalized greeting with date
3. **Content Pipeline Updates**: List of items from the Content Pipeline
4. **Summary**: Total item count and generation timestamp

Example message:

```
🌅 Morning Brief

Good morning @User!
Wednesday, May 28, 2026

───────────────────

📋 Content Pipeline Updates
1. Blog post about X
2. Video script for Y
3. Social media campaign Z

───────────────────
📊 3 items in Content Pipeline | Generated at 7:00:00 AM
```

## Architecture

### Components

1. **`src/slack/client.ts`**: Slack API wrapper
   - Handles message posting
   - Fetches Content Pipeline items

2. **`src/slack/briefGenerator.ts`**: Brief generation logic
   - Formats message text and blocks
   - Structures data for Slack display

3. **`src/scheduler/morningBrief.ts`**: Scheduling logic
   - Manages cron job
   - Provides manual trigger for testing

4. **`scripts/testMorningBrief.ts`**: Test script
   - Manual brief generation for testing

### Integration with Content Pipeline

Currently, the Content Pipeline integration is a placeholder. To integrate with your actual Content Pipeline system:

1. Edit `src/slack/client.ts`
2. Implement the `getContentPipelineItems()` method
3. Add the necessary API calls to your Content Pipeline service

Example:

```typescript
async getContentPipelineItems(listId: string): Promise<any[]> {
  const response = await fetch(`https://your-api.com/lists/${listId}/items`)
  return response.json()
}
```

## Troubleshooting

### Scheduler Not Starting

**Problem**: No scheduler initialization message

**Solutions**:
- Verify all environment variables are set in `.env`
- Check that the `.env` file is in the project root
- Ensure `SLACK_BOT_TOKEN` starts with `xoxb-`

### Messages Not Posting

**Problem**: Scheduler runs but no messages appear in Slack

**Solutions**:
- Verify the bot is invited to the channel
- Check bot permissions (chat:write, chat:write.public)
- Verify channel ID is correct
- Check application logs for errors

### Wrong Timezone

**Problem**: Brief posts at wrong time

**Solutions**:
- Update timezone in `morningBrief.ts`
- Verify server timezone with `date` command
- Consider using UTC and adjusting the hour instead

### Testing

To verify the setup:

1. Run the test script: `yarn test:morning-brief`
2. Check the specified Slack channel for the message
3. Verify the message format and content
4. Review console logs for any errors

## Customization

### Adding More Data Sources

To add additional data sources to the brief:

1. Add fetch methods in `src/slack/client.ts`
2. Update `generateMorningBrief()` in `src/slack/briefGenerator.ts`
3. Extend `formatBriefBlocks()` to include new sections

### Changing Message Style

Edit the `formatBriefBlocks()` method in `src/slack/briefGenerator.ts` to customize:
- Block layouts
- Text formatting
- Emojis
- Section ordering

### Multiple Briefs

To create multiple brief schedules:

1. Instantiate multiple `MorningBriefScheduler` instances in `src/index.ts`
2. Use different environment variables for each
3. Set different cron schedules for each

Example:

```typescript
// Morning brief for user 1
const morningBrief1 = new MorningBriefScheduler(slackToken, {
  userId: process.env.SLACK_USER_ID_1,
  channelId: process.env.SLACK_CHANNEL_ID_1,
  contentPipelineListId: process.env.CONTENT_PIPELINE_LIST_ID_1,
})

// Afternoon brief for user 2
const afternoonBrief = new MorningBriefScheduler(slackToken, {
  userId: process.env.SLACK_USER_ID_2,
  channelId: process.env.SLACK_CHANNEL_ID_2,
  contentPipelineListId: process.env.CONTENT_PIPELINE_LIST_ID_2,
})
```

## Support

For issues or questions:
- Check application logs
- Verify Slack bot permissions
- Review environment variable configuration
- Test with `yarn test:morning-brief`
