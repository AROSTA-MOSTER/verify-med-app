import axios from 'axios';
import Redis from 'ioredis';
import { BlockFrostAPI } from '@blockfrost/blockfrost-js';

const redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
});

const blockfrost = new BlockFrostAPI({
    projectId: process.env.BLOCKFROST_PROJECT_ID || 'your-project-id',
    network: process.env.CARDANO_NETWORK as any || 'mainnet',
});

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000';

interface VerificationRequest {
    productId: string;
    qrData?: string;
    timestamp: string;
}

interface VerificationResult {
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

export class VerificationService {
    /**
     * Verify a product by checking blockchain records and AI analysis
     */
    async verifyProduct(request: VerificationRequest): Promise<VerificationResult> {
        const { productId, qrData } = request;

        // Check cache first
        const cached = await this.getFromCache(productId);
        if (cached) {
            console.log('Returning cached verification result');
            return cached;
        }

        // Fetch product data from database
        const productData = await this.getProductData(productId);

        if (!productData) {
            return this.createUnknownResult(productId);
        }

        // Verify on Cardano blockchain
        const blockchainResult = await this.verifyOnBlockchain(productData.batchId);

        // Get AI analysis if available
        let aiAnalysis;
        try {
            aiAnalysis = await this.getAIAnalysis(productId);
        } catch (error) {
            console.error('AI analysis failed:', error);
        }

        // Determine overall status
        const status = this.determineStatus(blockchainResult, aiAnalysis);

        // Generate warnings
        const warnings = this.generateWarnings(productData, blockchainResult, aiAnalysis);

        const result: VerificationResult = {
            status,
            product: {
                name: productData.name,
                manufacturer: productData.manufacturer,
                batchId: productData.batchId,
                expiryDate: productData.expiryDate,
                manufacturingDate: productData.manufacturingDate,
            },
            blockchain: blockchainResult,
            aiAnalysis,
            warnings,
        };

        // Cache the result
        await this.cacheResult(productId, result);

        return result;
    }

    /**
     * Verify product on Cardano blockchain
     */
    private async verifyOnBlockchain(batchId: string): Promise<any> {
        try {
            // Search for transactions with batch metadata
            // This is a simplified example - in production, you'd have specific addresses/policies
            const metadata = await this.fetchBatchMetadata(batchId);

            if (metadata) {
                return {
                    verified: true,
                    transactionHash: metadata.txHash,
                    timestamp: metadata.timestamp,
                };
            }

            return {
                verified: false,
            };
        } catch (error) {
            console.error('Blockchain verification error:', error);
            return {
                verified: false,
                error: 'Blockchain query failed',
            };
        }
    }

    /**
     * Fetch batch metadata from Cardano
     */
    private async fetchBatchMetadata(batchId: string): Promise<any> {
        try {
            // In production, query specific policy ID or address
            // This is a mock implementation
            const mockMetadata = {
                txHash: '0x' + Buffer.from(batchId).toString('hex').substring(0, 64),
                timestamp: new Date().toISOString(),
                batchId,
                verified: true,
            };

            return mockMetadata;
        } catch (error) {
            console.error('Error fetching metadata:', error);
            return null;
        }
    }

    /**
     * Get AI analysis for product
     */
    private async getAIAnalysis(productId: string): Promise<any> {
        try {
            const response = await axios.get(`${AI_SERVICE_URL}/analysis/${productId}`);
            return response.data;
        } catch (error) {
            return null;
        }
    }

    /**
     * Get product data from database
     */
    private async getProductData(productId: string): Promise<any> {
        // Mock implementation - in production, query PostgreSQL
        return {
            id: productId,
            name: 'Aspirin 500mg',
            manufacturer: 'PharmaCorp Inc.',
            batchId: 'BT-2024-' + productId.substring(0, 6),
            expiryDate: '2025-12-31',
            manufacturingDate: '2024-01-15',
        };
    }

    /**
     * Determine overall verification status
     */
    private determineStatus(blockchainResult: any, aiAnalysis: any): VerificationResult['status'] {
        if (!blockchainResult.verified) {
            return 'counterfeit';
        }

        if (aiAnalysis && aiAnalysis.anomalies && aiAnalysis.anomalies.length > 0) {
            return 'suspicious';
        }

        if (aiAnalysis && aiAnalysis.confidence < 0.7) {
            return 'suspicious';
        }

        return 'authentic';
    }

    /**
     * Generate warnings based on verification results
     */
    private generateWarnings(productData: any, blockchainResult: any, aiAnalysis: any): string[] {
        const warnings: string[] = [];

        // Check expiry date
        const expiryDate = new Date(productData.expiryDate);
        const now = new Date();
        const daysUntilExpiry = Math.floor((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        if (daysUntilExpiry < 0) {
            warnings.push('Product has expired');
        } else if (daysUntilExpiry < 30) {
            warnings.push(`Product expires in ${daysUntilExpiry} days`);
        }

        // Check blockchain verification
        if (!blockchainResult.verified) {
            warnings.push('Product not found on blockchain - may be counterfeit');
        }

        // Check AI analysis
        if (aiAnalysis && aiAnalysis.anomalies && aiAnalysis.anomalies.length > 0) {
            warnings.push('Packaging anomalies detected');
        }

        return warnings;
    }

    /**
     * Create unknown result for unrecognized products
     */
    private createUnknownResult(productId: string): VerificationResult {
        return {
            status: 'unknown',
            product: {
                name: 'Unknown Product',
                manufacturer: 'Unknown',
                batchId: productId,
                expiryDate: 'Unknown',
                manufacturingDate: 'Unknown',
            },
            blockchain: {
                verified: false,
            },
            warnings: ['Product not found in database'],
        };
    }

    /**
     * Cache verification result
     */
    private async cacheResult(productId: string, result: VerificationResult): Promise<void> {
        try {
            await redis.setex(
                `verification:${productId}`,
                3600, // 1 hour TTL
                JSON.stringify(result)
            );
        } catch (error) {
            console.error('Cache error:', error);
        }
    }

    /**
     * Get cached verification result
     */
    private async getFromCache(productId: string): Promise<VerificationResult | null> {
        try {
            const cached = await redis.get(`verification:${productId}`);
            return cached ? JSON.parse(cached) : null;
        } catch (error) {
            console.error('Cache retrieval error:', error);
            return null;
        }
    }
}

export default new VerificationService();
