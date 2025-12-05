import * as admin from 'firebase-admin';

export class PushService {
    private initialized: boolean = false;

    constructor() {
        this.initializeFirebase();
    }

    /**
     * Initialize Firebase Admin SDK
     */
    private initializeFirebase(): void {
        try {
            // Check if Firebase credentials are provided
            const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;

            if (!serviceAccount) {
                console.warn('Firebase credentials not provided. Push notifications will be disabled.');
                return;
            }

            admin.initializeApp({
                credential: admin.credential.cert(JSON.parse(serviceAccount)),
            });

            this.initialized = true;
            console.log('✅ Firebase initialized successfully');
        } catch (error) {
            console.error('Failed to initialize Firebase:', error);
            console.warn('Push notifications will be disabled');
        }
    }

    /**
     * Send push notification to a single device
     */
    async sendToDevice(
        deviceToken: string,
        title: string,
        body: string,
        data?: Record<string, string>
    ): Promise<void> {
        if (!this.initialized) {
            console.warn('Push notification skipped: Firebase not initialized');
            return;
        }

        try {
            const message: admin.messaging.Message = {
                notification: {
                    title,
                    body,
                },
                data: data || {},
                token: deviceToken,
            };

            await admin.messaging().send(message);
            console.log(`Push notification sent to device: ${deviceToken.substring(0, 10)}...`);
        } catch (error) {
            console.error('Failed to send push notification:', error);
            throw new Error('Failed to send push notification');
        }
    }

    /**
     * Send push notification to multiple devices
     */
    async sendToMultipleDevices(
        deviceTokens: string[],
        title: string,
        body: string,
        data?: Record<string, string>
    ): Promise<void> {
        if (!this.initialized) {
            console.warn('Push notifications skipped: Firebase not initialized');
            return;
        }

        if (deviceTokens.length === 0) {
            return;
        }

        try {
            const message: admin.messaging.MulticastMessage = {
                notification: {
                    title,
                    body,
                },
                data: data || {},
                tokens: deviceTokens,
            };

            const response = await admin.messaging().sendEachForMulticast(message);
            console.log(`Push notifications sent: ${response.successCount}/${deviceTokens.length}`);

            if (response.failureCount > 0) {
                console.warn(`Failed to send ${response.failureCount} notifications`);
            }
        } catch (error) {
            console.error('Failed to send push notifications:', error);
            throw new Error('Failed to send push notifications');
        }
    }

    /**
     * Send recall notification
     */
    async sendRecallNotification(
        deviceTokens: string[],
        data: {
            batchNumber: string;
            productName: string;
            severity: string;
        }
    ): Promise<void> {
        await this.sendToMultipleDevices(
            deviceTokens,
            '⚠️ Product Recall Alert',
            `${data.productName} (Batch ${data.batchNumber}) has been recalled. Severity: ${data.severity}`,
            {
                type: 'recall',
                batchNumber: data.batchNumber,
                productName: data.productName,
                severity: data.severity,
            }
        );
    }

    /**
     * Send verification result notification
     */
    async sendVerificationNotification(
        deviceToken: string,
        data: {
            productName: string;
            verified: boolean;
        }
    ): Promise<void> {
        const title = data.verified ? '✅ Product Verified' : '⚠️ Verification Failed';
        const body = data.verified
            ? `${data.productName} is authentic`
            : `${data.productName} could not be verified`;

        await this.sendToDevice(deviceToken, title, body, {
            type: 'verification',
            productName: data.productName,
            verified: data.verified.toString(),
        });
    }

    /**
     * Send report update notification
     */
    async sendReportUpdateNotification(
        deviceToken: string,
        data: {
            reportId: string;
            status: string;
        }
    ): Promise<void> {
        await this.sendToDevice(
            deviceToken,
            'Report Update',
            `Your report has been updated to: ${data.status}`,
            {
                type: 'report_update',
                reportId: data.reportId,
                status: data.status,
            }
        );
    }
}

export default new PushService();
