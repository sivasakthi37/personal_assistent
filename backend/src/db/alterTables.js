import pool from './database.js';

export async function alterTables() {
  const client = await pool.connect();
  
  try {
    console.log('🔧 Checking and altering existing tables...');

    // Add created_at to expenses if it doesn't exist
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'expenses' AND column_name = 'created_at'
        ) THEN
          ALTER TABLE expenses ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        END IF;
      END $$;
    `);

    // Add created_at to doc_chunks if it doesn't exist
    await client.query(`
      DO $$ 
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'doc_chunks' AND column_name = 'created_at'
        ) THEN
          ALTER TABLE doc_chunks ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        END IF;
      END $$;
    `);

    // Rename title to task_name in tasks if needed
    await client.query(`
      DO $$ 
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'tasks' AND column_name = 'title'
        ) THEN
          ALTER TABLE tasks RENAME COLUMN title TO task_name;
        END IF;
      END $$;
    `);

    // Remove priority column from tasks if it exists
    await client.query(`
      DO $$ 
      BEGIN
        IF EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'tasks' AND column_name = 'priority'
        ) THEN
          ALTER TABLE tasks DROP COLUMN priority;
        END IF;
      END $$;
    `);

    console.log('✅ Table alterations completed');
  } catch (error) {
    console.error('❌ Alter tables error:', error);
    throw error;
  } finally {
    client.release();
  }
}
