import { Router, Request, Response } from 'express';
import { validationResult } from 'express-validator';
import notificationService from './notification.service';
import { Pool } from 'pg';

const router = Router();
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

/**
 * POST /send - Send notification
 */
router.post('/send', async (req: Request, res: Response) => {
    try {
        const { userId, type, title, message, data, channels } = req.body;

        await notificationService.sendNotification({
            userId,
            type,
            title,
            message,
            data,
            channels,
        });

        res.json({ message: 'Notification sent successfully' });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * POST /recalls - Broadcast recall notification
 */
router.post('/recalls', async (req: Request, res: Response) => {
    try {
        const { batchId, productName, reason, severity } = req.body;

        // Create recall record
        const result = await pool.query(
            `INSERT INTO recalls (batch_id, reason, severity, status)
             VALUES ($1, $2, $3, 'active')
             RETURNING id, blockchain_tx_hash`,
            [batchId, reason, severity]
        );

        // Broadcast notification
        await notificationService.broadcastRecall(batchId, productName, reason, severity);

        res.json({
            message: 'Recall issued and notifications sent',
            recallId: result.rows[0].id,
        });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * POST /reports - Handle report submission
 */
router.post('/reports', async (req: Request, res: Response) => {
    try {
        const { productId, batchId, reporterId, reportType, description, images, location } =
            req.body;

        // Create report
        const result = await pool.query(
            `INSERT INTO reports (
                product_id, batch_id, reporter_id, report_type, description,
                images, location_lat, location_lng, status
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
            RETURNING id`,
            [
                productId,
                batchId,
                reporterId,
                reportType,
                description,
                images ? JSON.stringify(images) : null,
                location?.lat,
                location?.lng,
            ]
        );

        res.status(201).json({
            message: 'Report submitted successfully',
            reportId: result.rows[0].id,
        });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * GET /reports - Get reports
 */
router.get('/reports', async (req: Request, res: Response) => {
    try {
        const { status, reportType, limit = 50, offset = 0 } = req.query;

        let query = 'SELECT * FROM reports WHERE 1=1';
        const params: any[] = [];
        let paramIndex = 1;

        if (status) {
            query += ` AND status = $${paramIndex}`;
            params.push(status);
            paramIndex++;
        }

        if (reportType) {
            query += ` AND report_type = $${paramIndex}`;
            params.push(reportType);
            paramIndex++;
        }

        query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
        params.push(limit, offset);

        const result = await pool.query(query, params);

        res.json({
            reports: result.rows,
            count: result.rows.length,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /recalls/active - Get active recalls
 */
router.get('/recalls/active', async (req: Request, res: Response) => {
    try {
        const result = await pool.query(
            `SELECT r.*, b.batch_number, p.name as product_name
             FROM recalls r
             JOIN batches b ON r.batch_id = b.id
             JOIN products p ON r.product_id = p.id
             WHERE r.status = 'active'
             ORDER BY r.issued_at DESC`
        );

        res.json({
            recalls: result.rows,
            count: result.rows.length,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /user/:userId - Get user notifications
 */
router.get('/user/:userId', async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const { limit = 50, offset = 0 } = req.query;

        const notifications = await notificationService.getUserNotifications(
            userId,
            parseInt(limit as string),
            parseInt(offset as string)
        );

        const unreadCount = await notificationService.getUnreadCount(userId);

        res.json({
            notifications,
            unreadCount,
            count: notifications.length,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * PUT /:notificationId/read - Mark notification as read
 */
router.put('/:notificationId/read', async (req: Request, res: Response) => {
    try {
        const { notificationId } = req.params;
        const { userId } = req.body;

        await notificationService.markAsRead(notificationId, userId);

        res.json({ message: 'Notification marked as read' });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * PUT /user/:userId/read-all - Mark all notifications as read
 */
router.put('/user/:userId/read-all', async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;

        await notificationService.markAllAsRead(userId);

        res.json({ message: 'All notifications marked as read' });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

export default router;
