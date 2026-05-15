import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---
  
  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'JASAQ Backend API', version: '1.0.0' });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body; // Password ignored for mock
    
    if (email === 'admin@jasaq.com') {
      res.json({ id: 'admin-1', role: 'admin', name: 'Admin Jasaq', email: 'admin@jasaq.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin' });
    } else if (email.includes('seller')) {
      res.json({ id: 'seller-1', role: 'seller', name: 'Budi Santoso', email: email, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=budi' });
    } else {
      res.json({ id: 'buyer-user', role: 'buyer', name: 'User Jasaq', email: email, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user' });
    }
  });

  // Marketplace: Stats API
  app.get('/api/stats', (req, res) => {
    res.json({
      total_users: 1240,
      total_services: 458,
      total_transactions: 'Rp 45.2M',
      active_jobs: 89
    });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`JASAQ Server running on http://localhost:${PORT}`);
  });
}

startServer();
