import { photo, photoSet } from '../lib/photos.js';

// A photo by its name. w: about how wide it is shown on a large screen, so Cloudinary sends the right size.
export default function Photo({ name, w = 1200, sizes, alt = '', ...rest }) {
  const set = photoSet(name, w);
  return <img src={photo(name, w)} srcSet={set} sizes={set ? sizes || `(max-width: 760px) 100vw, ${w}px` : undefined} alt={alt} {...rest} />;
}
