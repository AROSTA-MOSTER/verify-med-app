import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
apiClient.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export interface VerificationResult {
    status: 'authentic' | 'counterfeit' | 'suspicious' | 'unknown';
    product: {
        name: string;
        manufacturer: string;
        batchId: string;
        expiryDate: string;
        manufacturingDate: string;
    };
    blockchain: {
        verified: boolean;
        transactionHash?: string;
        timestamp?: string;
    };
    aiAnalysis?: {
        confidence: number;
        anomalies: string[];
        packagingScore: number;
    };
    warnings?: string[];
}

export interface PhotoAnalysisResult {
    score: number;
    confidence: number;
    anomalyDetected: boolean;
    anomalies: string[];
    boundingBoxes?: Array<{
        x: number;
        y: number;
        width: number;
        height: number;
        label: string;
    }>;
}

/**
 * Verify a product by its ID
 */
export async function verifyProduct(
    productId: string,
    qrData?: string
): Promise<VerificationResult> {
    try {
        const response = await apiClient.post('/verification/verify', {
            productId,
            qrData,
            timestamp: new Date().toISOString(),
        });

        // Save to history
        await saveToHistory(response.data);

        return response.data;
    } catch (error) {
        console.error('Verification API error:', error);
        throw new Error('Failed to verify product');
    }
}

/**
 * Upload packaging photo for AI analysis
 */
export async function uploadPackagingPhoto(
    imageUri: string,
    productId?: string
): Promise<PhotoAnalysisResult> {
    try {
        const formData = new FormData();

        // Extract filename from URI
        const filename = imageUri.split('/').pop() || 'photo.jpg';
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';

        formData.append('image', {
            uri: imageUri,
            name: filename,
            type,
        } as any);

        if (productId) {
            formData.append('productId', productId);
        }

        const response = await apiClient.post('/ai/analyze-packaging', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        return response.data;
    } catch (error) {
        console.error('Photo upload error:', error);
        throw new Error('Failed to analyze packaging photo');
    }
}

/**
 * Get product batch information
 */
export async function getBatchInfo(batchId: string) {
    try {
        const response = await apiClient.get(`/batch/${batchId}`);
        return response.data;
    } catch (error) {
        console.error('Batch info error:', error);
        throw new Error('Failed to fetch batch information');
    }
}

/**
 * Report a counterfeit or suspicious product
 */
export async function reportProduct(
    productId: string,
    reason: string,
    description: string,
    images?: string[]
) {
    try {
        const response = await apiClient.post('/reports/submit', {
            productId,
            reason,
            description,
            images,
            timestamp: new Date().toISOString(),
        });

        return response.data;
    } catch (error) {
        console.error('Report submission error:', error);
        throw new Error('Failed to submit report');
    }
}

/**
 * Save verification to local history
 */
async function saveToHistory(verificationResult: VerificationResult) {
    try {
        const historyItem = {
            id: Date.now().toString(),
            productName: verificationResult.product.name,
            batchId: verificationResult.product.batchId,
            status: verificationResult.status,
            timestamp: new Date().toISOString(),
        };

        const stored = await AsyncStorage.getItem('scan_history');
        const history = stored ? JSON.parse(stored) : [];

        // Add new item at the beginning
        history.unshift(historyItem);

        // Keep only last 50 items
        const trimmedHistory = history.slice(0, 50);

        await AsyncStorage.setItem('scan_history', JSON.stringify(trimmedHistory));
    } catch (error) {
        console.error('Failed to save history:', error);
    }
}

/**
 * Get recall alerts
 */
export async function getRecallAlerts() {
    try {
        const response = await apiClient.get('/recalls/active');
        return response.data;
    } catch (error) {
        console.error('Recall alerts error:', error);
        return [];
    }
}

export default {
    verifyProduct,
    uploadPackagingPhoto,
    getBatchInfo,
    reportProduct,
    getRecallAlerts,
};
