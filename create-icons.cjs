// Script to generate extension icons programmatically
const fs = require('fs');
const path = require('path');

// Install canvas package if not available
async function generateIcons() {
  try {
    const { createCanvas } = require('canvas');

    function drawIcon(size) {
      const canvas = createCanvas(size, size);
      const ctx = canvas.getContext('2d');
      const scale = size / 128;

      // Clear canvas
      ctx.clearRect(0, 0, size, size);

      // Background with rounded corners
      ctx.fillStyle = '#3B82F6';
      roundRect(ctx, 0, 0, size, size, 24 * scale);
      ctx.fill();

      // Book/Library Icon
      ctx.save();
      ctx.translate(24 * scale, 32 * scale);

      // First page (background)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      roundRect(ctx, 10 * scale, 0, 50 * scale, 64 * scale, 4 * scale);
      ctx.fill();

      // Second page (foreground)
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, 20 * scale, 0, 50 * scale, 64 * scale, 4 * scale);
      ctx.fill();

      // Bookmark
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.moveTo(45 * scale, 0);
      ctx.lineTo(45 * scale, 24 * scale);
      ctx.lineTo(50 * scale, 20 * scale);
      ctx.lineTo(55 * scale, 24 * scale);
      ctx.lineTo(55 * scale, 0);
      ctx.closePath();
      ctx.fill();

      // Lines on page
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.6)';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(28 * scale, 16 * scale);
      ctx.lineTo(62 * scale, 16 * scale);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(28 * scale, 24 * scale);
      ctx.lineTo(62 * scale, 24 * scale);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(28 * scale, 32 * scale);
      ctx.lineTo(56 * scale, 32 * scale);
      ctx.stroke();

      // Checkmark circle
      ctx.fillStyle = '#10B981';
      ctx.beginPath();
      ctx.arc(56 * scale, 48 * scale, 12 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Checkmark
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5 * scale;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(51 * scale, 48 * scale);
      ctx.lineTo(54 * scale, 51 * scale);
      ctx.lineTo(61 * scale, 44 * scale);
      ctx.stroke();

      ctx.restore();

      return canvas;
    }

    // Helper for rounded rectangles
    function roundRect(ctx, x, y, width, height, radius) {
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + width - radius, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
      ctx.lineTo(x + width, y + height - radius);
      ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      ctx.lineTo(x + radius, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.closePath();
    }

    // Generate icons
    const sizes = [16, 48, 128];
    const iconsDir = path.join(__dirname, 'public', 'icons');

    if (!fs.existsSync(iconsDir)) {
      fs.mkdirSync(iconsDir, { recursive: true });
    }

    for (const size of sizes) {
      const canvas = drawIcon(size);
      const buffer = canvas.toBuffer('image/png');
      const filename = path.join(iconsDir, `icon${size}.png`);
      fs.writeFileSync(filename, buffer);
      console.log(`✓ Generated icon${size}.png`);
    }

    console.log('\n✨ All icons generated successfully!');
  } catch (error) {
    if (error.code === 'MODULE_NOT_FOUND') {
      console.log('Installing canvas package...\n');
      const { execSync } = require('child_process');
      execSync('npm install canvas', { stdio: 'inherit' });
      console.log('\n✓ Canvas installed! Running icon generation...\n');
      // Re-run this script
      execSync('node create-icons.js', { stdio: 'inherit' });
    } else {
      throw error;
    }
  }
}

generateIcons();
