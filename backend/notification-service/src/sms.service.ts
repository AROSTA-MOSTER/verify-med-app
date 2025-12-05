export class SmsService {
    /**
     * Send SMS (stubbed - integrate with Twilio or similar service)
     */
    async sendSms(phoneNumber: string, message: string): Promise<void> {
        // In production, integrate with Twilio or similar SMS service
        // Example with Twilio:
        // const client = require('twilio')(accountSid, authToken);
        // await client.messages.create({
        //     body: message,
        //     from: twilioPhoneNumber,
        //     to: phoneNumber
        // });

        console.log(`[SMS STUB] Would send to ${phoneNumber}: ${message}`);
    }

    /**
     * Send recall SMS notification
     */
    async sendRecallSms(
        phoneNumber: string,
        data: {
            batchNumber: string;
            productName: string;
            severity: string;
        }
    ): Promise<void> {
        const message = `URGENT RECALL: ${data.productName} (Batch ${data.batchNumber}) has been recalled. Severity: ${data.severity}. Contact your pharmacy immediately.`;
        await this.sendSms(phoneNumber, message);
    }

    /**
     * Send verification result SMS
     */
    async sendVerificationSms(
        phoneNumber: string,
        data: {
            productName: string;
            verified: boolean;
        }
    ): Promise<void> {
        const message = data.verified
            ? `PharmaVerify: ${data.productName} is AUTHENTIC.`
            : `PharmaVerify: ${data.productName} could NOT be verified. Exercise caution.`;

        await this.sendSms(phoneNumber, message);
    }

    /**
     * Send USSD notification (placeholder)
     */
    async sendUssd(phoneNumber: string, message: string): Promise<void> {
        // USSD integration would go here
        // This is typically done through a telecom provider API
        console.log(`[USSD STUB] Would send to ${phoneNumber}: ${message}`);
    }
}

export default new SmsService();
