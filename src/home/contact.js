// Contact section: turns the form into an email, ready to send in the visitor's own email app.
// Ported from contact.js of the approved design. The links to this section are handled by lib/shell.js.
import { shared } from '../lib/shared.js';

export function startContact(s) {
const TO = 'embs-insat@outlook.com';
const form = document.getElementById('hello-form'), note = document.getElementById('hello-note'), copy = document.getElementById('hello-copy');
const text = () => `${form.message.value.trim()}\n\n${form.elements.name.value.trim()}\n${form.email.value.trim()}`;

/* The four choices: each one writes the subject. Anything the visitor typed themselves is kept after it. */
const box = document.getElementById('hello-topics'), topics = [...box.querySelectorAll('input')];
const own = s => { const t = topics.find(x => s === x.value || s.startsWith(x.value + ':')); return t ? s.slice(t.value.length + 1).trim() : s.trim(); };
const fields = [...form.querySelectorAll('input,textarea')];         // subject, name, email, message
/* The start of a message for each choice, in the same order. An empty one suggests nothing. */
const STARTS = [
  "Hi! I've been following what you do and I'd love to be part of it. Could you tell me how to join and what the next steps are?",
  '',
  "Hi! I have an idea I'd love to see happen with EMBS INSAT:",
  'Hi EMBS team, I came across your chapter and wanted to get in touch.',
];
const message = form.message, use = document.getElementById('hello-use');
const offer = () => { use.hidden = !message.placeholder || message.value !== ''; };
function suggest() {                                         // shown in gray while the message is empty
  message.placeholder = STARTS[topics.findIndex(x => x.checked)] || ''; offer();
}
function accept() {
  const start = message.placeholder + ' '; message.focus();
  if (!document.execCommand('insertText', false, start)) { message.value = start; form.dispatchEvent(new Event('input')); }   // typed in, so Ctrl+Z works
}
let held = false;
message.addEventListener('keydown', e => {                    // Space accepts; once the box has text, it types a space as usual
  if (e.key !== ' ' || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) { held = false; return; }
  if (!use.hidden) { e.preventDefault(); held = true; accept(); } else if (e.repeat && held) e.preventDefault();   // a key held too long adds no extra spaces
  else held = false;
});
use.addEventListener('click', accept);
form.addEventListener('input', offer);
let waiting = 0;
function light() {                                           // the neuron follows the subject, also when it is edited by hand
  const s = form.subject.value, i = topics.findIndex(x => s === x.value || s.startsWith(x.value + ':'));
  topics.forEach((x, k) => { x.checked = k === i; }); shared.nerve?.pick(i); if (message.placeholder !== (STARTS[i] || '')) suggest();
}
const progress = () => shared.nerve?.fields(fields.map(f => f.value.trim() !== '' && f.validity.valid));
box.addEventListener('change', e => {
  const i = topics.indexOf(e.target); clearTimeout(waiting); shared.nerve?.pick(i, true);
  waiting = s.timeout(() => {                                        // the subject appears when the signal reaches it
    const rest = own(form.subject.value); form.subject.value = e.target.value + (rest ? ': ' + rest : '');
    if (STARTS.includes(message.value.trim())) message.value = '';     // an accepted text nobody added to follows the new choice
    suggest();
    form.dispatchEvent(new Event('input'));
  }, shared.nerve?.delay ?? 0);
});
form.addEventListener('input', progress);
form.subject.addEventListener('input', () => { clearTimeout(waiting); light(); });

form.addEventListener('submit', e => {
  e.preventDefault();
  const a = document.createElement('a');
  a.href = `mailto:${TO}?subject=${encodeURIComponent(form.subject.value.trim())}&body=${encodeURIComponent(text())}`;
  document.body.append(a); shared.nerve?.send(); s.timeout(() => { a.click(); a.remove(); }, shared.nerve?.delay ?? 0); s.add(() => a.remove());
  note.textContent = `Your email app should be open now: press send there. If it did not open, copy the message and write to ${TO}.`;
  copy.hidden = false;
});
copy.addEventListener('click', () => navigator.clipboard.writeText(text()).then(() => { note.textContent = `Message copied. Paste it into an email to ${TO}.`; })
  .catch(() => { form.message.focus(); form.message.select(); note.textContent = `Copy the selected text and send it to ${TO}.`; }));

const section = document.getElementById('contact-us');
const link = name => document.querySelector(`#menu [data-nav=${name}]`);
let here = false;
const spot = () => {                                                  // the menu shows where you are
  const r = section.getBoundingClientRect(), now = document.body.dataset.page === 'home' && r.height > 0 && r.top < innerHeight * .5 && r.bottom > innerHeight * .5;
  if (now === here) return; here = now; link('contact').classList.toggle('on', now);
  if (document.body.dataset.page === 'home') { link('home').classList.toggle('on', !now); link('team').classList.remove('on'); }
};
s.on(window, 'scroll', spot, { passive: true }); s.on(window, 'popstate', spot); s.timeout(spot, 300);   // a direct link may land here without a scroll
shared.spot = spot; s.add(() => { shared.spot = null; });
}
