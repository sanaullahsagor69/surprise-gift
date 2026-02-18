import express from 'express';
import { createServer as createViteServer } from 'vite';
import { saveCapture, getCaptures, deleteCapture } from './src/db.ts';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to parse JSON bodies (increased limit for base64 images)
  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.post('/api/capture', (req, res) => {
    try {
      const { image } = req.body;
      if (!image) {
        return res.status(400).json({ error: 'Image data required' });
      }
      const result = saveCapture(image);
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (error) {
      console.error('Error saving capture:', error);
      res.status(500).json({ error: 'Failed to save capture' });
    }
  });

  app.get('/api/captures', (req, res) => {
    try {
      // In a real app, add authentication middleware here
      const captures = getCaptures();
      res.json(captures);
    } catch (error) {
      console.error('Error fetching captures:', error);
      res.status(500).json({ error: 'Failed to fetch captures' });
    }
  });
  
  app.delete('/api/captures/:id', (req, res) => {
      try {
          const { id } = req.params;
          deleteCapture(Number(id));
          res.json({ success: true });
      } catch (error) {
          console.error('Error deleting capture:', error);
          res.status(500).json({ error: 'Failed to delete capture' });
      }
  });

  app.post('/api/login', (req, res) => {
    const { password } = req.body;
    // Simple hardcoded password for demo purposes
    if (password === 'admin123') {
      res.json({ success: true });
    } else {
      res.status(401).json({ error: 'Invalid password' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
