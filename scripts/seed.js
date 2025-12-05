const { Client } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

/**
 * Database seed script
 * Populates database with sample data for development/testing
 */
async function seed() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    });

    try {
        console.log('🔄 Connecting to database...');
        await client.connect();

        console.log('🌱 Seeding database...\n');

        // Create sample organizations
        console.log('Creating organizations...');
        const orgResult = await client.query(`
            INSERT INTO organizations (name, type, license_number, address, contact_email, is_verified)
            VALUES 
                ('PharmaCorp Inc.', 'manufacturer', 'MFG-001', '123 Pharma Street, New York, NY', 'contact@pharmacorp.com', true),
                ('HealthPlus Pharmacy', 'pharmacy', 'PHR-001', '456 Health Ave, Los Angeles, CA', 'info@healthplus.com', true),
                ('FDA Regional Office', 'regulator', 'REG-001', '789 Regulatory Blvd, Washington, DC', 'contact@fda.gov', true)
            RETURNING id, name, type
        `);

        const manufacturerId = orgResult.rows[0].id;
        const pharmacyId = orgResult.rows[1].id;
        const regulatorId = orgResult.rows[2].id;

        console.log(`  ✓ Created ${orgResult.rows.length} organizations`);

        // Create sample users
        console.log('Creating users...');
        const passwordHash = await bcrypt.hash('password123', 10);

        const userResult = await client.query(`
            INSERT INTO users (email, password_hash, name, role, organization_id, is_active)
            VALUES 
                ('admin@pharmaverify.com', $1, 'Admin User', 'admin', NULL, true),
                ('manufacturer@pharmacorp.com', $1, 'John Manufacturer', 'manufacturer', $2, true),
                ('pharmacist@healthplus.com', $1, 'Jane Pharmacist', 'pharmacy', $3, true),
                ('regulator@fda.gov', $1, 'Bob Regulator', 'regulator', $4, true)
            RETURNING id, email, role
        `, [passwordHash, manufacturerId, pharmacyId, regulatorId]);

        console.log(`  ✓ Created ${userResult.rows.length} users (password: password123)`);

        // Create sample products
        console.log('Creating products...');
        const productResult = await client.query(`
            INSERT INTO products (name, description, manufacturer_id, category, dosage)
            VALUES 
                ('Aspirin 500mg', 'Pain relief medication', $1, 'Analgesic', '500mg'),
                ('Amoxicillin 250mg', 'Antibiotic medication', $1, 'Antibiotic', '250mg'),
                ('Vitamin C 1000mg', 'Dietary supplement', $1, 'Supplement', '1000mg')
            RETURNING id, name
        `, [manufacturerId]);

        const productIds = productResult.rows.map(r => r.id);
        console.log(`  ✓ Created ${productResult.rows.length} products`);

        // Create sample batches
        console.log('Creating batches...');
        const batchResult = await client.query(`
            INSERT INTO batches (
                batch_number, product_id, manufacturer_id, quantity,
                manufacturing_date, expiry_date, status, blockchain_verified
            )
            VALUES 
                ('BATCH-2024-001', $1, $2, 10000, '2024-01-15', '2026-01-15', 'active', true),
                ('BATCH-2024-002', $3, $2, 5000, '2024-02-20', '2026-02-20', 'active', false),
                ('BATCH-2024-003', $4, $2, 8000, '2024-03-10', '2025-03-10', 'distributed', true)
            RETURNING id, batch_number
        `, [productIds[0], manufacturerId, productIds[1], productIds[2]]);

        const batchIds = batchResult.rows.map(r => r.id);
        console.log(`  ✓ Created ${batchResult.rows.length} batches`);

        // Create sample verifications
        console.log('Creating verifications...');
        await client.query(`
            INSERT INTO verifications (
                product_id, batch_id, user_id, verification_method,
                status, blockchain_verified, ai_confidence_score
            )
            VALUES 
                ($1, $2, $3, 'qr_scan', 'authentic', true, 0.95),
                ($4, $5, $3, 'qr_scan', 'authentic', true, 0.92),
                ($6, $7, $3, 'manual', 'suspicious', false, 0.65)
        `, [
            productIds[0], batchIds[0], userResult.rows[2].id,
            productIds[1], batchIds[1], userResult.rows[2].id,
            productIds[2], batchIds[2], userResult.rows[2].id
        ]);

        console.log('  ✓ Created 3 verifications');

        // Create sample reports
        console.log('Creating reports...');
        await client.query(`
            INSERT INTO reports (
                product_id, batch_id, reporter_id, report_type,
                description, status
            )
            VALUES 
                ($1, $2, $3, 'suspicious', 'Package looks different from usual', 'pending'),
                ($4, $5, $3, 'packaging_issue', 'Seal appears tampered', 'under_review')
        `, [
            productIds[0], batchIds[0], userResult.rows[2].id,
            productIds[1], batchIds[1], userResult.rows[2].id
        ]);

        console.log('  ✓ Created 2 reports');

        // Create sample notifications
        console.log('Creating notifications...');
        await client.query(`
            INSERT INTO notifications (user_id, type, title, message, is_read)
            VALUES 
                ($1, 'system', 'Welcome to PharmaVerify', 'Your account has been created successfully', false),
                ($2, 'verification', 'Verification Complete', 'Your product verification was successful', true)
        `, [userResult.rows[1].id, userResult.rows[2].id]);

        console.log('  ✓ Created 2 notifications');

        console.log('\n✅ Database seeded successfully!\n');
        console.log('Sample credentials:');
        console.log('  Admin: admin@pharmaverify.com / password123');
        console.log('  Manufacturer: manufacturer@pharmacorp.com / password123');
        console.log('  Pharmacist: pharmacist@healthplus.com / password123');
        console.log('  Regulator: regulator@fda.gov / password123\n');

    } catch (error) {
        console.error('❌ Seeding failed:', error.message);
        process.exit(1);
    } finally {
        await client.end();
    }
}

// Run seed
seed();
