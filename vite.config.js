import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

function copyLegacyRuntimeAssets() {
  let outputDirectory = '.vite-preview';

  return {
    name: 'copy-legacy-runtime-assets',
    apply: 'build',
    configResolved(config) {
      outputDirectory = config.build.outDir;
    },
    closeBundle() {
      const output = path.resolve(root, outputDirectory);

      for (const directory of ['data', 'js', 'lib']) {
        const source = path.resolve(root, directory);
        if (fs.existsSync(source)) {
          fs.cpSync(source, path.join(output, directory), { recursive: true, force: true });
        }
      }

      for (const file of ['icon.svg', 'manifest.json', 'sw.js', 'robots.txt', 'sitemap.xml']) {
        const source = path.resolve(root, file);
        if (fs.existsSync(source)) {
          fs.copyFileSync(source, path.join(output, file));
        }
      }
    }
  };
}

export default ({ command }) => ({
  root,
  base: command === 'serve' ? '/' : '/osint-map/',
  publicDir: false,
  appType: 'mpa',
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true
  },
  build: {
    outDir: '.vite-preview',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      input: {
        index: path.resolve(root, 'index.html'),
        corrections: path.resolve(root, 'corrections.html'),
        methodology: path.resolve(root, 'methodology.html'),
        publicAffairs: path.resolve(root, 'public-affairs.html'),
        territoryHistory: path.resolve(root, 'territory-history.html')
      }
    }
  },
  plugins: [copyLegacyRuntimeAssets()]
});
