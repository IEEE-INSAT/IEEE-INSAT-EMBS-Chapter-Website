// Every photo of the site goes through here, so one setting in site.config.js switches them all to Cloudinary.
import site from '../../site.config.js';

const CLOUD = site.photos === 'cloudinary';
const BASE = `https://res.cloudinary.com/${site.cloudName}/image/upload`;

/** Address of a photo by its name (no folder, no extension), at about this many pixels wide. */
export function photo(name, width = 1200) {
  if (!name) return '';
  if (!CLOUD) return `/photos/${name}.jpg`;
  return `${BASE}/f_auto,q_auto,c_limit,w_${Math.round(width)}/${site.cloudinaryFolder}${name}`;
}

/** srcset for an <img>: on Cloudinary, the browser picks the size it needs. Locally there is only one size. */
export function photoSet(name, width = 1200) {
  if (!CLOUD || !name) return undefined;
  return [0.5, 1, 1.5, 2].map(k => Math.min(2400, Math.round(width * k))).filter((w, i, a) => a.indexOf(w) === i)
    .map(w => `${photo(name, w)} ${w}w`).join(', ');
}

/** Photos drawn into the 3D lab are textures: they need CORS, which Cloudinary allows. */
export const PHOTOS_CROSS_ORIGIN = CLOUD;
