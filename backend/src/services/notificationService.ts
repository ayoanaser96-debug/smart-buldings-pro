import nodemailer from 'nodemailer';
import twilio from 'twilio';
import webpush from 'web-push';
import { IAlert, AlertSeverity } from '../models/Alert';
import { IUser } from '../models/User';
import { ISite } from '../models/Site';
import logger from '../utils/logger';
import { Organization } from '../models/Organization';

// Email configuration interface
interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

// SMS configuration interface
interface SMSConfig {
  accountSid: string;
  authToken: string;
  fromNumber: string;
}

// Push notification configuration interface
interface PushConfig {
  publicVapidKey: string;
  privateVapidKey: string;
  subject: string;
}

// Notification template interface
interface NotificationTemplate {
  subject: string;
  message: string;
  html?: string;
}

// Notification result interface
interface NotificationResult {
  success: boolean;
  messageId?: string;
  error?: string;
  timestamp: Date;
}

class NotificationService {
  private emailTransporter: nodemailer.Transporter | null = null;
  private twilioClient: any = null;
  private pushConfig: PushConfig | null = null;

  constructor() {
    this.initializeServices();
  }

  /**
   * Initialize notification services
   */
  private async initializeServices(): Promise<void> {
    try {
      // Initialize email service
      if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
        const emailConfig: EmailConfig = {
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD
          }
        };

        this.emailTransporter = nodemailer.createTransporter(emailConfig);
        
        // Verify email configuration
        await this.emailTransporter.verify();
        logger.info('Email service initialized successfully');
      }

      // Initialize SMS service (Twilio)
      if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
        const smsConfig: SMSConfig = {
          accountSid: process.env.TWILIO_ACCOUNT_SID,
          authToken: process.env.TWILIO_AUTH_TOKEN,
          fromNumber: process.env.TWILIO_FROM_NUMBER || ''
        };

        this.twilioClient = twilio(smsConfig.accountSid, smsConfig.authToken);
        logger.info('SMS service initialized successfully');
      }

      // Initialize push notification service
      if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
        this.pushConfig = {
          publicVapidKey: process.env.VAPID_PUBLIC_KEY,
          privateVapidKey: process.env.VAPID_PRIVATE_KEY,
          subject: process.env.VAPID_SUBJECT || 'Smart Building System'
        };

        webpush.setVapidDetails(
          `mailto:${process.env.VAPID_SUBJECT}`,
          this.pushConfig.publicVapidKey,
          this.pushConfig.privateVapidKey
        );
        logger.info('Push notification service initialized successfully');
      }
    } catch (error) {
      logger.error('Failed to initialize notification services:', error);
    }
  }

  /**
   * Send alert notifications to appropriate recipients
   */
  public async sendAlertNotifications(alert: IAlert, site: ISite): Promise<void> {
    try {
      // Get organization settings
      const organization = await Organization.findById(site.organizationId);
      if (!organization) {
        logger.error(`Organization not found for site: ${site._id}`);
        return;
      }

      // Get notification recipients based on alert severity and site
      const recipients = await this.getAlertRecipients(alert, site, organization);

      // Prepare notification template
      const template = this.generateNotificationTemplate(alert, site);

      // Send notifications based on organization preferences
      const promises: Promise<void>[] = [];

      if (organization.settings.notifications.email && this.emailTransporter) {
        promises.push(this.sendEmailNotifications(alert, recipients, template));
      }

      if (organization.settings.notifications.sms && this.twilioClient) {
        promises.push(this.sendSMSNotifications(alert, recipients, template));
      }

      if (organization.settings.notifications.push && this.pushConfig) {
        promises.push(this.sendPushNotifications(alert, recipients, template));
      }

      await Promise.allSettled(promises);
    } catch (error) {
      logger.error('Failed to send alert notifications:', error);
    }
  }

  /**
   * Get recipients for alert notifications
   */
  private async getAlertRecipients(
    alert: IAlert, 
    site: ISite, 
    organization: any
  ): Promise<IUser[]> {
    const User = await import('../models/User');
    
    // Base query for users in the organization
    const query: any = {
      organizationId: organization._id,
      status: 'active'
    };

    // Filter by site access if alert is site-specific
    if (alert.siteId) {
      query.$or = [
        { sites: alert.siteId },
        { role: { $in: ['super_admin', 'org_admin'] } }
      ];
    }

    // Get users based on alert severity
    const severityRoles: { [key in AlertSeverity]: string[] } = {
      [AlertSeverity.INFO]: ['facility_manager', 'technician', 'org_admin', 'super_admin'],
      [AlertSeverity.WARNING]: ['facility_manager', 'org_admin', 'super_admin'],
      [AlertSeverity.CRITICAL]: ['org_admin', 'super_admin'],
      [AlertSeverity.EMERGENCY]: ['org_admin', 'super_admin']
    };

    query.role = { $in: severityRoles[alert.severity] };

    const users = await User.User.find(query)
      .populate('profile')
      .lean();

    return users;
  }

  /**
   * Generate notification template for alert
   */
  private generateNotificationTemplate(alert: IAlert, site: ISite): NotificationTemplate {
    const severityEmoji: { [key in AlertSeverity]: string } = {
      [AlertSeverity.INFO]: 'ℹ️',
      [AlertSeverity.WARNING]: '⚠️',
      [AlertSeverity.CRITICAL]: '🚨',
      [AlertSeverity.EMERGENCY]: '🆘'
    };

    const emoji = severityEmoji[alert.severity];
    const location = alert.fullLocation;
    const time = new Date().toLocaleString();

    const subject = `${emoji} ${alert.severity.toUpperCase()} Alert: ${alert.title}`;
    
    const message = `
Alert Details:
• Severity: ${alert.severity.toUpperCase()}
• Location: ${location}
• Site: ${site.name}
• Description: ${alert.description}
• Time: ${time}

${alert.details.currentValue !== undefined ? `• Current Value: ${alert.details.currentValue} ${alert.details.unit || ''}` : ''}
${alert.details.threshold !== undefined ? `• Threshold: ${alert.details.threshold} ${alert.details.unit || ''}` : ''}

Please take appropriate action based on your organization's procedures.
    `.trim();

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: ${this.getSeverityColor(alert.severity)}; color: white; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">${emoji} ${alert.severity.toUpperCase()} ALERT</h1>
          <h2 style="margin: 10px 0 0 0; font-size: 18px; font-weight: normal;">${alert.title}</h2>
        </div>
        
        <div style="padding: 20px; background: #f9f9f9;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr style="border-bottom: 1px solid #ddd;">
              <td style="padding: 10px; font-weight: bold; width: 30%;">Location:</td>
              <td style="padding: 10px;">${location}</td>
            </tr>
            <tr style="border-bottom: 1px solid #ddd;">
              <td style="padding: 10px; font-weight: bold;">Site:</td>
              <td style="padding: 10px;">${site.name}</td>
            </tr>
            <tr style="border-bottom: 1px solid #ddd;">
              <td style="padding: 10px; font-weight: bold;">Time:</td>
              <td style="padding: 10px;">${time}</td>
            </tr>
            ${alert.details.currentValue !== undefined ? `
            <tr style="border-bottom: 1px solid #ddd;">
              <td style="padding: 10px; font-weight: bold;">Current Value:</td>
              <td style="padding: 10px;">${alert.details.currentValue} ${alert.details.unit || ''}</td>
            </tr>
            ` : ''}
            ${alert.details.threshold !== undefined ? `
            <tr style="border-bottom: 1px solid #ddd;">
              <td style="padding: 10px; font-weight: bold;">Threshold:</td>
              <td style="padding: 10px;">${alert.details.threshold} ${alert.details.unit || ''}</td>
            </tr>
            ` : ''}
          </table>
        </div>
        
        <div style="padding: 20px; background: white;">
          <h3>Description:</h3>
          <p>${alert.description}</p>
        </div>
        
        <div style="padding: 20px; background: #f0f0f0; text-align: center; font-size: 12px; color: #666;">
          Smart Building Management System Alert
        </div>
      </div>
    `;

    return { subject, message, html };
  }

  /**
   * Send email notifications
   */
  private async sendEmailNotifications(
    alert: IAlert,
    recipients: IUser[],
    template: NotificationTemplate
  ): Promise<void> {
    if (!this.emailTransporter) return;

    const emailRecipients = recipients
      .filter(user => user.profile?.email)
      .map(user => user.profile.email);

    if (emailRecipients.length === 0) return;

    try {
      const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: emailRecipients,
        subject: template.subject,
        text: template.message,
        html: template.html
      };

      const result = await this.emailTransporter.sendMail(mailOptions);
      
      await alert.updateNotificationStatus('email', true, {
        messageId: result.messageId,
        recipients: emailRecipients
      });

      logger.info(`Email notifications sent for alert ${alert._id} to ${emailRecipients.length} recipients`);
    } catch (error) {
      await alert.updateNotificationStatus('email', false, { error: error.message });
      logger.error('Failed to send email notifications:', error);
    }
  }

  /**
   * Send SMS notifications
   */
  private async sendSMSNotifications(
    alert: IAlert,
    recipients: IUser[],
    template: NotificationTemplate
  ): Promise<void> {
    if (!this.twilioClient) return;

    const smsRecipients = recipients
      .filter(user => user.profile?.phone)
      .map(user => user.profile.phone);

    if (smsRecipients.length === 0) return;

    const messageIds: string[] = [];
    const errors: string[] = [];

    // Send SMS to each recipient individually
    for (const phoneNumber of smsRecipients) {
      try {
        const message = await this.twilioClient.messages.create({
          body: `${template.subject}\n\n${template.message}`.substring(0, 1600), // SMS length limit
          from: process.env.TWILIO_FROM_NUMBER,
          to: phoneNumber
        });

        messageIds.push(message.sid);
      } catch (error) {
        errors.push(`Failed to send to ${phoneNumber}: ${error.message}`);
        logger.error(`SMS notification failed for ${phoneNumber}:`, error);
      }
    }

    const success = messageIds.length > 0;
    await alert.updateNotificationStatus('sms', success, {
      messageIds,
      recipients: smsRecipients,
      error: errors.join('; ')
    });

    if (success) {
      logger.info(`SMS notifications sent for alert ${alert._id} to ${messageIds.length} recipients`);
    }
  }

  /**
   * Send push notifications
   */
  private async sendPushNotifications(
    alert: IAlert,
    recipients: IUser[],
    template: NotificationTemplate
  ): Promise<void> {
    if (!this.pushConfig) return;

    const User = await import('../models/User');
    
    // Get push subscriptions for recipients
    const usersWithPushTokens = await User.User.find({
      _id: { $in: recipients.map(r => r._id) },
      'pushSubscriptions.0': { $exists: true }
    });

    if (usersWithPushTokens.length === 0) return;

    const payload = JSON.stringify({
      title: template.subject,
      body: alert.description,
      icon: '/icon-192x192.png',
      badge: '/badge-72x72.png',
      tag: `alert-${alert._id}`,
      data: {
        alertId: alert._id,
        siteId: alert.siteId,
        severity: alert.severity,
        url: `/alerts/${alert._id}`
      },
      actions: [
        {
          action: 'view',
          title: 'View Alert'
        },
        {
          action: 'acknowledge',
          title: 'Acknowledge'
        }
      ]
    });

    const messageIds: string[] = [];
    const errors: string[] = [];

    // Send push notification to each user's devices
    for (const user of usersWithPushTokens) {
      if (!user.pushSubscriptions?.length) continue;

      for (const subscription of user.pushSubscriptions) {
        try {
          const result = await webpush.sendNotification(subscription, payload);
          messageIds.push(`${user._id}-${subscription.endpoint.slice(-10)}`);
        } catch (error) {
          errors.push(`Failed to send to user ${user._id}: ${error.message}`);
          logger.error(`Push notification failed for user ${user._id}:`, error);
        }
      }
    }

    const success = messageIds.length > 0;
    await alert.updateNotificationStatus('push', success, {
      messageIds,
      devices: messageIds,
      error: errors.join('; ')
    });

    if (success) {
      logger.info(`Push notifications sent for alert ${alert._id} to ${messageIds.length} devices`);
    }
  }

  /**
   * Get color for alert severity
   */
  private getSeverityColor(severity: AlertSeverity): string {
    const colors = {
      [AlertSeverity.INFO]: '#17a2b8',
      [AlertSeverity.WARNING]: '#ffc107',
      [AlertSeverity.CRITICAL]: '#dc3545',
      [AlertSeverity.EMERGENCY]: '#6f42c1'
    };
    return colors[severity];
  }

  /**
   * Send test notification
   */
  public async sendTestNotification(
    type: 'email' | 'sms' | 'push',
    recipient: string
  ): Promise<NotificationResult> {
    const timestamp = new Date();
    
    try {
      switch (type) {
        case 'email':
          if (!this.emailTransporter) {
            throw new Error('Email service not configured');
          }

          const emailResult = await this.emailTransporter.sendMail({
            from: process.env.SMTP_FROM || process.env.SMTP_USER,
            to: recipient,
            subject: 'Test Notification - Smart Building System',
            text: 'This is a test notification from the Smart Building Management System.',
            html: '<p>This is a test notification from the <strong>Smart Building Management System</strong>.</p>'
          });

          return {
            success: true,
            messageId: emailResult.messageId,
            timestamp
          };

        case 'sms':
          if (!this.twilioClient) {
            throw new Error('SMS service not configured');
          }

          const smsResult = await this.twilioClient.messages.create({
            body: 'Test notification from Smart Building Management System.',
            from: process.env.TWILIO_FROM_NUMBER,
            to: recipient
          });

          return {
            success: true,
            messageId: smsResult.sid,
            timestamp
          };

        case 'push':
          if (!this.pushConfig) {
            throw new Error('Push notification service not configured');
          }

          const payload = JSON.stringify({
            title: 'Test Notification',
            body: 'This is a test notification from the Smart Building Management System.',
            icon: '/icon-192x192.png'
          });

          // recipient should be a push subscription object for push notifications
          await webpush.sendNotification(JSON.parse(recipient), payload);

          return {
            success: true,
            messageId: `test-${Date.now()}`,
            timestamp
          };

        default:
          throw new Error(`Unsupported notification type: ${type}`);
      }
    } catch (error) {
      logger.error(`Test notification failed for ${type}:`, error);
      return {
        success: false,
        error: error.message,
        timestamp
      };
    }
  }

  /**
   * Get service status
   */
  public getServiceStatus(): {
    email: boolean;
    sms: boolean;
    push: boolean;
  } {
    return {
      email: !!this.emailTransporter,
      sms: !!this.twilioClient,
      push: !!this.pushConfig
    };
  }
}

export const notificationService = new NotificationService();
export default notificationService;



