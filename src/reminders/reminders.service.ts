import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import twilio from 'twilio';

@Injectable()
export class RemindersService {
  private readonly logger = new Logger(RemindersService.name);
  private client: any;
  private fromNumber: string;

  constructor(private config: ConfigService) {
    const sid = config.get('TWILIO_ACCOUNT_SID');
    const token = config.get('TWILIO_AUTH_TOKEN');
    this.fromNumber = config.get('TWILIO_PHONE_NUMBER');

    if (sid && token && sid !== 'your_twilio_sid') {
      this.client = twilio(sid, token);
    } else {
      this.logger.warn('Twilio not configured — SMS will be logged only');
    }
  }

  async sendSms(to: string, message: string): Promise<boolean> {
    if (!this.client) {
      this.logger.log(`[SMS MOCK] To: ${to} | Message: ${message}`);
      return true;
    }
    try {
      const result = await this.client.messages.create({
        body: message,
        from: this.fromNumber,
        to,
      });
      this.logger.log(`SMS sent to ${to}: ${result.sid}`);
      return true;
    } catch (err) {
      this.logger.error(`SMS failed to ${to}: ${err.message}`);
      return false;
    }
  }

  buildTaskReminderMessage(taskTitle: string, farmName: string, dueDate: Date): string {
    const dateStr = dueDate.toLocaleDateString('en-US', {
      weekday: 'long', month: 'short', day: 'numeric',
    });
    return `🌱 GreenFriend Reminder\nFarm: ${farmName}\nTask: ${taskTitle}\nDue: ${dateStr}`;
  }

  buildWeatherAlertMessage(farmName: string, alertMessage: string): string {
    return `⛅ GreenFriend Weather Alert\nFarm: ${farmName}\n\n${alertMessage}`;
  }

  buildHarvestReadyMessage(cropName: string, farmName: string): string {
    return `🌾 GreenFriend Harvest Alert\nFarm: ${farmName}\nYour ${cropName} is ready to harvest!`;
  }
}
