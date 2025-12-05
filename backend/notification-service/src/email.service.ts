import nodemailer, { Transporter } from 'nodemailer';
import fs from 'fs';
import path from 'path';

export class EmailService {
    private transporter: Transporter;

    constructor() {
        // Initialize email transporter
        this.transporter = nodemailer.createTransporter({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    /**
     * Send email
     */
    async sendEmail(
        to: string,
        subject: string,
        html: string,
        text?: string
    ): Promise<void> {
        try {
            await this.transporter.sendMail({
                from: process.env.SMTP_FROM || 'noreply@pharmaverify.com',
                to,
                subject,
                html,
                text: text || this.stripHtml(html),
            });

            console.log(`Email sent to ${to}: ${subject}`);
        } catch (error) {
            console.error('Failed to send email:', error);
            throw new Error('Failed to send email');
        }
    }

    /**
     * Send recall notification email
     */
    async sendRecallNotification(
        to: string,
        data: {
            batchNumber: string;
            productName: string;
            reason: string;
            severity: string;
        }
    ): Promise<void> {
        const template = this.getRecallTemplate(data);
        await this.sendEmail(
            to,
            `URGENT: Product Recall - ${data.productName}`,
            template
        );
    }

    /**
     * Send verification result email
     */
    async sendVerificationResult(
        to: string,
        data: {
            productName: string;
            batchNumber: string;
            status: string;
            verified: boolean;
        }
    ): Promise<void> {
        const template = this.getVerificationTemplate(data);
        await this.sendEmail(
            to,
            `Verification Result - ${data.productName}`,
            template
        );
    }

    /**
     * Send report update email
     */
    async sendReportUpdate(
        to: string,
        data: {
            reportId: string;
            status: string;
            resolutionNotes?: string;
        }
    ): Promise<void> {
        const template = this.getReportUpdateTemplate(data);
        await this.sendEmail(
            to,
            `Report Update - ${data.reportId}`,
            template
        );
    }

    /**
     * Get recall email template
     */
    private getRecallTemplate(data: any): string {
        return `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #dc2626; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9fafb; }
        .alert { background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>⚠️ PRODUCT RECALL ALERT</h1>
        </div>
        <div class="content">
            <div class="alert">
                <h2>Severity: ${data.severity.toUpperCase()}</h2>
            </div>
            <p><strong>Product:</strong> ${data.productName}</p>
            <p><strong>Batch Number:</strong> ${data.batchNumber}</p>
            <p><strong>Reason:</strong> ${data.reason}</p>
            <p>Please take immediate action to remove this product from circulation.</p>
            <p>For more information, please contact your regulatory authority.</p>
        </div>
        <div class="footer">
            <p>PharmaVerify - Pharmaceutical Verification System</p>
            <p>This is an automated notification. Please do not reply to this email.</p>
        </div>
    </div>
</body>
</html>
        `;
    }

    /**
     * Get verification email template
     */
    private getVerificationTemplate(data: any): string {
        const statusColor = data.verified ? '#10b981' : '#dc2626';
        const statusText = data.verified ? 'AUTHENTIC' : 'SUSPICIOUS';

        return `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: ${statusColor}; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9fafb; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Verification Result: ${statusText}</h1>
        </div>
        <div class="content">
            <p><strong>Product:</strong> ${data.productName}</p>
            <p><strong>Batch Number:</strong> ${data.batchNumber}</p>
            <p><strong>Status:</strong> ${data.status}</p>
            ${data.verified ?
                '<p>This product has been verified as authentic.</p>' :
                '<p>⚠️ This product could not be verified. Please exercise caution.</p>'
            }
        </div>
        <div class="footer">
            <p>PharmaVerify - Pharmaceutical Verification System</p>
        </div>
    </div>
</body>
</html>
        `;
    }

    /**
     * Get report update email template
     */
    private getReportUpdateTemplate(data: any): string {
        return `
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #6366f1; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9fafb; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Report Update</h1>
        </div>
        <div class="content">
            <p><strong>Report ID:</strong> ${data.reportId}</p>
            <p><strong>New Status:</strong> ${data.status}</p>
            ${data.resolutionNotes ? `<p><strong>Notes:</strong> ${data.resolutionNotes}</p>` : ''}
            <p>Thank you for your contribution to pharmaceutical safety.</p>
        </div>
        <div class="footer">
            <p>PharmaVerify - Pharmaceutical Verification System</p>
        </div>
    </div>
</body>
</html>
        `;
    }

    /**
     * Strip HTML tags from text
     */
    private stripHtml(html: string): string {
        return html.replace(/<[^>]*>/g, '');
    }
}

export default new EmailService();
