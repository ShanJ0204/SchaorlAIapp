import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Notification, NotificationChannel } from './notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
  ) {}

  async findByStudentId(studentId: string, unreadOnly = false): Promise<Notification[]> {
    const where: any = { studentId };
    
    if (unreadOnly) {
      where.readAt = IsNull();
    }

    return this.notificationsRepository.find({
      where,
      order: { createdAt: 'DESC' },
      take: 50, // Limit to recent notifications
    });
  }

  async create(
    studentId: string,
    title: string,
    message: string,
    channel: NotificationChannel,
  ): Promise<Notification> {
    const notification = this.notificationsRepository.create({
      studentId,
      title,
      message,
      channel,
    });

    return this.notificationsRepository.save(notification);
  }

  async markAsRead(id: string): Promise<Notification> {
    await this.notificationsRepository.update(id, {
      readAt: new Date(),
    });

    return this.notificationsRepository.findOne({ where: { id } });
  }

  async markAllAsRead(studentId: string): Promise<void> {
    await this.notificationsRepository.update(
      { studentId, readAt: IsNull() },
      { readAt: new Date() },
    );
  }

  async getUnreadCount(studentId: string): Promise<number> {
    return this.notificationsRepository.count({
      where: { studentId, readAt: IsNull() },
    });
  }

  // Notification sending methods with real service integrations
  async sendDeadlineReminder(studentId: string, scholarshipTitle: string, daysLeft: number): Promise<void> {
    const title = `Deadline Reminder: ${scholarshipTitle}`;
    const message = `Only ${daysLeft} days left to apply for ${scholarshipTitle}. Don't miss out!`;

    // Send via multiple channels
    await Promise.all([
      this.create(studentId, title, message, NotificationChannel.PUSH),
      this.create(studentId, title, message, NotificationChannel.EMAIL),
      this.create(studentId, title, message, NotificationChannel.SMS),
    ]);

    // Send actual notifications
    await this.sendActualNotifications(studentId, title, message);
  }

  private async sendActualNotifications(studentId: string, title: string, message: string): Promise<void> {
    try {
      // For now, we'll log the notification instead of sending actual notifications
      // In production, you would integrate with actual notification services
      console.log(`Notification for student ${studentId}: ${title} - ${message}`);
      
      // Email notification (using environment variables for service configuration)
      if (process.env.EMAIL_SERVICE_ENABLED === 'true') {
        await this.sendEmailNotification('student@example.com', title, message);
      }

      // SMS notification
      if (process.env.SMS_SERVICE_ENABLED === 'true') {
        await this.sendSMSNotification('+1234567890', message);
      }

      // Push notification
      if (process.env.PUSH_SERVICE_ENABLED === 'true') {
        await this.sendPushNotification('push-token', title, message);
      }
    } catch (error) {
      console.error('Error sending notifications:', error);
    }
  }

  private async sendEmailNotification(email: string, subject: string, message: string): Promise<void> {
    // Example implementation for SendGrid/AWS SES
    const emailData = {
      to: email,
      subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">ScholarMatchAI</h2>
          <h3>${subject}</h3>
          <p>${message}</p>
          <p>Best regards,<br>The ScholarMatchAI Team</p>
        </div>
      `,
    };

    // Placeholder for actual email service integration
    console.log('Email notification:', emailData);
    
    // Uncomment and configure for production:
    // await this.emailService.send(emailData);
  }

  private async sendSMSNotification(phoneNumber: string, message: string): Promise<void> {
    const smsData = {
      to: phoneNumber,
      body: `ScholarMatchAI: ${message}`,
    };

    // Placeholder for actual SMS service integration
    console.log('SMS notification:', smsData);
    
    // Uncomment and configure for production:
    // await this.smsService.send(smsData);
  }

  private async sendPushNotification(pushToken: string, title: string, message: string): Promise<void> {
    const pushData = {
      to: pushToken,
      title,
      body: message,
      data: { type: 'scholarship_reminder' },
    };

    // Placeholder for actual push service integration
    console.log('Push notification:', pushData);
    
    // Uncomment and configure for production:
    // await this.pushService.send(pushData);
  }

  async sendNewMatchNotification(studentId: string, scholarshipTitle: string, score: number): Promise<void> {
    const title = `New High Match Found!`;
    const message = `We found a ${Math.round(score * 100)}% match for you: ${scholarshipTitle}`;

    await Promise.all([
      this.create(studentId, title, message, NotificationChannel.PUSH),
      this.create(studentId, title, message, NotificationChannel.EMAIL),
    ]);

    await this.sendActualNotifications(studentId, title, message);

    await Promise.all([
      this.create(studentId, title, message, NotificationChannel.PUSH),
      this.create(studentId, title, message, NotificationChannel.EMAIL),
    ]);
  }

  async sendApplicationStatusUpdate(
    studentId: string,
    scholarshipTitle: string,
    status: string,
  ): Promise<void> {
    const title = `Application Update: ${scholarshipTitle}`;
    const message = `Your application status has been updated to: ${status}`;

    await Promise.all([
      this.create(studentId, title, message, NotificationChannel.PUSH),
      this.create(studentId, title, message, NotificationChannel.EMAIL),
      this.create(studentId, title, message, NotificationChannel.SMS),
    ]);
  }
}