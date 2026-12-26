# Notes for the owner

Questions that came up while you were away. For each one I chose the safest option and kept going.
You can change any of them.

## Questions and the choice made

### Page addresses on the FTP server
The site uses clean addresses (`/about`, `/events`, `/activities`, `/team`, `/contact`). The build puts a copy of the page in `dist/about/index.html`, `dist/events/index.html` and so on, so each address opens directly on any server, with no server setting.
A `404.html` is added too. No `.htaccess` is uploaded, because I can't test the server and a wrong rule could break the whole site. If you want one (error page, compression, caching), `deploy/htaccess-optional.txt` has a ready one: rename it `public/.htaccess`.
The old site's addresses keep working: `/awards` opens the award on About us, and old hash links (`/#about`, `/#team`...) go to the right place.

### Page title
The design's tab title was "EMBS INSAT lab journey" (a working name). The site uses "IEEE EMBS INSAT Student Branch Chapter", and each page changes it as in the design's script. Change it in `index.html` if you prefer.

### Entries without a vTools link
Two activities have no vTools link yet (Air Liquide visit, ISO 14001 workshop; marked TODO in `src/data/events.js`). As in the design, they show no vTools button. If a future event in "Latest" on Home has no link, its card opens the Events page instead of a dead link.

### GitHub Action
`.github/workflows/main.yml` now uses Node 24, pnpm (the version in `package.json`, `packageManager`), builds with `pnpm build` and uploads `dist/` to the same server, folder and secrets. It runs only on a push to `main`.
- The upload action is now `SamKirkland/FTP-Deploy-Action@v4.3.5` (was 4.2.0). It only sends changed files, so the old site's files (`static/`, `manifest.json`...) stay on the server, unused. You can delete them by hand on the FTP server after the first deploy. I did not turn on its "clean slate" option, which deletes everything on the server first.
- `pnpm-lock.yaml` now also records the pnpm version (pnpm 12 does this), so the Action installs exactly the same packages.
- Please check this file before you commit. Nothing was pushed.

### Things only you can check
- The 3D lab and the 3D fields: headless Chrome draws WebGL in software (about 0.3 frames per second, the design too), so I could not check smoothness. Please try Home and About us on a real computer and a phone.
- The six team LinkedIn links: LinkedIn refuses automatic checks (code 999). Please click them once.
- The contact form opens your mail app (as in the design); I checked the message it prepares, not that a mail arrives.
- Cloudinary: the upload could not be tested from here. The test build with `photos: 'cloudinary'` gives correct addresses; once you upload, open the site with that setting and check that photos appear.


### Photos that are not on the site
The design's `img/` folder has 12 photos that no page uses, so they were left out of the site and out of `cloudinary-upload/`:
about-visit, adwya-visit-group, ieee-day-2021, ieee-day-2022, ieee-sparkle-2024-poster, industrial-visit, team-building-2021, team-building-2022, team-building-2023, about-award, about-ss9, about-tsyp13.
They are still in `../new-site/img/` if you want to use them. (`about-award` and `about-tsyp13` are sharper versions of the two award photos; the design shows the softer ones.)

### Photo names
The photos were renamed so each name says what it shows: `event-number-year-what`, for example `summer-school-5-2022-quiz`.
Posters keep `-poster` at the end: the site uses that to show them whole. The photos that stand in for old events with no photo of their own start with `stand-in-`.
Old name → new name (only the ones that changed):

| Design (img/) | Now (public/photos and Cloudinary) |
|---|---|
| about-assembly | general-assembly-group |
| about-award-soft | regional-award-2020-team |
| about-ed-listen | stand-in-audience-listening |
| about-ed-mentor | stand-in-mentoring |
| about-ed-talk | stand-in-talk |
| about-ed-team | stand-in-teamwork |
| about-human-library | human-library-1-2023-speakers |
| about-ss5-quiz | summer-school-5-2022-quiz |
| about-ss5-trainer | summer-school-5-2022-trainer |
| about-ss5 | summer-school-5-2022-lecture |
| about-ss6 | summer-school-6-2023-certificates |
| about-ss8 | summer-school-8-2025-trainer |
| about-ss9-ai | summer-school-9-2026-ai-workshop |
| about-summer-2026 | summer-school-9-2026-participant |
| about-summer-group | summer-school-8-2025-group-dna-model |
| about-summer-hands | summer-school-8-2025-product-test |
| about-timeless | timeless-exchange-2026-table |
| about-tsyp13-soft | tsyp13-2025-trophy |
| certified-workshop-2026 | iso-14001-workshop-2026-certificates |
| hackathon-wib-2024 | wib-2024-winning-team |
| wib-2024 | wib-2024-cheque |
| summer-school-group | summer-school-8-2025-banner |
| summer-school-9-audience | summer-school-9-2026-audience |
| summer-school-vi-2023 | summer-school-6-2023 |
| summer-school-5-biocosmetics-2022 | summer-school-5-2022-biocosmetics |
| summer-school-5-biomedical-2022 | summer-school-5-2022-biomedical |
| summer-school-2024-mental-health | summer-school-7-2024-mental-health |
| summer-school-2024-pharmacology | summer-school-7-2024-pharmacology |
| summer-school-2025-cosmetics | summer-school-8-2025-cosmetics |
| summer-school-2025-robotics | summer-school-8-2025-robotics |
| work-iso14001-listening | iso-14001-workshop-2026-listening |
| work-iso14001-smile | iso-14001-workshop-2026-smile |
| work-iso14001-trainer | iso-14001-workshop-2026-trainer |
| work-iso17025-trainer | iso-17025-training-2022-trainer |
| iso-17025-2022 | iso-17025-training-2022 |
| work-iso9001-board | iso-9001-training-2022-board |
| work-iso9001-group | iso-9001-training-2022-group |
| iso-9001-2022 | iso-9001-training-2022 |
| work-sexed-participants | sex-education-2021-participants |
| work-sexed-speaker | sex-education-2021-speaker |
| work-ss5-group | summer-school-5-2022-group |
| work-ss9-ai | summer-school-9-2026-ai-session |
| work-ss9-audience | summer-school-9-2026-audience-2 |
| work-wib-mentoring | wib-2024-mentoring |
| work-wib-second | wib-2024-teams |
| ieee-day-2023-human-library | human-library-1-2023-ieee-day |
| air-liquide-visit-2026 | air-liquide-visit-2026-group |

### Cloudinary upload settings
For the photos to be found, each one must keep its file name as its public ID on Cloudinary, with no random characters added.
In Cloudinary: Settings > Upload > Upload presets, for Media Library uploads: "Use filename or externally defined Public ID" on, "Unique filename" off.
If the photos get random endings anyway, tell me and I will add a list that maps each name to its public ID instead.
