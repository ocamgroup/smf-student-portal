import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

const copyTargets = ['index.html', 'metadata.json', 'src', 'public'];
for (const target of copyTargets) {
  const srcPath = path.join(__dirname, target);
  if (fs.existsSync(srcPath)) {
    fs.cpSync(srcPath, path.join(distDir, target), { recursive: true, force: true });
  }
}

console.log('Static distribution prepared in dist/ (no transpilation or bundling).');
