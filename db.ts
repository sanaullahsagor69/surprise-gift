import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Ensure data directory exists
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

const dbPath = path.join(dataDir, 'app.db');
const db = new Database(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS captures (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    image_data TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Helper functions
export const saveCapture = (imageData: string) => {
  const stmt = db.prepare('INSERT INTO captures (image_data) VALUES (?)');
  return stmt.run(imageData);
};

export const getCaptures = () => {
  const stmt = db.prepare('SELECT * FROM captures ORDER BY timestamp DESC');
  return stmt.all();
};

export const deleteCapture = (id: number) => {
  const stmt = db.prepare('DELETE FROM captures WHERE id = ?');
  return stmt.run(id);
};

export default db;
