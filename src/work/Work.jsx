// The Events page and the Activities page. The list is in data/events.js; the molecule along it is drawn by work/line.js.
import { useLayoutEffect, useRef, useState } from 'react';
import { EVENTS, MORE_PHOTOS, STAND_IN, UPCOMING, eventDate } from '../data/events.js';
import { photo } from '../lib/photos.js';
import { createScope } from '../lib/scope.js';
import { floats } from '../lib/floats.js';
import { startLine } from './line.js';

const TEXT = {
  events: {
    title: 'Events',
    intro: 'Hackathons, conferences, debates, awareness days and conversations with alumni: our events are where engineering meets health outside the classroom. Many are built with partners, from other student chapters to companies and health professionals.',
    years: 'Choose a year of events',
  },
  activities: {
    title: 'Activities',
    intro: 'Workshops, trainings, company visits and our yearly Summer School: sessions where you learn by doing, from bioinformatics and molecular docking to Python, design and quality standards. Summer School opens each academic year in September.',
    years: 'Choose a year of activities',
  },
};
const season = e => { const [y, m] = e.start.split('-').map(Number), a = m >= 9 ? y : y - 1; return `${a}–${String(a + 1).slice(2)}`; };   // an academic year starts in September
const isPoster = name => /-poster$/.test(name || '');                 // a poster is shown whole: its box takes the poster's shape
const firstPhoto = e => e.image || STAND_IN[e.title];

export default function Work({ part }) {
  const all = EVENTS.filter(e => (part === 'events' ? e.type === 'event' : e.type !== 'event'));
  const seasons = [...new Set(all.map(season))];
  const [year, setYear] = useState('');
  const floatsRef = useRef(null), lineRef = useRef(null), yearsRef = useRef(null), line = useRef(null);
  const t = TEXT[part];

  // useLayoutEffect: its cleanup runs before React removes the page, so no animation frame can reach a removed element
  useLayoutEffect(() => {
    const s = createScope();
    const f = floats(floatsRef.current); s.add(() => f.stop());
    line.current = startLine(s, lineRef.current, yearsRef.current);
    return () => s.stop();
  }, []);
  useLayoutEffect(() => { line.current?.rebuild(); }, [year]);   // a new year: the molecule follows the new list

  let n = 0;                                                         // left, right, left… all the way down
  const groups = seasons.filter(s => !year || s === year).map(s => {
    const list = all.filter(e => season(e) === s), flip = n % 2; n += list.length;
    return { s, list, flip };
  });

  return (
    <main data-view={part} className="work">
      <canvas className="floats" aria-hidden="true" ref={floatsRef}></canvas>
      <section className={part === 'events' ? 'w-part' : 'w-part flip'} aria-labelledby={`t-${part}`}>
        <div className="w-head"><h1 id={`t-${part}`} tabIndex={-1}>{t.title}</h1><p>{t.intro}</p></div>

        {part === 'events' && <>
          <h2 className="w-soon-title">Coming up</h2>
          <div className="w-soon">
            {UPCOMING.map(u => (
              <article key={u.title} className={u.style === 'library' ? 'library' : undefined}>
                {u.style === 'dna' && <NextDna />}
                <h3>{u.logo ? <img src={u.logo} alt={u.title} loading="lazy" /> : u.title}</h3>
                <p>{u.text}</p>
                <p className="by"><b>{u.by}</b>{u.when}</p>
              </article>
            ))}
          </div>
          <p className="more-soon">More will be added soon.</p>
        </>}

        <div className="w-years" id={`years-${part}`} role="group" aria-label={t.years} ref={yearsRef}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14v12H3zM3 9h14M7 2.500v4M13 2.500v4" fill="none" stroke="currentColor" strokeWidth="1.700" /></svg><b>Year</b>
          {['', ...seasons].map(s => (
            <button key={s || 'all'} type="button" data-year={s} aria-pressed={year === s} onClick={() => setYear(s)}><i></i>{s || 'All years'}<span>{s ? all.filter(e => season(e) === s).length : all.length}</span></button>
          ))}
        </div>
        <div className="w-line" id={`all-${part}`} ref={lineRef}>
          <svg className="base" aria-hidden="true"></svg><svg className="lit" aria-hidden="true"></svg><i className="spark"></i>
          {groups.map(({ s, list, flip }) => [
            <h3 key={'h' + s}>{s}</h3>,
            <ol key={'o' + s} className={flip ? 'from-right' : undefined}>{list.map((e, i) => <Entry key={e.title + e.start} e={e} i={i} />)}</ol>,
          ])}
        </div>
      </section>
    </main>
  );
}

/* One event: the card, Details that rolls out under it with the text and small photos, and the vTools link */
function Entry({ e, i }) {
  const id = EVENTS.indexOf(e), first = firstPhoto(e);
  const files = [...(first ? [first] : []), ...(MORE_PHOTOS[e.title] || [])];
  const [open, setOpen] = useState(false), [filled, setFilled] = useState(false), [shot, setShot] = useState(first);
  const toggle = () => { setFilled(true); setOpen(o => !o); };
  const fitPoster = ev => {                                          // a poster takes its own shape
    const img = ev.currentTarget, box = img.parentElement;
    box.style.aspectRatio = box.classList.contains('poster') ? `${img.naturalWidth}/${img.naturalHeight}` : '';
  };
  return (
    <li style={{ gridRow: `${i + 1}/span 2` }} className={open ? 'open' : undefined}>
      <button type="button" className="w-card" tabIndex={-1} onClick={toggle}>
        <span className={isPoster(shot) ? 'ph poster' : 'ph'}><img src={shot ? photo(shot, 800) : '/logos/logo-nav.png'} alt="" loading="lazy" decoding="async" onLoad={fitPoster} /></span>
        <time dateTime={e.start}>{eventDate(e.start, e.end)}</time><b>{e.title}</b></button>
      <p className="w-do"><button type="button" className="more-btn" aria-expanded={open} aria-controls={`roll-${id}`} aria-label={`Details: ${e.title}`} onClick={toggle}>Details <svg viewBox="0 0 12 8" width="12" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg></button>{e.link ? <a href={e.link} target="_blank" rel="noopener" aria-label={`${e.title} on IEEE vTools`}>vTools <span aria-hidden="true">↗</span></a> : null}</p>
      <div className="roll" id={`roll-${id}`}><div>
        {filled && <>
          <p>{e.description}</p>
          {files.length > 1 && <div className="thumbs">{files.map((f, k) => (
            <button key={f} type="button" aria-pressed={f === shot} aria-label={`Photo ${k + 1} of ${files.length}`} onClick={() => setShot(f)}><img src={photo(f, 240)} alt="" decoding="async" /></button>
          ))}</div>}
        </>}
      </div></div>
    </li>
  );
}

/* BioIT: a DNA strand behind the text, still, so it costs nothing */
function NextDna() {
  const n1 = v => +v.toFixed(1);
  let bars = ''; const beads = [];
  for (let i = 0; i < 34; i++) {
    const x = 14 + i * 26, a = i * .42, y = 110 + Math.sin(a) * 84, Y = 110 - Math.sin(a) * 84, z = Math.cos(a);
    bars += `M${x} ${n1(y)}V${n1(Y)}`;
    beads.push(<circle key={'p' + i} cx={x} cy={n1(y)} r={n1(7 + z * 2)} fill="#e48ce6" opacity={n1(.7 + z * .3)} />, <circle key={'w' + i} cx={x} cy={n1(Y)} r={n1(7 - z * 2)} fill="#f6f1fa" opacity={n1(.7 - z * .3)} />);
  }
  return <svg id="next-dna" aria-hidden="true" viewBox="0 0 886 220" preserveAspectRatio="xMaxYMid slice"><path d={bars} stroke="#f6f1fa" strokeWidth="3" opacity=".4" />{beads}</svg>;
}
