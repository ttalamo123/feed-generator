import * as cron from 'node-cron'
import { MorningBriefGenerator, MorningBriefConfig } from './morning-brief'

export class MorningBriefScheduler {
  private task: cron.ScheduledTask | null = null
  private generator: MorningBriefGenerator

  constructor(private config: MorningBriefConfig) {
    this.generator = new MorningBriefGenerator(config)
  }

  /**
   * Start the scheduled task (runs daily at 7:00 AM)
   */
  start(): void {
    if (this.task) {
      console.log('⚠️ Morning brief scheduler is already running')
      return
    }

    // Cron expression: "0 7 * * *" = Every day at 7:00 AM
    // Format: minute hour day month dayOfWeek
    this.task = cron.schedule('0 7 * * *', async () => {
      console.log('🔔 Running scheduled morning brief task...')
      try {
        await this.generator.generateAndPost()
      } catch (error) {
        console.error('❌ Morning brief task failed:', error)
      }
    })

    console.log('✅ Morning brief scheduler started - will run daily at 7:00 AM')
  }

  /**
   * Stop the scheduled task
   */
  stop(): void {
    if (this.task) {
      this.task.stop()
      this.task = null
      console.log('⏹️ Morning brief scheduler stopped')
    }
  }

  /**
   * Manually trigger the morning brief (for testing)
   */
  async runNow(): Promise<void> {
    console.log('🚀 Manually triggering morning brief...')
    await this.generator.generateAndPost()
  }

  /**
   * Check if scheduler is running
   */
  isRunning(): boolean {
    return this.task !== null
  }
}
