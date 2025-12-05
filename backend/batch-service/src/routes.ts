import { Router } from 'express';
import { validationResult } from 'express-validator';
import batchController from './batch.controller';
import {
    createBatchValidation,
    updateStatusValidation,
    recallBatchValidation,
} from './validators';

const router = Router();

/**
 * POST /create - Create new batch
 */
router.post('/create', createBatchValidation, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
    }
    await batchController.createBatch(req, res);
});

/**
 * GET /:batchId - Get batch by ID
 */
router.get('/:batchId', async (req, res) => {
    await batchController.getBatch(req, res);
});

/**
 * GET /number/:batchNumber - Get batch by batch number
 */
router.get('/number/:batchNumber', async (req, res) => {
    await batchController.getBatchByNumber(req, res);
});

/**
 * GET /product/:productId - Get batches by product
 */
router.get('/product/:productId', async (req, res) => {
    await batchController.getBatchesByProduct(req, res);
});

/**
 * GET /manufacturer/:manufacturerId - Get batches by manufacturer
 */
router.get('/manufacturer/:manufacturerId', async (req, res) => {
    await batchController.getBatchesByManufacturer(req, res);
});

/**
 * PUT /:batchId/status - Update batch status
 */
router.put('/:batchId/status', updateStatusValidation, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
    }
    await batchController.updateBatchStatus(req, res);
});

/**
 * POST /:batchId/attest - Attest batch to blockchain
 */
router.post('/:batchId/attest', async (req, res) => {
    await batchController.attestBatch(req, res);
});

/**
 * POST /:batchId/recall - Recall batch
 */
router.post('/:batchId/recall', recallBatchValidation, async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
    }
    await batchController.recallBatch(req, res);
});

/**
 * GET /stats - Get batch statistics
 */
router.get('/stats', async (req, res) => {
    await batchController.getBatchStatistics(req, res);
});

/**
 * POST /check-expired - Check and update expired batches
 */
router.post('/check-expired', async (req, res) => {
    await batchController.checkExpiredBatches(req, res);
});

export default router;
