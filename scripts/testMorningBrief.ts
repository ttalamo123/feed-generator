#!/usr/bin/env ts-node

/**
 * Test script for manually triggering the morning brief
 * Usage: ts-node scripts/testMorningBrief.ts
 */

import dotenv from 'dotenv'
import { MorningBriefScheduler } from '../src/scheduler/morningBrief'

dotenv.config()

const main = async () => {
  const slackToken = process.env.SLACK_BOT_TOKEN
  const slackUserId = process.env.SLACK_USER_ID
  const slackChannelId = process.env.SLACK_CHANNEL_ID
  const contentPipelineListId = process.env.CONTENT_PIPELINE_LIST_ID

  if (!slackToken || !slackUserId || !slackChannelId || !contentPipelineListId) {
    console.error('❌ Missing required environment variables:')
    if (!slackToken) console.error('  - SLACK_BOT_TOKEN')
    if (!slackUserId) console.error('  - SLACK_USER_ID')
    if (!slackChannelId) console.error('  - SLACK_CHANNEL_ID')
    if (!contentPipelineListId) console.error('  - CONTENT_PIPELINE_LIST_ID')
    console.error('\nPlease set these in your .env file')
    process.exit(1)
  }

  console.log('🧪 Testing morning brief generation...')
  console.log(`📤 Posting to channel: ${slackChannelId}`)
  console.log(`👤 User: ${slackUserId}`)
  console.log(`📋 Content Pipeline List: ${contentPipelineListId}`)

  const scheduler = new MorningBriefScheduler(slackToken, {
    userId: slackUserId,
    channelId: slackChannelId,
    contentPipelineListId: contentPipelineListId,
  })

  try {
    await scheduler.triggerNow()
    console.log('✅ Test completed successfully!')
  } catch (error) {
    console.error('❌ Test failed:', error)
    process.exit(1)
  }
}

main()
