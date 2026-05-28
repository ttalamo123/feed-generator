import dotenv from 'dotenv'
import { MorningBriefGenerator } from '../src/slack'

const run = async () => {
  dotenv.config()

  const slackToken = process.env.SLACK_BOT_TOKEN
  const slackUserId = process.env.SLACK_USER_ID
  const slackChannelId = process.env.SLACK_CHANNEL_ID
  const slackListId = process.env.SLACK_CONTENT_PIPELINE_LIST_ID

  if (!slackToken || !slackUserId || !slackChannelId || !slackListId) {
    console.error('❌ Missing required environment variables:')
    console.error('   SLACK_BOT_TOKEN, SLACK_USER_ID, SLACK_CHANNEL_ID, SLACK_CONTENT_PIPELINE_LIST_ID')
    console.error('\n💡 Copy .env.example to .env and fill in your Slack credentials')
    process.exit(1)
  }

  console.log('🧪 Testing Morning Brief Generator...')
  console.log(`📍 Target User: ${slackUserId}`)
  console.log(`📍 Target Channel: ${slackChannelId}`)
  console.log(`📍 Content Pipeline List: ${slackListId}`)
  console.log('')

  const generator = new MorningBriefGenerator({
    slackToken,
    userId: slackUserId,
    channelId: slackChannelId,
    contentPipelineListId: slackListId,
  })

  try {
    await generator.generateAndPost()
    console.log('\n✅ Morning brief test completed successfully!')
    console.log('   Check your Slack channel for the message')
  } catch (error) {
    console.error('\n❌ Test failed:', error)
    process.exit(1)
  }
}

run()
