import { urlOf } from '../lib/places.js';

// The menu. Its behaviour (phone menu, the highlight that glides to the open page, the marks) is in lib/shell.js.
// It is drawn once and never re-rendered, because the page scripts mark its links directly.
export default function Header() {
  return (
    <header className="nav" id="nav" data-behind-intro>
      <a className="nav-logo" href={urlOf('home')} aria-label="EMBS INSAT home"><img src="/logos/logo-nav-insat.webp" alt="IEEE EMBS INSAT Student Branch Chapter" width={421} height={224} /></a>
      <button className="burger" id="burger" aria-expanded="false" aria-controls="menu">Menu</button>
      <nav id="menu" aria-label="Main">
        <i className="here" aria-hidden="true"></i>
        <a href={urlOf('home')} data-nav="home">Home</a>
        <a href={urlOf('about')} data-nav="about">About us</a>
        <a href={urlOf('events')} data-nav="events">Events</a>
        <a href={urlOf('activities')} data-nav="activities">Activities</a>
        <a href={urlOf('team')} data-nav="team">Team</a>
        <a href={urlOf('contact-us')} data-nav="contact">Contact</a>
      </nav>
    </header>
  );
}
