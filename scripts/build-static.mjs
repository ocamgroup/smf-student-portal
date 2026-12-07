import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Subir de `scripts/` a la raíz del proyecto
const repoRoot = path.resolve(__dirname, '..');
const distDir = path.join(repoRoot, 'dist');

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

// Copiar archivos y carpetas de la raíz del proyecto
const copyTargets = ['index.html', 'metadata.json', 'src'];
for (const target of copyTargets) {
  const srcPath = path.join(repoRoot, target);
  if (fs.existsSync(srcPath)) {
    fs.cpSync(srcPath, path.join(distDir, target), { recursive: true, force: true });
  }
}

// Copiar el contenido de public/ en la raíz de dist/ (para que /assets/... funcione)
const publicDir = path.join(repoRoot, 'public');
if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, distDir, { recursive: true, force: true });
}

console.log('Static distribution prepared in dist/ (no transpilation or bundling).');