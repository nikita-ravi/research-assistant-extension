import { build } from 'vite';
import { resolve } from 'path';
import fs from 'fs';

// Build service worker separately as a single bundle
async function buildServiceWorker() {
  console.log('Building service worker...');
  await build({
    configFile: false, // Don't use vite.config.js
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      lib: {
        entry: resolve(process.cwd(), 'src/background/service-worker.js'),
        name: 'ServiceWorker',
        formats: ['es'],
        fileName: () => 'service-worker.js',
      },
      rollupOptions: {
        output: {
          inlineDynamicImports: true, // Bundle everything into one file
        },
      },
    },
  });
}

// Build content script separately as a single bundle
async function buildContentScript() {
  console.log('Building content script...');
  await build({
    configFile: false, // Don't use vite.config.js
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      lib: {
        entry: resolve(process.cwd(), 'src/content/content-script.js'),
        name: 'ContentScript',
        formats: ['iife'],
        fileName: () => 'content-script.js',
      },
      rollupOptions: {
        output: {
          inlineDynamicImports: true, // Bundle everything into one file
        },
      },
    },
  });
}

// Build popup and dashboard with React
async function buildUI() {
  console.log('Building UI...');
  await build({
    configFile: false, // Don't use vite.config.js
    plugins: [
      (await import('@vitejs/plugin-react')).default()
    ],
    build: {
      outDir: 'dist',
      emptyOutDir: false, // Don't clear dist folder
      rollupOptions: {
        input: {
          popup: resolve(process.cwd(), 'src/popup/popup.html'),
          dashboard: resolve(process.cwd(), 'src/dashboard/dashboard.html'),
        },
        output: {
          // Allow code splitting for UI
        },
      },
    },
  });
}

// Copy static files
function copyStaticFiles() {
  console.log('Copying static files...');

  // Copy manifest
  fs.copyFileSync('manifest.json', 'dist/manifest.json');

  // Copy HTML files to root
  if (fs.existsSync('dist/src/popup/popup.html')) {
    fs.copyFileSync('dist/src/popup/popup.html', 'dist/popup.html');
  }
  if (fs.existsSync('dist/src/dashboard/dashboard.html')) {
    fs.copyFileSync('dist/src/dashboard/dashboard.html', 'dist/dashboard.html');
  }

  // Create empty CSS file
  fs.writeFileSync('dist/content-script.css', '/* Content script styles */');

  console.log('✅ Build complete!');
}

// Main build process
async function buildAll() {
  try {
    // Clean dist folder
    if (fs.existsSync('dist')) {
      fs.rmSync('dist', { recursive: true });
    }
    fs.mkdirSync('dist', { recursive: true });

    await buildServiceWorker();
    await buildContentScript();
    await buildUI();
    copyStaticFiles();
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
}

buildAll();
