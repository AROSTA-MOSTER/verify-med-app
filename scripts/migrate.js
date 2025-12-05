const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

/**
 * Database migration script
 * Executes schema.sql to create all database tables
 */
async function migrate() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    });

    try {
        console.log('🔄 Connecting to database...');
        await client.connect();

        console.log('📖 Reading schema file...');
        const schemaPath = path.join(__dirname, '..', 'backend', 'shared', 'database', 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        console.log('🚀 Executing migration...');
        await client.query(schema);

        console.log('✅ Migration completed successfully!');
        console.log('\nCreated tables:');
        const tablesResult = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            ORDER BY table_name
        `);

        tablesResult.rows.forEach((row) => {
            console.log(`  - ${row.table_name}`);
        });

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    } finally {
        await client.end();
    }
}

// Run migration
migrate();
