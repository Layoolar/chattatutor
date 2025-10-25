import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { DatabaseSchema } from '../types/database';

const DB_DIR = join(process.cwd(), 'data');
const DB_PATH = join(DB_DIR, 'db.json');

// Create data directory if it doesn't exist
if (!existsSync(DB_DIR)) {
  mkdirSync(DB_DIR, { recursive: true });
  console.log('📁 Created data directory');
}

// Create adapter
const adapter = new JSONFile<DatabaseSchema>(DB_PATH);

// Create database instance
export const db = new Low<DatabaseSchema>(adapter, {} as DatabaseSchema);

/**
 * Initialize database
 * Creates db.json if it doesn't exist
 */
export async function initializeDatabase() {
  try {
    await db.read();
    
    // Set default data if db is empty
    db.data ||= {
      users: [],
      pdfs: [],
      studyPlans: [] // NEW
    };
    
    await db.write();
    console.log('✅ Database initialized');
  } catch (error) {
    console.error('❌ Failed to initialize database:', error);
    throw error;
  }
}