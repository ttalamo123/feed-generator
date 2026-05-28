import { SlackClient } from './client'

export interface BriefConfig {
  userId: string
  channelId: string
  contentPipelineListId: string
}

export class BriefGenerator {
  private slackClient: SlackClient

  constructor(slackToken: string) {
    this.slackClient = new SlackClient(slackToken)
  }

  async generateMorningBrief(config: BriefConfig): Promise<void> {
    console.log('🌅 Generating morning brief...')

    try {
      // Fetch items from Content Pipeline
      const pipelineItems = await this.slackClient.getContentPipelineItems(
        config.contentPipelineListId,
      )

      // Generate the brief message
      const briefText = this.formatBriefMessage(config.userId, pipelineItems)
      const briefBlocks = this.formatBriefBlocks(config.userId, pipelineItems)

      // Post to Slack
      await this.slackClient.postMessage(
        config.channelId,
        briefText,
        briefBlocks,
      )

      console.log('✅ Morning brief posted successfully')
    } catch (error) {
      console.error('❌ Error generating morning brief:', error)
      throw error
    }
  }

  private formatBriefMessage(userId: string, items: any[]): string {
    const date = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })

    return `Good morning <@${userId}>! 🌅 Here's your daily brief for ${date}`
  }

  private formatBriefBlocks(userId: string, items: any[]): any[] {
    const date = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })

    const blocks: any[] = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: '🌅 Morning Brief',
          emoji: true,
        },
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `Good morning <@${userId}>!\n*${date}*`,
        },
      },
      {
        type: 'divider',
      },
    ]

    // Add Content Pipeline section
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: '*📋 Content Pipeline Updates*',
      },
    })

    if (items.length === 0) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: '_No items in the pipeline at the moment._',
        },
      })
    } else {
      // Format pipeline items
      const itemsList = items
        .slice(0, 10) // Limit to 10 items
        .map((item, index) => `${index + 1}. ${item.title || item.name}`)
        .join('\n')

      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: itemsList,
        },
      })
    }

    // Add summary section
    blocks.push(
      {
        type: 'divider',
      },
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: `📊 *${items.length}* items in Content Pipeline | Generated at ${new Date().toLocaleTimeString('en-US')}`,
          },
        ],
      },
    )

    return blocks
  }
}
