# EMBS INSAT website: rebuild in React

The approved design is in `../new-site` (plain HTML, CSS, JS). Its brief is `../new-site/REBUILD-IN-REACT.md`.
This repository is being rebuilt in React to match that design: same look, same behaviour.

## Safety (never break these)
- A push to `main` publishes to embs-insat.ieee.tn through the GitHub Action. **Never push to `main`.**
- Work only on the branch `new-website`.
- The old site is tagged `backup-old-site` (on `main`, commit 308cffd).
- Do not push, merge or publish anything without asking the owner first.
- **Never commit, tag, push or publish.** The owner makes one commit at the end.
- Only change files in this repo and in `../backups`. Never change `../new-site`.
- After each step that works, copy the project to `../backups/step-N`, without `node_modules`, `dist` and `.git`.
- When a question comes up while the owner is away: choose the safest option, write it in `NOTES.md`, and continue.
- No API key or secret in the code or the repo. The Cloudinary cloud name `rub0xewq` is public and is the only Cloudinary value used.

## Tools
- Use **pnpm**, never npm (npm gets stuck on this computer). Node 26 and pnpm 12 are installed.
- Stack: React, Vite, React Router, Tailwind CSS, Three.js (only on the pages that use it).
- No Contentful and no React Query for now. Content lives in data files under `src/data/` so Contentful can replace them later without redoing the pages.

## Rules for the content
- Keep the texts exactly as they are in `../new-site`.
- Light and fast: no lag, no video. Purple and pink, soft effects.
- Do not use the words "Congress" (for BioIT) or "campus". BioIT is a collaboration with the INSAT CS chapter.
- No "Join us" buttons, no fees, no sponsor button.
- Menu order: Home, About us, Events, Activities, Team, Contact.

## Order of work (from the brief)
1. Run `../new-site` with a local server and look at every page. It is the reference.
2. Replace the old React 17 / Create React App code with a new Vite project. Keep `.git` and `.github`.
3. Menu, footer, Events, Activities, Team and Contact. The 35 events are in `events.js`.
4. About us: DNA, changing background colours, 3D "Our fields" pictures (`about.js`, `fields3d.js`, `hand-mesh.js`).
5. Home: intro (`intro.js`) and 3D lab (`stage.js`, `home.js`, `lab/`). Keep the Three.js and canvas code as it is, inside React components that start it and clean it up.
6. Photos: sort `img/` into one folder with clear names for the owner to drag into Cloudinary, then load them from there at the right size. Logos and 3D files stay in the project.
7. Compare every page with the design at computer and phone sizes. Check speed, links and the contact form.
8. GitHub Action: current Node, pnpm, upload Vite's `dist`. Same FTP server, folder and secrets, only from `main`. Page links must open directly on the FTP server (rewrite rule or hash links).
9. Short guide on adding events, photos and team members.

## Decisions
- 2026-12-23: tag `backup-old-site` and branch `new-website` created locally. Nothing pushed.
- 2026-12-23: plan approved. Do steps 1 to 10 without stopping.
- "Congress" stays only in the TSYP sentence on About us (its official name).
- Clean addresses: `/`, `/about`, `/events`, `/activities`, `/team`, `/contact`. Each gets its own `index.html` copy at build time so it opens directly on the FTP server; `.htaccess` added too. Old hash links (`#about`, `#awards`, `#team`...) still work.
- The design's CSS is kept as it is, next to Tailwind.
- Three.js: the same version as `../new-site/vendor`.
- GitHub Action: Node 24 and pnpm. The owner checks it before committing.
- `cloudinary-upload/` is in `.gitignore`. Photos load locally until the owner uploads them; one setting switches to Cloudinary.
- Open questions go in `NOTES.md`.
- No `.htaccess` is shipped (it can't be tested from here); `deploy/htaccess-optional.txt` is ready if the owner wants one. `/awards` (old address) opens the award on About us.
- The upload action is `SamKirkland/FTP-Deploy-Action@v4.3.5`, without "clean slate": old files stay on the server.
- How to add content is in `GUIDE.md`.
- 2026-12-24: "Our fields" 3D figures in realistic colours (`src/about/fields3d.js`, only colours, materials and lights): molecule atoms red (carbon and oxygen, the owner's choice instead of grey carbon) and white hydrogen with white bonds; robotic arm dark blue and black metal with lighter joints; skin-coloured matte hand; deep red heart (vertex colours: brighter top, darker tip and groove, since it has no separate vessels); clear glass flasks with turquoise, amber and magenta liquids; green leaves with lighter veins (vertex colours). Neutral reflections and a white rim light, so every figure stands out on the purple page. No textures, no new library.
- 2026-12-24: the Home lab journey is slower. `src/home/pace.js` holds the stops (moved from `lab/journey.js`, unchanged) and one number per stop and per move, in screens of scrolling. Moves use a soft curve that joins the speed of the stops around them; the camera follows the scrolling softly with a top speed (`topSpeed`) and fades and jumps when far behind (`jump`, for example after dragging the scrollbar). The journey height follows the numbers (`--screens` in `index.css`). Links still land directly; less motion still jumps from stop to stop. After the owner tried it: Award → Team 2.3 screens, and the move across the door between the two photo walls (Yomna → Zaineb) has its own number, `acrossTheDoor` 2.2. In `stage.js` the table is imported as `JOURNEY`, because `PACE` there is the speed of the Latest row (the name clash froze the camera once).
- 2026-12-24: the intro is decided when Home first renders (`Home.jsx`, `introPlays`): it plays only on the first opening of a visit (sessionStorage), at the bare Home address and without less motion. Otherwise Home renders already finished (copy shown, Skip hidden, "Replay intro" button) and `intro.js` starts in its finished state before the first paint, so coming back never flashes the intro. A reload in the same tab keeps the visit, so it opens finished too; a new tab or window plays the intro again.

## Notes about the design (found while reading it)
- One HTML page with four views: home, about, events, activities. Team (`#team`) and Contact (`#contact-us`) are stops on the Home page, not separate pages.
- Navigation uses hash links (`#about`, `#events`, ...).
- The contact form opens the visitor's mail app (`mailto:`); there is no server behind it.
- Three.js is vendored in `../new-site/vendor` and loaded through an import map.
- The intro has an optional sound (`intro.mp3`). Audio, not video.

## How the code is organised
- `site.config.js`: the one setting for photos (`local` or `cloudinary`), the Cloudinary cloud name and folder.
- `src/data/`: all content that changes (events, team, home numbers and photos, sponsors, contact). Ready to be replaced by Contentful later.
- `src/App.jsx`: React Router gives the address; `lib/places.js` maps addresses to pages and places; `lib/shell.js` (from the design's home.js) marks the menu and moves to the right place.
- Page scripts of the design are kept as they were, wrapped as `startX(s)` functions. `s` is a scope (`lib/scope.js`) that removes every listener, observer, timer and animation when the page closes. What the design kept on `window` (stage, nerve, openHome...) is in `lib/shared.js`.
- The menu and footer are rendered once (memo) because the scripts add classes to them.
- No React StrictMode: it would start the WebGL scenes twice in development.
- Pages start and stop their scripts in `useLayoutEffect`, not `useEffect`: a `useEffect` cleanup runs after React has removed the page, and one more animation frame could then reach a removed element (this happened in testing).
- Three.js `compileAsync` keeps checking shaders in the background: the lab and the 3D fields free their renderer only after it has finished, otherwise leaving the page quickly throws an error.
- Headless Chrome draws WebGL in software (about 0.3 frames per second for the lab, the same for the design), so the smoothness of the 3D cannot be checked here: the owner checks it on a real computer and phone.
- Screenshots and checks are made with headless Chrome (playwright-core installed outside the repo, in a temporary folder).

## Done
- [x] Backup tag and branch
- [x] This file
- [x] Plan approved by the owner
- [x] Step 1: design looked at in a local server, screenshots of every page and every Home stop at 1440×900 and 390×844
- [x] Step 2: old Create React App code removed; new Vite + React 19 + React Router 8 + Tailwind 4 + three 0.160.0 project (pnpm)
- [x] Step 3: menu, footer, Events, Activities, Team data, contact section (form and neurons). Same pixels as the design; navigation and form tested
- [x] Step 4: About us (DNA, background colours, 3D fields, editions, dialog). Same height and look as the design; opening it 20 times leaves no WebGL context behind
- [x] Step 5: Home: intro (with sound, skip, once per visit) and 3D lab, started and freed with the page. Every stop compared with the design at both sizes; 15 visits in a row leave no WebGL context behind
- [x] Step 6: photos renamed (`event-number-year-what`), `pnpm photos` copies them to `cloudinary-upload/`; `photo()` gives local or Cloudinary addresses at the right width (`site.config.js`)
- [x] Step 7: every page compared with the design at both sizes (differences only from animation and photo load timing); 17 internal links valid, 40 of 47 external links answer (ieee.org 202, 6 LinkedIn block bots); content rules checked; old addresses (`/awards`, `/#about`...) land right; same images as the design, lighter JS and CSS
- [x] Step 8: GitHub Action: Node 24, pnpm (`packageManager` in package.json), `pnpm install --frozen-lockfile`, `pnpm build`, upload `dist/`, same server, folder and secrets, only on push to `main`
- [x] Step 9: `GUIDE.md` (events, photos and Cloudinary, team, other content)
