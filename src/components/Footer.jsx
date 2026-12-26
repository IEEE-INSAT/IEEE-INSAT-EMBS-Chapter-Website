import { urlOf } from '../lib/places.js';
import { CONTACT, SOCIAL } from '../data/site.js';
import { PinIcon, PhoneIcon, MailIcon, FacebookIcon, InstagramIcon, LinkedInIcon } from './icons.jsx';

export default function Footer() {
  return (
    <footer id="contact" data-behind-intro>
      <img src="/logos/logo-insat.png" alt="IEEE EMBS INSAT Student Branch Chapter" width={640} height={342} loading="lazy" />
      <address>
        <h2>Contact us</h2>
        <p><PinIcon /><span>INSAT, Centre Urbain Nord, BP&nbsp;676<br />1080 Tunis Cedex</span></p>
        <a href={`tel:${CONTACT.phone}`}><PhoneIcon />{CONTACT.phoneFooter}</a>
        <a href={`mailto:${CONTACT.email}`}><MailIcon />{CONTACT.email}</a>
      </address>
      <nav aria-label="Pages">
        <h2>Pages</h2>
        <a href={urlOf('about')}>About us</a><a href={urlOf('events')}>Events</a><a href={urlOf('activities')}>Activities</a><a href={urlOf('team')}>Team</a>
      </nav>
      <Social labels={['Facebook', 'Instagram', 'LinkedIn']} />
    </footer>
  );
}

// The three social links, also used in "Connect, Innovate, Engineer." on Home.
export function Social({ labels }) {
  return (
    <div className="social">
      <a href={SOCIAL.facebook} target="_blank" rel="noopener" aria-label={labels[0]}><FacebookIcon /></a>
      <a href={SOCIAL.instagram} target="_blank" rel="noopener" aria-label={labels[1]}><InstagramIcon /></a>
      <a href={SOCIAL.linkedin} target="_blank" rel="noopener" aria-label={labels[2]}><LinkedInIcon /></a>
    </div>
  );
}
