import { WebClient } from '@slack/web-api'

export interface MorningBriefConfig {
  slackToken: string
  userId: string // Kaegan's user ID: U0B465E7N03
  channelId: string // Personal channel: C0B56M8EMUH
  contentPipelineListId: string // Slack list ID: F0B52QP1YKG
}

export class MorningBriefGenerator {
  private slack: WebClient

  constructor(private config: MorningBriefConfig) {
    this.slack = new WebClient(config.slackToken)
  }

  /**
   * Generate and post the morning brief
   */
  async generateAndPost(): Promise<void> {
    try {
      const brief = await this.generateBrief()
      await this.postToSlack(brief)
      console.log(`✅ Morning brief posted at ${new Date().toISOString()}`)
    } catch (error) {
      console.error('❌ Failed to generate/post morning brief:', error)
      throw error
    }
  }

  /**
   * Generate the morning brief content
   */
  private async generateBrief(): Promise<any[]> {
    const today = new Date()
    const dateString = today.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })

    // Get content from the Content Pipeline list
    const contentItems = await this.getContentPipelineItems()

    // Build the brief message
    const blocks: any[] = [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: `☀️ Morning Brief - ${dateString}`,
          emoji: true,
        },
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `Good morning <@${this.config.userId}>! Here's your content pipeline update:`,
        },
      },
      {
        type: 'divider',
      },
    ]

    // Add content pipeline section
    if (contentItems.length > 0) {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: '*📋 Content Pipeline Items:*',
        },
      })

      contentItems.forEach((item, index) => {
        blocks.push({
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `${index + 1}. ${item}`,
          },
        })
      })
    } else {
      blocks.push({
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: '*📋 Content Pipeline:* No items currently in the pipeline',
        },
      })
    }

    blocks.push(
      {
        type: 'divider',
      },
      {
        type: 'context',
        elements: [
          {
            type: 'mrkdwn',
            text: `🤖 Generated automatically at ${today.toLocaleTimeString()} | <#${this.config.channelId}>`,
          },
        ],
      }
    )

    return blocks
  }

  /**
   * Fetch items from the Content Pipeline Slack list
   */
  private async getContentPipelineItems(): Promise<string[]> {
    try {
      // Note: Slack Lists API might require specific scopes
      // This is a placeholder - you may need to use the conversations.list API
      // or another method depending on how "Content Pipeline" list is structured

      // For now, we'll return a placeholder
      // In production, you'd query the actual Slack List API
      const response: any = await this.slack.apiCall('lists.read', {
        list_id: this.config.contentPipelineListId,
      })

      if (response.ok && response.list) {
        const list = response.list
        return list.items?.map((item: any) => item.text || item.name) || []
      }

      return []
    } catch (error) {
      console.warn('Could not fetch Content Pipeline items:', error)
      return ['_Unable to fetch items from Content Pipeline list_']
    }
  }

  /**
   * Post the brief to Slack
   */
  private async postToSlack(blocks: any[]): Promise<void> {
    try {
      await this.slack.chat.postMessage({
        channel: this.config.channelId,
        text: '☀️ Your morning brief is ready!',
        blocks: blocks,
        unfurl_links: false,
        unfurl_media: false,
      })
    } catch (error) {
      console.error('Failed to post to Slack:', error)
      throw error
    }
  }
}
