import { Request, Response } from 'express';
import batchService from './batch.service';

export class BatchController {
    /**
     * Create new batch
     */
    async createBatch(req: Request, res: Response): Promise<void> {
        try {
            const batch = await batchService.createBatch(req.body);
            res.status(201).json({
                message: 'Batch created successfully',
                batch,
            });
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    /**
     * Get batch by ID
     */
    async getBatch(req: Request, res: Response): Promise<void> {
        try {
            const { batchId } = req.params;
            const batch = await batchService.getBatchById(batchId);

            if (!batch) {
                res.status(404).json({ error: 'Batch not found' });
                return;
            }

            res.json({ batch });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Get batch by batch number
     */
    async getBatchByNumber(req: Request, res: Response): Promise<void> {
        try {
            const { batchNumber } = req.params;
            const batch = await batchService.getBatchByNumber(batchNumber);

            if (!batch) {
                res.status(404).json({ error: 'Batch not found' });
                return;
            }

            res.json({ batch });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Get batches by product
     */
    async getBatchesByProduct(req: Request, res: Response): Promise<void> {
        try {
            const { productId } = req.params;
            const batches = await batchService.getBatchesByProduct(productId);
            res.json({ batches, count: batches.length });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Get batches by manufacturer
     */
    async getBatchesByManufacturer(req: Request, res: Response): Promise<void> {
        try {
            const { manufacturerId } = req.params;
            const batches = await batchService.getBatchesByManufacturer(manufacturerId);
            res.json({ batches, count: batches.length });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Update batch status
     */
    async updateBatchStatus(req: Request, res: Response): Promise<void> {
        try {
            const { batchId } = req.params;
            const { status, reason } = req.body;

            const batch = await batchService.updateBatchStatus(batchId, status, reason);

            res.json({
                message: 'Batch status updated successfully',
                batch,
            });
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    /**
     * Attest batch to blockchain
     */
    async attestBatch(req: Request, res: Response): Promise<void> {
        try {
            const { batchId } = req.params;

            const result = await batchService.attestBatch(batchId);

            res.json({
                message: 'Batch attested to blockchain successfully',
                txId: result.txId,
                batch: result.batch,
            });
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    /**
     * Recall batch
     */
    async recallBatch(req: Request, res: Response): Promise<void> {
        try {
            const { batchId } = req.params;
            const { reason, severity, issuedBy } = req.body;

            await batchService.recallBatch(batchId, reason, severity, issuedBy);

            res.json({
                message: 'Batch recalled successfully',
            });
        } catch (error: any) {
            res.status(400).json({ error: error.message });
        }
    }

    /**
     * Get batch statistics
     */
    async getBatchStatistics(req: Request, res: Response): Promise<void> {
        try {
            const { manufacturerId } = req.query;

            const stats = await batchService.getBatchStatistics(
                manufacturerId as string | undefined
            );

            res.json({ statistics: stats });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Check and update expired batches
     */
    async checkExpiredBatches(req: Request, res: Response): Promise<void> {
        try {
            const count = await batchService.checkExpiredBatches();

            res.json({
                message: `${count} batch(es) marked as expired`,
                count,
            });
        } catch (error: any) {
            res.status(500).json({ error: error.message });
        }
    }
}

export default new BatchController();
