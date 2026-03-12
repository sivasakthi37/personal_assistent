# Creating PWA Icons

Your PWA needs icons to be installable. Here are several ways to create them:

## Option 1: Using Online Tools (Easiest)

1. **Favicon Generator**
   - Visit https://realfavicongenerator.net/
   - Upload any image (logo, photo, etc.)
   - Download the generated icons
   - Extract `icon-192.png` and `icon-512.png` to `frontend/public/icons/`

2. **PWA Asset Generator**
   - Visit https://www.pwabuilder.com/imageGenerator
   - Upload a base image (at least 512x512)
   - Download the generated icons
   - Copy to `frontend/public/icons/`

## Option 2: Using ImageMagick (Command Line)

If you have ImageMagick installed:

```bash
# Create icons directory
mkdir -p frontend/public/icons

# Create a simple gradient icon with "AI" text
convert -size 512x512 \
  gradient:'#6366f1-#a855f7' \
  -gravity center \
  -pointsize 200 \
  -fill white \
  -font Arial-Bold \
  -annotate +0+0 "AI" \
  frontend/public/icons/icon-512.png

# Resize for 192x192
convert frontend/public/icons/icon-512.png \
  -resize 192x192 \
  frontend/public/icons/icon-192.png
```

## Option 3: Using Node.js Script

Create a script to generate simple icons:

```bash
npm install sharp
```

Create `scripts/generate-icons.js`:

```javascript
import sharp from 'sharp';
import { mkdir } from 'fs/promises';

await mkdir('frontend/public/icons', { recursive: true });

const svg = `
<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#6366f1;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#a855f7;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#grad)" rx="80"/>
  <text x="50%" y="55%" text-anchor="middle" font-size="200" font-weight="bold" fill="white" font-family="Arial">AI</text>
</svg>
`;

await sharp(Buffer.from(svg))
  .resize(512, 512)
  .png()
  .toFile('frontend/public/icons/icon-512.png');

await sharp(Buffer.from(svg))
  .resize(192, 192)
  .png()
  .toFile('frontend/public/icons/icon-192.png');

console.log('✅ Icons generated successfully!');
```

Run: `node scripts/generate-icons.js`

## Option 4: Use Existing Logo

If you have a logo:

```bash
# Using ImageMagick
convert your-logo.png -resize 512x512 frontend/public/icons/icon-512.png
convert your-logo.png -resize 192x192 frontend/public/icons/icon-192.png

# Or using sharp in Node.js
import sharp from 'sharp';

await sharp('your-logo.png')
  .resize(512, 512, { fit: 'contain', background: '#6366f1' })
  .png()
  .toFile('frontend/public/icons/icon-512.png');

await sharp('your-logo.png')
  .resize(192, 192, { fit: 'contain', background: '#6366f1' })
  .png()
  .toFile('frontend/public/icons/icon-192.png');
```

## Option 5: Simple Placeholder (Quick Start)

For quick testing, create simple colored squares:

```bash
mkdir -p frontend/public/icons

# Using ImageMagick
convert -size 512x512 xc:'#6366f1' frontend/public/icons/icon-512.png
convert -size 192x192 xc:'#6366f1' frontend/public/icons/icon-192.png
```

## Verify Icons

After creating icons, verify they exist:

```bash
ls -lh frontend/public/icons/
```

You should see:
- `icon-192.png` (around 5-20 KB)
- `icon-512.png` (around 15-50 KB)

## Testing PWA Installation

1. Start the frontend: `cd frontend && npm run dev`
2. Open http://localhost:5173 in Chrome
3. Look for the install icon in the address bar
4. Click to install the PWA
5. The app should appear with your custom icon

## Icon Design Tips

- Use simple, recognizable designs
- Ensure good contrast between icon and background
- Test on both light and dark backgrounds
- Consider using your brand colors
- Make sure text is readable at small sizes
- Use vector graphics (SVG) as source when possible
