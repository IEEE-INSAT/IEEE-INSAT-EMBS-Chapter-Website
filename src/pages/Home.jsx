// Home: the intro, the 3D lab (with the team on its photo wall), how to join, the contact section and the sponsors.
import { useLayoutEffect, useState } from 'react';
import { useLocation } from 'react-router';
import Photo from '../components/Photo.jsx';
import { Social } from '../components/Footer.jsx';
import { EVENTS, eventDate } from '../data/events.js';
import { TEAM } from '../data/team.js';
import { NUMBERS, CELLS, CELL_ALTS, DOING, GATHER } from '../data/home.js';
import { SPONSORS } from '../data/sponsors.js';
import { CONTACT } from '../data/site.js';
import { photo } from '../lib/photos.js';
import { urlOf, nameOf } from '../lib/places.js';
import { createScope } from '../lib/scope.js';
import { startHome } from '../home/start.js';

const events = EVENTS.filter(e => e.type === 'event');
const isPoster = name => /-poster$/.test(name || '');
const LINKEDIN = 'M4.5 9.2h3.400V20H4.5zM6.2 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10.2 9.2h3.2v1.5c.6-1 1.800-1.800 3.400-1.800 3 0 3.900 1.900 3.900 4.800V20h-3.400v-5.700c0-1.5-.4-2.600-1.700-2.600-1.400 0-2 1-2 2.600V20h-3.400z';

// Does the intro play when Home opens? Only on the first opening of the visit, on the bare Home address, without "less motion".
// Decided before the first paint, so Home never shows the intro's first frame when it should open finished.
function introPlays(location) {
  let seen = null; try { seen = sessionStorage.getItem('embs-intro-seen'); } catch (e) {}
  return !seen && nameOf(location.pathname, location.hash) === 'home' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function Home() {
  const location = useLocation();
  const [plays] = useState(() => introPlays(location));   // fixed for as long as Home stays open
  // useLayoutEffect: its cleanup runs before React removes the page, so no animation frame can reach a removed element
  useLayoutEffect(() => {
    const s = createScope();
    startHome(s);
    return () => s.stop();
  }, []);

  return (
    <main data-view="home">
      {/* One tall block. Scrolling through it moves the camera (home/lab/journey.js), the panels below fade in at each stop. */}
      <div className="journey" id="journey">
        <div className="stage" id="lab-view">
          <canvas id="lab" aria-hidden="true"></canvas>

          <section className={plays ? 'intro' : 'intro dna-right reveal-copy'} id="intro" aria-label="Welcome to EMBS INSAT" data-finished={plays ? undefined : ''}>
            <canvas id="dna-scene" aria-hidden="true"></canvas>
            <div className="intro-copy">
              <div className="logo-wrap"><img className="logo" loading="lazy" src="/logos/logo-insat.png" alt="IEEE EMBS INSAT Student Branch Chapter" /></div>
              <h1><span>Engineering</span><span>meets life</span></h1>
              <div className="tagline"><p>Where engineering, medicine and biology come together to imagine what human life can become.</p><p>An interdisciplinary community of curious minds, building bridges between technology and the life sciences.</p></div>
              <p className="intro-cta"><a className="explore" href={urlOf('who')}>Enter the lab <span>↓</span></a><a className="explore" href={urlOf('contact-us')}>Contact us</a></p>
            </div>
            <button className="skip" id="skip" type="button" hidden={!plays}>Skip intro ↗</button>{/* hidden when Home opens finished; "Replay intro" shows it again */}
            <button className="sound" id="sound" type="button">{plays ? '♪ Play with sound' : '↻ Replay intro'}</button>
            <audio id="introSound" preload="none" src="/intro.mp3"></audio>
          </section>

          <div className="stops" data-behind-intro>
            <section className="stop left" data-stop="who">
              <h2>Students who believe engineering can change lives</h2>
              <p>Since 2017, EMBS INSAT has brought together students from different fields around one shared curiosity: how can technology make a difference in people’s lives? By connecting ideas across disciplines, we explore the science and innovations shaping tomorrow’s healthcare—and turn what we learn into experiences that reach beyond the classroom.</p>
              <a className="more" href={urlOf('about')}>More about us</a>
            </section>

            <section className="stop lens" data-stop="highlight">
              <div className="cells" id="cells">
                {CELLS.map(([f, , , , , , , at]) => (
                  <figure key={f}><img src={photo(f, 700)} alt={CELL_ALTS[f] || EVENTS.find(e => e.image === f)?.title || ''} style={{ objectPosition: at }} /></figure>
                ))}
              </div>
              <div className="lens-text">
                <h2>A year with EMBS INSAT</h2>
                <p>Every year is a new chance to discover, experiment and connect. We start with our Summer School in September, then keep curiosity moving with talks, bootcamps and hands-on learning, from bioinformatics to robotics and mental well-being.</p>
                <a className="btn light" href={urlOf('activities')}>See our workshops</a>
              </div>
            </section>

            <section className="stop numbers" data-stop="numbers">
              <div className="top"><h2>The chapter in numbers</h2><p>A growing community, a shared purpose and years of turning curiosity into action.</p></div>
              <dl id="stats">
                {[[NUMBERS.members + '+', 'members'], [NUMBERS.held + '+', 'events and activities'], [NUMBERS.awards, 'regional award'], [NUMBERS.founded, 'founded at INSAT']].map(([n, l]) => (
                  <div key={l}><dt>{l}</dt><dd>{n}</dd></div>
                ))}
              </dl>
            </section>

            <section className="stop onscreen" data-stop="latest">
              <div className="head"><h2>Latest events</h2><a className="more" href={urlOf('events')}>See all events</a></div>
              <div className="reel"><div className="reel-track" id="latest-row">
                {events.slice(0, 6).map(e => (
                  <a key={e.title} className="card" href={e.link || urlOf('events')} {...(e.link ? { target: '_blank', rel: 'noopener' } : {})}>
                    <span className={e.image ? 'pic' : 'pic none'}><img src={e.image ? photo(e.image, 600) : '/logos/logo-nav.png'} alt="" loading="lazy" style={isPoster(e.image) ? { objectPosition: '100%' } : undefined} /></span>
                    <time dateTime={e.start}>{eventDate(e.start, e.end)}</time><h3>{e.title}</h3><p>{e.description}</p></a>
                ))}
              </div></div>
            </section>

            <section className="stop left" data-stop="what">
              <h2>What we do</h2>
              <ul className="plain" id="doing">{DOING.map(d => <li key={d.name}><b>{d.name}</b> {d.text}</li>)}</ul>
              <a className="more" href={urlOf('activities')}>All activities</a>
            </section>

            <section className="stop left" data-stop="award">
              <h2>Our awards</h2>
              <p>In 2020, IEEE EMBS named us the Outstanding Regional Student Chapter in the Middle East and Africa. In 2025, our team took 1st place in the WIE × EMBS × CIS Challenge at TSYP 13. One award celebrates the chapter we built together, the other what our students can do when they take on a challenge.</p>
              <p className="wins"><a href={urlOf('awards')}><b>Regional award</b>2020</a><a href={urlOf('tsyp13')}><b>1st place, TSYP 13</b>2025</a></p>
            </section>

            <section className="stop foot" data-stop="crew">
              <h2>Meet the team</h2>
            </section>
            <div id="people">
              {TEAM.map((m, i) => (
                <section key={m.name} className={`stop person ${i < 3 ? 'to-left' : 'to-right'}`} data-stop={'person' + i}>
                  <h2>{m.name}</h2><p>{m.role}</p>
                  {m.linkedin && <a className="in" href={m.linkedin} target="_blank" rel="noopener" aria-label={`${m.name} on LinkedIn`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={LINKEDIN} /></svg>LinkedIn</a>}
                </section>
              ))}
            </div>
          </div>

          <nav className="dots" id="dots" aria-label="Stops in the lab" data-behind-intro></nav>
        </div>
      </div>

      <div data-behind-intro>
        <section className="daylight" id="join">
          {/* Recent gatherings: the list is in data/home.js (GATHER) */}
          <div className="gather">
            {GATHER.map((col, i) => (
              <div key={i}>{col.map(g => <span key={g.photo} style={{ aspectRatio: g.ratio }}><Photo name={g.photo} w={500} alt={g.alt} style={g.at ? { objectPosition: g.at } : undefined} loading="lazy" /></span>)}</div>
            ))}
          </div>
          <div>
            <h2>Connect, Innovate, Engineer.</h2>
            <p>Whatever your field of study, your curiosity has a place here. Meet people who see problems from different angles, explore ideas that cross disciplines and take part in experiences that connect engineering to life. Come learn, create and grow with us.</p>
            <Social labels={['Follow us on Facebook', 'Follow us on Instagram', 'Follow us on LinkedIn']} />
          </div>
        </section>
        {/* HOW TO JOIN: the four steps. The styles are at the end of contact.css. */}
        <section className="how" aria-labelledby="t-how">
          <h2 id="t-how">How to join EMBS INSAT</h2>
          <p>You don’t need a biology background or any experience, just curiosity.</p>
          <ol>
            <li><h3>Watch for the call.</h3><p>We announce recruitment every year on Facebook and Instagram.</p></li>
            <li><h3>Tell us about you.</h3><p>Apply when it opens, or write to us at any time.</p></li>
            <li><h3>Meet the team.</h3><p>We get to know each other and find where you fit.</p></li>
            <li><h3>Jump in.</h3><p>Come to workshops, join a project or help organise an event.</p></li>
          </ol>
        </section>
        {/* CONTACT: address, phone and email are here and in the footer (data/site.js). home/contact.js prepares the email. */}
        <section className="hello" id="contact-us">
          <canvas id="nerve" aria-hidden="true"></canvas>
          <h2>Reach out to us</h2>
          {/* Four neurons, drawn by home/nerve.js. Choosing one sends a signal to the form and fills in the subject. "value" is the subject it writes. */}
          <fieldset className="topics" id="hello-topics">
            <legend>Pick a neuron to start your message.</legend>
            <label><input type="radio" name="topic" value="Be part of EMBS" form="hello-form" /><span className="what"><b>Be part of EMBS</b></span><i className="cell" aria-hidden="true"></i></label>
            <label><input type="radio" name="topic" value="Build something together" form="hello-form" /><span className="what"><b>Build something together</b><span>For companies, labs, clubs and associations</span></span><i className="cell" aria-hidden="true"></i></label>
            <label><input type="radio" name="topic" value="An idea for what to do next" form="hello-form" /><span className="what"><b>What should we do next?</b><span>Suggest a topic, a speaker or a place to visit</span></span><i className="cell" aria-hidden="true"></i></label>
            <label><input type="radio" name="topic" value="A question for you" form="hello-form" /><span className="what"><b>Ask us anything</b><span>No question is too small</span></span><i className="cell" aria-hidden="true"></i></label>
          </fieldset>
          <div className="hello-info">
            <dl>
              <div><dt>Address</dt><dd><a href={CONTACT.map} target="_blank" rel="noopener">{CONTACT.address}</a></dd></div>
              <div><dt>Phone</dt><dd><a href={`tel:${CONTACT.phone}`}>{CONTACT.phoneShown}</a></dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></dd></div>
            </dl>
          </div>
          <form id="hello-form">
            <label className="wide" htmlFor="hello-subject">Subject<input id="hello-subject" name="subject" placeholder="Pick a neuron, or write your own" required /></label>
            <label htmlFor="hello-name">Your name<input id="hello-name" name="name" autoComplete="name" required /></label>
            <label htmlFor="hello-email">Your email<input id="hello-email" name="email" type="email" autoComplete="email" required /></label>
            <div className="wide message"><label htmlFor="hello-message">Message<textarea id="hello-message" name="message" rows={6} aria-describedby="hello-use" required></textarea></label><button type="button" id="hello-use" tabIndex={-1} hidden><span className="keys">Press <kbd>Space</kbd> to use this text</span><span className="touch">Use this text</span></button></div>
            <p className="wide" id="hello-note" role="status">Opens your email app with the message ready to send.</p>
            <button className="btn wide" type="submit">Send message</button>
            <button className="btn ghost wide" type="button" id="hello-copy" hidden>Copy the message</button>
          </form>
        </section>
        <section className="sponsor-slider" id="sponsors">
          <h2>Our sponsors</h2>
          <div className="sponsor-track">
            {/* the list is in data/sponsors.js, newest first. It is shown twice, so the loop has no gap. */}
            {[false, true].map(copy => (
              <ul key={String(copy)} aria-hidden={copy || undefined}>
                {SPONSORS.map(p => (
                  <li key={p.file} style={{ '--w': String(p.w), '--h': String(p.h) }}><img className="white" loading="lazy" src={`/logos/white/${p.file}.webp`} alt={copy ? '' : p.name} /><img className="color" loading="lazy" src={`/logos/color/${p.file}.webp`} alt="" /></li>
                ))}
              </ul>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
