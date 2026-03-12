#!/bin/bash

# Simple script to create placeholder icons using ImageMagick
# If ImageMagick is not installed, see ICON_CREATION.md for alternatives

mkdir -p frontend/public/icons

if command -v convert &> /dev/null; then
    echo "Creating icons with ImageMagick..."
    
    # Create 512x512 icon with gradient and text
    convert -size 512x512 \
        gradient:'#6366f1-#a855f7' \
        -gravity center \
        -pointsize 200 \
        -fill white \
        -font Arial-Bold \
        -annotate +0+0 "AI" \
        frontend/public/icons/icon-512.png
    
    # Create 192x192 icon
    convert frontend/public/icons/icon-512.png \
        -resize 192x192 \
        frontend/public/icons/icon-192.png
    
    echo "✅ Icons created successfully!"
else
    echo "⚠️  ImageMagick not found. Creating simple placeholder icons..."
    
    # Create simple colored squares as fallback
    convert -size 512x512 xc:'#6366f1' frontend/public/icons/icon-512.png 2>/dev/null || {
        echo "❌ Could not create icons automatically."
        echo "Please see ICON_CREATION.md for manual icon creation instructions."
        exit 1
    }
    
    convert -size 192x192 xc:'#6366f1' frontend/public/icons/icon-192.png
    
    echo "✅ Placeholder icons created. Consider creating custom icons - see ICON_CREATION.md"
fi
