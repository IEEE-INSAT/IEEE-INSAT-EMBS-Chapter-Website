# How to update the website

All the content that changes is in `src/data/`. You edit a file, check it on your computer, and publish.

## Before you start

```
pnpm install      # once, after cloning
pnpm dev          # opens the site at http://localhost:5173 and updates as you save
pnpm build        # makes the final site in dist/ (run it before publishing to catch mistakes)
```

Publishing: a push to `main` builds the site and uploads it to embs-insat.ieee.tn. Work on another branch and only merge into `main` when the site looks right.

## Add an event or an activity

Open `src/data/events.js` and copy one entry of the `EVENTS` list. The order in the file does not matter: the site sorts them by date.

```js
{
  title: "Summer School 10.0",
  type: "activity",            // "event" goes to Events, "activity" to Activities
  start: "2027-09-25",         // year-month-day
  end: "2027-09-26",           // only for events on several days
  category: "Technical",
  description: "One or two sentences about it.",
  image: "summer-school-10-2027",   // name of the photo, without .jpg (see Photos below)
  link: "https://events.vtools.ieee.org/m/123456",   // vTools page, or null
},
```

- The six newest of type "event" also appear in "Latest" on Home.
- More photos under "Details": add a line to `MORE_PHOTOS` with the exact title and the photo names.
- No photo yet: write `'The title': 'stand-in-teamwork'` in `STAND_IN`.
- "Coming up" at the top of Events is the `UPCOMING` list at the end of the file. When a date and a place are known, write them in `when`.

## Add photos

Photos have short names in lowercase with dashes, such as `summer-school-10-2027`. The code uses the name without `.jpg`.

1. Make the photo a JPG about 1600 px wide (or smaller), under 300 KB if possible.
2. Put it in `public/photos/` with its name, for example `public/photos/summer-school-10-2027.jpg`.
3. Use the name in a data file (`image: "summer-school-10-2027"`).

### Cloudinary

`site.config.js` has one setting:

- `photos: 'local'`: photos come from `public/photos/` (how the site works now).
- `photos: 'cloudinary'`: photos come from Cloudinary (cloud `rub0xewq`), at the right size for each screen.

To switch:

1. Run `pnpm photos`. It copies every photo into `cloudinary-upload/` (not saved in git).
2. In Cloudinary, Media Library, upload the whole folder content. In the upload settings, keep the file name as the public ID and turn off "unique filename", so `summer-school-10-2027.jpg` becomes `summer-school-10-2027`.
3. If you put them in a Cloudinary folder, write its name in `cloudinaryFolder` (for example `'embs/'`).
4. Set `photos: 'cloudinary'` and run `pnpm build`. The build then leaves the photos out of `dist/`.

After the switch, a new photo goes to Cloudinary (same name) and its name goes into the data file. You can keep a copy in `public/photos/`.

Logos and 3D files always stay in the project (`public/logos/`, `src/about/hand-mesh.js`).

## Change the team

Open `src/data/team.js`. Each line is one person:

```js
{ photo: 'team-mohamed', name: 'Mohamed Graja', role: 'Chairman', linkedin: 'https://www.linkedin.com/in/...' },
```

- The photo is a portrait (about 4:5), named `team-firstname`, added like any photo. Use `team-placeholder` when there is no photo yet.
- `linkedin` is the full address, or `null`.
- The 3D lab on Home has six frames on its photo wall (three left, three right of the door), so keep six people. The order of the list is the order on the wall.

## Other content

| What | File |
| --- | --- |
| Numbers on Home (members, events held, founded, awards) | `src/data/home.js`, `NUMBERS` |
| Photos that fly out of the microscope | `src/data/home.js`, `CELLS` and `CELL_ALTS` |
| "What we do" slides | `src/data/home.js`, `DOING` |
| "Connect, Innovate, Engineer." photos | `src/data/home.js`, `GATHER` |
| Sponsors slider (logos in `public/logos/white` and `public/logos/color`, `.webp`) | `src/data/sponsors.js` |
| Address, phone, email, social links | `src/data/site.js` |

Texts on About us are in `src/pages/About.jsx`.

## Check before publishing

- `pnpm build` ends without errors.
- `pnpm preview` and open http://localhost:4173: look at Home, About us, Events, Activities, Team and Contact on a computer and on a phone.
- Each new photo shows: a misspelled photo name gives a broken image.
