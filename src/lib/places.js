// Every place a link can open: a page, or a place inside one. The design used #names; the new site uses clean addresses.

// name -> the page it is on (same list as in the approved design)
export const PLACE = {
  home: 'home', who: 'home', highlight: 'home', numbers: 'home', latest: 'home', what: 'home', award: 'home', crew: 'home', team: 'home',
  join: 'home', 'contact-us': 'home', sponsors: 'home', about: 'about', awards: 'about', tsyp13: 'about', events: 'events', activities: 'activities',
};

// name -> address
const OWN = { home: '/', team: '/team', 'contact-us': '/contact', about: '/about', events: '/events', activities: '/activities', awards: '/about#awards', tsyp13: '/about#tsyp13' };
export const urlOf = name => OWN[name] || (PLACE[name] === 'home' ? '/#' + name : '/');

// address -> name. Old links of the design (/#about, /#contact-us...) give the same name, and the address is then tidied up.
export function nameOf(pathname, hash) {
  const path = pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/', h = decodeURIComponent((hash || '').slice(1));
  if (path === '/') return PLACE[h] ? h : 'home';
  if (path === '/team') return 'team';
  if (path === '/contact') return 'contact-us';
  if (path === '/awards') return 'awards';           // address of the old site
  if (path === '/about') return h === 'awards' || h === 'tsyp13' ? h : 'about';
  if (path === '/events') return 'events';
  if (path === '/activities') return 'activities';
  return null;   // unknown address
}

/** Is this the tidy address of that name? If not, the router replaces it (for example /#about becomes /about). */
export const tidy = (pathname, hash, name) => {
  const want = urlOf(name), now = (pathname.replace(/\/index\.html$/, '/').replace(/(.)\/+$/, '$1') || '/') + (hash || '');
  return now === want || (name === 'home' && now === '/#home') ? null : want;
};
