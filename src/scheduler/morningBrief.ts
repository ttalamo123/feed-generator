import * as cron from 'node-cron'
import { BriefGenerator, BriefConfig } from '../slack/briefGenerator'

export class MorningBriefScheduler {
  private briefGenerator: BriefGenerator
  private config: BriefConfig
  private task: cron.ScheduledTask | null = null

  constructor(slackToken: string, config: BriefConfig) {
    this.briefGenerator = new BriefGenerator(slackToken)
    this.config = config
  }

  /**
   * Start the scheduled morning brief task
   * Runs every day at 7:00 AM
   */
  start(): void {
    if (this.task) {
      console.log('⚠️  Morning brief scheduler is already running')
      return
    }

    // Schedule for 7:00 AM every day
    // Cron format: minute hour day month weekday
    // '0 7 * * *' = At 7:00 AM every day
    this.task = cron.schedule(
      '0 7 * * *',
      async () => {
        console.log('⏰ Morning brief task triggered')
        try {
          await this.briefGenerator.generateMorningBrief(this.config)
        } catch (error) {
          console.error('❌ Morning brief task failed:', error)
        }
      },
      {
        timezone: 'America/New_York', // Adjust timezone as needed
      },
    )

    console.log('✅ Morning brief scheduler started (runs daily at 7:00 AM)')
  }

  /**
   * Stop the scheduled task
   */
  stop(): void {
    if (this.task) {
      this.task.stop()
      this.task = null
      console.log('🛑 Morning brief scheduler stopped')
    }
  }

  /**
   * Manually trigger the morning brief (useful for testing)
   */
  async triggerNow(): Promise<void> {
    console.log('🔔 Manually triggering morning brief...')
    await this.briefGenerator.generateMorningBrief(this.config)
  }

  /**
   * Get the status of the scheduler
   */
  isRunning(): boolean {
    return this.task !== null
  }
}
