import { createCanvas } from 'canvas';
import { writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const iconsDir = join(__dirname, '../frontend/public/icons');
mkdirSync(iconsDir, { recursive: true });

function createIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#6366f1');
  gradient.addColorStop(1, '#a855f7');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'white';
  ctx.font = `bold ${size * 0.4}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AI', size / 2, size / 2);

  return canvas.toBuffer('image/png');
}

try {
  writeFileSync(join(iconsDir, 'icon-512.png'), createIcon(512));
  writeFileSync(join(iconsDir, 'icon-192.png'), createIcon(192));
  console.log('✅ Icons generated successfully!');
} catch (error) {
  console.error('Note: Install canvas package to generate icons automatically:');
  console.error('npm install canvas');
  console.error('\nOr create icons manually - see ICON_CREATION.md');
}
