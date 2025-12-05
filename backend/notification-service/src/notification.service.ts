import { Pool } from 'pg';
import emailService from './email.service';
import pushService from './push.service';
import smsService from './sms.service';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

interface NotificationData {
    userId: string;
    type: 'recall' | 'verification' | 'report_update' | 'system';
    title: string;
    message: string;
    data?: Record<string, any>;
    channels?: ('email' | 'push' | 'sms')[];
}

export class NotificationService {
    /**
     * Send notification through multiple channels
     */
    async sendNotification(notificationData: NotificationData): Promise<void> {
        const { userId, type, title, message, data, channels } = notificationData;

        // Get user contact information and preferences
        const user = await this.getUserContactInfo(userId);

        if (!user) {
            throw new Error('User not found');
        }

        // Store notification in database
        await this.storeNotification(userId, type, title, message, data);

        // Determine which channels to use
        const enabledChannels = channels || ['email', 'push'];

        // Send through each channel
        const promises: Promise<void>[] = [];

        if (enabledChannels.includes('email') && user.email) {
            promises.push(this.sendEmailNotification(user.email, type, title, message, data));
        }

        if (enabledChannels.includes('push') && user.deviceToken) {
            promises.push(this.sendPushNotification(user.deviceToken, title, message, data));
        }

        if (enabledChannels.includes('sms') && user.phone) {
            promises.push(this.sendSmsNotification(user.phone, message));
        }

        // Send all notifications concurrently
        await Promise.allSettled(promises);
    }

    /**
     * Broadcast recall notification to all relevant users
     */
    async broadcastRecall(
        batchId: string,
        productName: string,
        reason: string,
        severity: string
    ): Promise<void> {
        // Get batch details
        const batchResult = await pool.query(
            'SELECT batch_number FROM batches WHERE id = $1',
            [batchId]
        );

        if (batchResult.rows.length === 0) {
            throw new Error('Batch not found');
        }

        const batchNumber = batchResult.rows[0].batch_number;

        // Get all users who should be notified (pharmacies, regulators)
        const usersResult = await pool.query(
            `SELECT u.id, u.email, u.name
             FROM users u
             WHERE u.role IN ('pharmacy', 'regulator', 'admin')
             AND u.is_active = true`
        );

        // Send notifications to all users
        const promises = usersResult.rows.map((user) =>
            this.sendNotification({
                userId: user.id,
                type: 'recall',
                title: `URGENT: Product Recall - ${productName}`,
                message: `Batch ${batchNumber} has been recalled. Severity: ${severity}. Reason: ${reason}`,
                data: {
                    batchId,
                    batchNumber,
                    productName,
                    reason,
                    severity,
                },
                channels: ['email', 'push', 'sms'],
            })
        );

        await Promise.allSettled(promises);

        console.log(`Recall notification sent to ${usersResult.rows.length} users`);
    }

    /**
     * Get user notifications
     */
    async getUserNotifications(
        userId: string,
        limit: number = 50,
        offset: number = 0
    ): Promise<any[]> {
        const result = await pool.query(
            `SELECT * FROM notifications
             WHERE user_id = $1
             ORDER BY created_at DESC
             LIMIT $2 OFFSET $3`,
            [userId, limit, offset]
        );

        return result.rows;
    }

    /**
     * Mark notification as read
     */
    async markAsRead(notificationId: string, userId: string): Promise<void> {
        await pool.query(
            `UPDATE notifications
             SET is_read = true
             WHERE id = $1 AND user_id = $2`,
            [notificationId, userId]
        );
    }

    /**
     * Mark all notifications as read
     */
    async markAllAsRead(userId: string): Promise<void> {
        await pool.query(
            `UPDATE notifications
             SET is_read = true
             WHERE user_id = $1 AND is_read = false`,
            [userId]
        );
    }

    /**
     * Get unread notification count
     */
    async getUnreadCount(userId: string): Promise<number> {
        const result = await pool.query(
            `SELECT COUNT(*) as count FROM notifications
             WHERE user_id = $1 AND is_read = false`,
            [userId]
        );

        return parseInt(result.rows[0].count);
    }

    /**
     * Store notification in database
     */
    private async storeNotification(
        userId: string,
        type: string,
        title: string,
        message: string,
        data?: Record<string, any>
    ): Promise<void> {
        await pool.query(
            `INSERT INTO notifications (user_id, type, title, message, data)
             VALUES ($1, $2, $3, $4, $5)`,
            [userId, type, title, message, data ? JSON.stringify(data) : null]
        );
    }

    /**
     * Get user contact information
     */
    private async getUserContactInfo(userId: string): Promise<any> {
        const result = await pool.query(
            `SELECT u.email, u.name, '' as phone, '' as device_token
             FROM users u
             WHERE u.id = $1`,
            [userId]
        );

        return result.rows[0] || null;
    }

    /**
     * Send email notification
     */
    private async sendEmailNotification(
        email: string,
        type: string,
        title: string,
        message: string,
        data?: Record<string, any>
    ): Promise<void> {
        try {
            if (type === 'recall' && data) {
                await emailService.sendRecallNotification(email, {
                    batchNumber: data.batchNumber,
                    productName: data.productName,
                    reason: data.reason,
                    severity: data.severity,
                });
            } else if (type === 'verification' && data) {
                await emailService.sendVerificationResult(email, {
                    productName: data.productName,
                    batchNumber: data.batchNumber,
                    status: data.status,
                    verified: data.verified,
                });
            } else if (type === 'report_update' && data) {
                await emailService.sendReportUpdate(email, {
                    reportId: data.reportId,
                    status: data.status,
                    resolutionNotes: data.resolutionNotes,
                });
            } else {
                // Generic email
                await emailService.sendEmail(email, title, `<p>${message}</p>`);
            }
        } catch (error) {
            console.error('Email notification failed:', error);
        }
    }

    /**
     * Send push notification
     */
    private async sendPushNotification(
        deviceToken: string,
        title: string,
        message: string,
        data?: Record<string, any>
    ): Promise<void> {
        try {
            const dataStrings: Record<string, string> = {};
            if (data) {
                Object.keys(data).forEach((key) => {
                    dataStrings[key] = String(data[key]);
                });
            }
            await pushService.sendToDevice(deviceToken, title, message, dataStrings);
        } catch (error) {
            console.error('Push notification failed:', error);
        }
    }

    /**
     * Send SMS notification
     */
    private async sendSmsNotification(phone: string, message: string): Promise<void> {
        try {
            await smsService.sendSms(phone, message);
        } catch (error) {
            console.error('SMS notification failed:', error);
        }
    }
}

export default new NotificationService();
