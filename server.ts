import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Serve static assets from public/ at root (e.g. /assets/aistudio/image_c25c3908.png)
app.use(express.static(path.join(__dirname, 'public'), {
  index: false,
  etag: true,
}));

// Serve project root static files directly (index.html, src/*.js, src/**/*.css) without any bundler
app.use(express.static(__dirname, {
  index: 'index.html',
  etag: true,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js') || filePath.endsWith('.mjs')) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    } else if (filePath.endsWith('.css')) {
      res.setHeader('Content-Type', 'text/css; charset=utf-8');
    }
  },
}));

// SPA History API fallback: serve index.html for any non-file route
app.get('*', (req, res, next) => {
  if (path.extname(req.path)) {
    res.status(404).send('Not Found');
    return;
  }
  const indexPath = path.join(__dirname, 'index.html');
  if (!fs.existsSync(indexPath)) {
    res.status(500).send('Missing index.html');
    return;
  }
  res.sendFile(indexPath);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`SeeMeForward static server running at http://0.0.0.0:${PORT}`);
});
