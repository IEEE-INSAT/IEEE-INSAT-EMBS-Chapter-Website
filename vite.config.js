import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import site from './site.config.js';

// The pages of the site. Each one gets its own copy of index.html in dist, so that a link such as
// embs-insat.ieee.tn/about opens directly on the FTP server, even without a rewrite rule.
const PAGES = ['about', 'events', 'activities', 'team', 'contact', 'awards'];   // awards: address of the old site, it opens the award on About us

function staticPages() {
  let out = 'dist';
  return {
    name: 'embs-static-pages',
    apply: 'build',
    configResolved(c) { out = path.resolve(c.root, c.build.outDir); },
    closeBundle() {
      const html = fs.readFileSync(path.join(out, 'index.html'));
      for (const p of PAGES) {
        fs.mkdirSync(path.join(out, p), { recursive: true });
        fs.writeFileSync(path.join(out, p, 'index.html'), html);
      }
      fs.writeFileSync(path.join(out, '404.html'), html);
      // Once the photos are on Cloudinary, the local copies are not uploaded to the server.
      if (site.photos === 'cloudinary') fs.rmSync(path.join(out, 'photos'), { recursive: true, force: true });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), staticPages()],
  build: { target: 'es2022', chunkSizeWarningLimit: 800 },
});
