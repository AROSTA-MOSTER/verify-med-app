import { Router } from 'express';
import axios from 'axios';

const router = Router();

// Service URLs (from environment or defaults)
const VERIFICATION_SERVICE = process.env.VERIFICATION_SERVICE_URL || 'http://localhost:3001';
const BATCH_SERVICE = process.env.BATCH_SERVICE_URL || 'http://localhost:3002';
const AUTH_SERVICE = process.env.AUTH_SERVICE_URL || 'http://localhost:3003';
const NOTIFICATION_SERVICE = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3004';
const AI_SERVICE = process.env.AI_SERVICE_URL || 'http://localhost:5000';

// Verification routes
router.post('/verification/verify', async (req, res) => {
    try {
        const response = await axios.post(`${VERIFICATION_SERVICE}/verify`, req.body);
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'Verification failed',
            message: error.message,
        });
    }
});

router.get('/verification/:productId', async (req, res) => {
    try {
        const response = await axios.get(`${VERIFICATION_SERVICE}/${req.params.productId}`);
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'Failed to fetch verification',
            message: error.message,
        });
    }
});

// Batch routes
router.get('/batch/:batchId', async (req, res) => {
    try {
        const response = await axios.get(`${BATCH_SERVICE}/${req.params.batchId}`);
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'Failed to fetch batch',
            message: error.message,
        });
    }
});

router.post('/batch/create', async (req, res) => {
    try {
        const response = await axios.post(`${BATCH_SERVICE}/create`, req.body);
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'Failed to create batch',
            message: error.message,
        });
    }
});

router.post('/batch/:batchId/attest', async (req, res) => {
    try {
        const response = await axios.post(`${BATCH_SERVICE}/${req.params.batchId}/attest`, req.body);
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'Failed to attest batch',
            message: error.message,
        });
    }
});

// Authentication routes
router.post('/auth/login', async (req, res) => {
    try {
        const response = await axios.post(`${AUTH_SERVICE}/login`, req.body);
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'Login failed',
            message: error.message,
        });
    }
});

router.post('/auth/register', async (req, res) => {
    try {
        const response = await axios.post(`${AUTH_SERVICE}/register`, req.body);
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'Registration failed',
            message: error.message,
        });
    }
});

// AI Analysis routes
router.post('/ai/analyze-packaging', async (req, res) => {
    try {
        const response = await axios.post(`${AI_SERVICE}/analyze`, req.body, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'AI analysis failed',
            message: error.message,
        });
    }
});

// Reports routes
router.post('/reports/submit', async (req, res) => {
    try {
        const response = await axios.post(`${NOTIFICATION_SERVICE}/reports`, req.body);
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'Failed to submit report',
            message: error.message,
        });
    }
});

router.get('/reports', async (req, res) => {
    try {
        const response = await axios.get(`${NOTIFICATION_SERVICE}/reports`, {
            params: req.query,
        });
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'Failed to fetch reports',
            message: error.message,
        });
    }
});

// Recalls routes
router.get('/recalls/active', async (req, res) => {
    try {
        const response = await axios.get(`${NOTIFICATION_SERVICE}/recalls/active`);
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'Failed to fetch recalls',
            message: error.message,
        });
    }
});

router.post('/recalls/issue', async (req, res) => {
    try {
        const response = await axios.post(`${NOTIFICATION_SERVICE}/recalls`, req.body);
        res.json(response.data);
    } catch (error: any) {
        res.status(error.response?.status || 500).json({
            error: 'Failed to issue recall',
            message: error.message,
        });
    }
});

export default router;
