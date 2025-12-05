import { Pool } from 'pg';
import axios from 'axios';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

import { AikenTokenStrategy } from '../../../cardano-integration/src/aiken-token-strategy';

const CARDANO_SERVICE_URL = process.env.CARDANO_SERVICE_URL || 'http://localhost:3005';

// Initialize Aiken token strategy
const aikenStrategy = new AikenTokenStrategy(
    process.env.BLOCKFROST_PROJECT_ID || '',
    (process.env.CARDANO_NETWORK as 'mainnet' | 'testnet') || 'testnet',
    process.env.MANUFACTURER_WALLET_MNEMONIC
);

interface Batch {
    id: string;
    batch_number: string;
    product_id: string;
    manufacturer_id: string;
    quantity: number;
    manufacturing_date: Date;
    expiry_date: Date;
    status: 'active' | 'distributed' | 'recalled' | 'expired';
    blockchain_tx_hash?: string;
    blockchain_verified: boolean;
    blockchain_timestamp?: Date;
}

interface CreateBatchRequest {
    batchNumber: string;
    productId: string;
    manufacturerId: string;
    quantity: number;
    manufacturingDate: string;
    expiryDate: string;
}

export class BatchService {
    /**
     * Create a new batch
     */
    async createBatch(data: CreateBatchRequest): Promise<Batch> {
        // Validate dates
        const mfgDate = new Date(data.manufacturingDate);
        const expDate = new Date(data.expiryDate);

        if (expDate <= mfgDate) {
            throw new Error('Expiry date must be after manufacturing date');
        }

        // Check if batch number already exists
        const existing = await pool.query(
            'SELECT id FROM batches WHERE batch_number = $1',
            [data.batchNumber]
        );

        if (existing.rows.length > 0) {
            throw new Error('Batch number already exists');
        }

        // Insert batch
        const result = await pool.query(
            `INSERT INTO batches (
                batch_number, product_id, manufacturer_id, quantity,
                manufacturing_date, expiry_date, status, blockchain_verified
            ) VALUES ($1, $2, $3, $4, $5, $6, 'active', false)
            RETURNING *`,
            [
                data.batchNumber,
                data.productId,
                data.manufacturerId,
                data.quantity,
                data.manufacturingDate,
                data.expiryDate,
            ]
        );

        return result.rows[0];
    }

    /**
     * Get batch by ID
     */
    async getBatchById(batchId: string): Promise<Batch | null> {
        const result = await pool.query(
            `SELECT b.*, p.name as product_name, o.name as manufacturer_name
             FROM batches b
             LEFT JOIN products p ON b.product_id = p.id
             LEFT JOIN organizations o ON b.manufacturer_id = o.id
             WHERE b.id = $1`,
            [batchId]
        );

        return result.rows[0] || null;
    }

    /**
     * Get batch by batch number
     */
    async getBatchByNumber(batchNumber: string): Promise<Batch | null> {
        const result = await pool.query(
            `SELECT b.*, p.name as product_name, o.name as manufacturer_name
             FROM batches b
             LEFT JOIN products p ON b.product_id = p.id
             LEFT JOIN organizations o ON b.manufacturer_id = o.id
             WHERE b.batch_number = $1`,
            [batchNumber]
        );

        return result.rows[0] || null;
    }

    /**
     * Get batches by product
     */
    async getBatchesByProduct(productId: string): Promise<Batch[]> {
        const result = await pool.query(
            `SELECT * FROM batches WHERE product_id = $1 ORDER BY created_at DESC`,
            [productId]
        );

        return result.rows;
    }

    /**
     * Get batches by manufacturer
     */
    async getBatchesByManufacturer(manufacturerId: string): Promise<Batch[]> {
        const result = await pool.query(
            `SELECT b.*, p.name as product_name
             FROM batches b
             LEFT JOIN products p ON b.product_id = p.id
             WHERE b.manufacturer_id = $1
             ORDER BY b.created_at DESC`,
            [manufacturerId]
        );

        return result.rows;
    }

    /**
     * Update batch status
     */
    async updateBatchStatus(
        batchId: string,
        newStatus: Batch['status'],
        reason?: string
    ): Promise<Batch> {
        const result = await pool.query(
            `UPDATE batches
             SET status = $1, updated_at = CURRENT_TIMESTAMP
             WHERE id = $2
             RETURNING *`,
            [newStatus, batchId]
        );

        if (result.rows.length === 0) {
            throw new Error('Batch not found');
        }

        const batch = result.rows[0];

        // Publish status change to blockchain
        try {
            await this.publishStatusChange(batch.batch_number, newStatus, reason);
        } catch (error) {
            console.error('Failed to publish status change to blockchain:', error);
            // Don't fail the operation if blockchain update fails
        }

        return batch;
    }

    /**
     * Attest batch to blockchain
     */
    async attestBatch(batchId: string): Promise<{ txId: string; batch: Batch }> {
        const batch = await this.getBatchById(batchId);

        if (!batch) {
            throw new Error('Batch not found');
        }

        if (batch.blockchain_verified) {
            throw new Error('Batch already attested to blockchain');
        }

        // Get product details
        const productResult = await pool.query(
            'SELECT name, description FROM products WHERE id = $1',
            [batch.product_id]
        );

        const product = productResult.rows[0];

        // Get manufacturer details
        const manufacturerResult = await pool.query(
            'SELECT name FROM organizations WHERE id = $1',
            [batch.manufacturer_id]
        );

        const manufacturer = manufacturerResult.rows[0];

        // Prepare metadata for blockchain
        const metadata = {
            name: `${product.name} - Batch ${batch.batch_number}`,
            description: product.description || `Pharmaceutical batch ${batch.batch_number}`,
            image: '', // Could be product image URL
            batchId: batch.batch_number,
            manufacturer: manufacturer.name,
            manufacturingDate: batch.manufacturing_date,
            expiryDate: batch.expiry_date,
            quantity: batch.quantity,
        };

        // Call Aiken token strategy to mint CIP-68 compliant NFT
        try {
            const manufacturerKeyHash = process.env.MANUFACTURER_KEY_HASH || '';

            const result = await aikenStrategy.mintBatchToken(
                batch.batch_number,
                {
                    name: `${product.name} - Batch ${batch.batch_number}`,
                    description: product.description || `Pharmaceutical batch ${batch.batch_number}`,
                    image: process.env.BATCH_IMAGE_URL || '',
                    batchId: batch.batch_number,
                    manufacturer: manufacturer.name,
                    manufacturingDate: batch.manufacturing_date.toISOString(),
                    expiryDate: batch.expiry_date.toISOString(),
                    quantity: batch.quantity,
                    status: 'active',
                },
                manufacturerKeyHash
            );

            const txId = result.txHash;

            // Update batch with blockchain info
            const updatedBatch = await pool.query(
                `UPDATE batches
                 SET blockchain_tx_hash = $1,
                     blockchain_verified = true,
                     blockchain_timestamp = CURRENT_TIMESTAMP,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = $2
                 RETURNING *`,
                [txId, batchId]
            );

            // Log blockchain transaction
            await pool.query(
                `INSERT INTO blockchain_transactions (
                    tx_hash, tx_type, entity_id, entity_type, metadata, status
                ) VALUES ($1, 'batch_attestation', $2, 'batch', $3, 'pending')`,
                [txId, batchId, JSON.stringify(metadata)]
            );

            return {
                txId,
                batch: updatedBatch.rows[0],
            };
        } catch (error: any) {
            console.error('Blockchain attestation failed:', error);
            throw new Error(`Failed to attest batch to blockchain: ${error.message}`);
        }
    }

    /**
     * Check and update expired batches
     */
    async checkExpiredBatches(): Promise<number> {
        const result = await pool.query(
            `UPDATE batches
             SET status = 'expired', updated_at = CURRENT_TIMESTAMP
             WHERE expiry_date < CURRENT_DATE
             AND status NOT IN ('expired', 'recalled')
             RETURNING id, batch_number`
        );

        // Publish status changes to blockchain
        for (const batch of result.rows) {
            try {
                await this.publishStatusChange(batch.batch_number, 'expired', 'Batch expired');
            } catch (error) {
                console.error(`Failed to publish expiry for batch ${batch.batch_number}:`, error);
            }
        }

        return result.rows.length;
    }

    /**
     * Recall batch
     */
    async recallBatch(
        batchId: string,
        reason: string,
        severity: 'low' | 'medium' | 'high' | 'critical',
        issuedBy: string
    ): Promise<void> {
        const batch = await this.getBatchById(batchId);

        if (!batch) {
            throw new Error('Batch not found');
        }

        // Update batch status
        await pool.query(
            `UPDATE batches
             SET status = 'recalled', updated_at = CURRENT_TIMESTAMP
             WHERE id = $1`,
            [batchId]
        );

        // Create recall record
        await pool.query(
            `INSERT INTO recalls (
                batch_id, product_id, issued_by, reason, severity, status
            ) VALUES ($1, $2, $3, $4, $5, 'active')`,
            [batchId, batch.product_id, issuedBy, reason, severity]
        );

        // Publish recall to blockchain
        try {
            await axios.post(`${CARDANO_SERVICE_URL}/api/oracle/recall`, {
                batchId: batch.batch_number,
                reason,
                severity,
            });
        } catch (error) {
            console.error('Failed to publish recall to blockchain:', error);
        }
    }

    /**
     * Publish status change to blockchain
     */
    private async publishStatusChange(
        batchNumber: string,
        newStatus: string,
        reason?: string
    ): Promise<void> {
        try {
            await axios.post(`${CARDANO_SERVICE_URL}/api/oracle/status`, {
                batchId: batchNumber,
                status: newStatus,
                reason,
            });
        } catch (error) {
            console.error('Failed to publish status change:', error);
            throw error;
        }
    }

    /**
     * Get batch statistics
     */
    async getBatchStatistics(manufacturerId?: string): Promise<any> {
        let query = `
            SELECT
                COUNT(*) as total_batches,
                COUNT(CASE WHEN status = 'active' THEN 1 END) as active_batches,
                COUNT(CASE WHEN status = 'distributed' THEN 1 END) as distributed_batches,
                COUNT(CASE WHEN status = 'recalled' THEN 1 END) as recalled_batches,
                COUNT(CASE WHEN status = 'expired' THEN 1 END) as expired_batches,
                COUNT(CASE WHEN blockchain_verified = true THEN 1 END) as blockchain_verified_batches
            FROM batches
        `;

        const params: any[] = [];

        if (manufacturerId) {
            query += ' WHERE manufacturer_id = $1';
            params.push(manufacturerId);
        }

        const result = await pool.query(query, params);
        return result.rows[0];
    }
}

export default new BatchService();
