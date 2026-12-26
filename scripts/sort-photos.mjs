// pnpm photos
// Copies every photo of the site (public/photos) into cloudinary-upload/, ready to be dragged into Cloudinary,
// and checks that each photo named in the code exists. cloudinary-upload/ is not committed (see .gitignore).
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const from = path.join(root, 'public', 'photos'), to = path.join(root, 'cloudinary-upload');
const files = fs.readdirSync(from).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).sort();

// every name written in quotes in src/ that looks like a photo name and has a file
const names = new Set(files.map(f => f.replace(/\.[^.]+$/, '')));
const code = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.(js|jsx)$/.test(f)) code.push(fs.readFileSync(p, 'utf8')); } })(path.join(root, 'src'));
const all = code.join('\n'), used = [...names].filter(n => all.includes(`'${n}'`) || all.includes(`"${n}"`));
const unused = [...names].filter(n => !used.includes(n));

fs.rmSync(to, { recursive: true, force: true }); fs.mkdirSync(to);
for (const f of files) fs.copyFileSync(path.join(from, f), path.join(to, f));
const mb = files.reduce((s, f) => s + fs.statSync(path.join(from, f)).size, 0) / 1e6;
fs.writeFileSync(path.join(to, 'READ-ME-FIRST.txt'), `Photos of the EMBS INSAT website: ${files.length} files, ${mb.toFixed(1)} MB.

1. In Cloudinary (cloud "rub0xewq"), open Settings > Upload > Upload presets, and make sure uploads from the
   Media Library keep the file name as the public ID, without random characters added
   ("Use filename or externally defined Public ID": on, "Unique filename": off).
2. Open the Media Library and drag all the photos of this folder into it (not this text file).
3. In site.config.js, change photos: 'local' to photos: 'cloudinary'. If you put the photos in a folder
   on Cloudinary, write its name in cloudinaryFolder, for example 'embs/'.
4. Run pnpm build and check the site: every photo must appear.

A photo is found by its name: summer-school-9-2026.jpg on the computer is summer-school-9-2026 on Cloudinary.
`);
console.log(`cloudinary-upload/: ${files.length} photos (${mb.toFixed(1)} MB) copied.`);
if (unused.length) console.log('Not used by the site (you can delete them from public/photos):', unused.join(', '));
