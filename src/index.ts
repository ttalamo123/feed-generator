import dotenv from 'dotenv'
import FeedGenerator from './server'
import { MorningBriefScheduler } from './slack'

const run = async () => {
  dotenv.config()
  const hostname = maybeStr(process.env.FEEDGEN_HOSTNAME) ?? 'example.com'
  const serviceDid =
    maybeStr(process.env.FEEDGEN_SERVICE_DID) ?? `did:web:${hostname}`
  const server = FeedGenerator.create({
    port: maybeInt(process.env.FEEDGEN_PORT) ?? 3000,
    listenhost: maybeStr(process.env.FEEDGEN_LISTENHOST) ?? 'localhost',
    sqliteLocation: maybeStr(process.env.FEEDGEN_SQLITE_LOCATION) ?? ':memory:',
    subscriptionEndpoint:
      maybeStr(process.env.FEEDGEN_SUBSCRIPTION_ENDPOINT) ??
      'wss://bsky.network',
    publisherDid:
      maybeStr(process.env.FEEDGEN_PUBLISHER_DID) ?? 'did:example:alice',
    subscriptionReconnectDelay:
      maybeInt(process.env.FEEDGEN_SUBSCRIPTION_RECONNECT_DELAY) ?? 3000,
    slackBotToken: maybeStr(process.env.SLACK_BOT_TOKEN),
    slackUserId: maybeStr(process.env.SLACK_USER_ID),
    slackChannelId: maybeStr(process.env.SLACK_CHANNEL_ID),
    slackContentPipelineListId: maybeStr(process.env.SLACK_CONTENT_PIPELINE_LIST_ID),
    hostname,
    serviceDid,
  })
  await server.start()
  console.log(
    `🤖 running feed generator at http://${server.cfg.listenhost}:${server.cfg.port}`,
  )

  // Start morning brief scheduler if Slack is configured
  const slackToken = maybeStr(process.env.SLACK_BOT_TOKEN)
  const slackUserId = maybeStr(process.env.SLACK_USER_ID)
  const slackChannelId = maybeStr(process.env.SLACK_CHANNEL_ID)
  const slackListId = maybeStr(process.env.SLACK_CONTENT_PIPELINE_LIST_ID)

  if (slackToken && slackUserId && slackChannelId && slackListId) {
    const scheduler = new MorningBriefScheduler({
      slackToken,
      userId: slackUserId,
      channelId: slackChannelId,
      contentPipelineListId: slackListId,
    })
    scheduler.start()

    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down gracefully...')
      scheduler.stop()
      process.exit(0)
    })

    process.on('SIGTERM', () => {
      console.log('\n🛑 Shutting down gracefully...')
      scheduler.stop()
      process.exit(0)
    })
  } else {
    console.log('⚠️ Slack credentials not configured - morning brief scheduler disabled')
    console.log('   Set SLACK_BOT_TOKEN, SLACK_USER_ID, SLACK_CHANNEL_ID, and SLACK_CONTENT_PIPELINE_LIST_ID to enable')
  }
}

const maybeStr = (val?: string) => {
  if (!val) return undefined
  return val
}

const maybeInt = (val?: string) => {
  if (!val) return undefined
  const int = parseInt(val, 10)
  if (isNaN(int)) return undefined
  return int
}

run()
