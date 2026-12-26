// Content of the Home page that is not an event or a team member.

// The chapter in numbers. HELD: everything organised, also what is not listed on Events and Activities.
export const NUMBERS = { members: 150, held: 40, founded: 2017, awards: 1 };

// Photos that fly out of the microscope ("A year with EMBS INSAT").
// photo, x and y in % of the screen (computer), x and y (phone, 0 = hidden on phones), size, depth, part of the photo to centre on
export const CELLS = [
  ['summer-school-8-2025-banner', 74, 37, 50, 27, 35, 1, '50% 70%'], ['iso-14001-workshop-2026-certificates', 92, 68, 84, 42, 23, 1.35, '50% 50%'], ['bioinformatics-docking-2025', 57, 72, 17, 43, 25, 1.2, '50% 60%'],
  ['ctrl-cure-2025', 76, 86, 50, 51, 20, .8, '50% 50%'], ['drugit-summit-2025', 53, 24, 16, 15, 18, .75, '50% 50%'], ['summer-school-9-2026-audience', 93, 23, 86, 16, 18, .85, '50% 60%'],
  ['wib-2024-winning-team', 43, 88, 0, 0, 10, .55, '50% 50%'], ['summer-school-8-2025-cosmetics', 38, 12, 0, 0, 9, .5, '50% 50%'],
];
// Descriptions of the photos above that are not the main photo of an event (the others use the event's title).
export const CELL_ALTS = {
  'summer-school-8-2025-banner': 'Summer School 2025 participants holding the EMBS INSAT banner',
  'iso-14001-workshop-2026-certificates': 'Participants holding their ISO 14001 workshop certificates',
  'summer-school-9-2026-audience': 'Students listening at Summer School 9.0',
  'wib-2024-winning-team': 'Winning team of the Wellness Innovation Bootcamp',
};

// "What we do": the four slides in the lab. image is a photo name; logo is a file in public/logos.
export const DOING = [
  { name: 'Workshops', text: 'Hands-on sessions and certified trainings, from bioinformatics and AI to quality standards.', image: 'iso-14001-workshop-2026-certificates' },
  { name: 'Hackathons', text: 'Teams turn ideas into solutions, as in WIB with Enactus INSAT and CTRL + CURE with ISI.', image: 'wib-2024-winning-team' },
  { name: 'Industrial visits', text: 'A closer look at real workplaces, such as Air Liquide in Borj Cédria and the National Gene Bank.', image: 'air-liquide-visit-2026-tall' },
  { name: 'BioIT', text: 'Biology meets information technology, in collaboration with the INSAT CS chapter.', logo: '/logos/bioit-logo.png' },
];

// "Connect, Innovate, Engineer.": recent gatherings, newest first in each of the three columns.
// ratio: shape of the box; at: part of the photo to keep in view.
export const GATHER = [
  [
    { photo: 'timeless-exchange-2026', alt: 'Students and alumni around a table at Timeless Exchange, February 2026', ratio: '4/5' },
    { photo: 'bioinformatics-docking-2025', alt: 'Participants of the bioinformatics and molecular docking workshop, 2025', ratio: '1', at: '60% 60%' },
    { photo: 'figma-workshop-2025', alt: 'Students working on their laptops at the Figma workshop, 2025', ratio: '4/5' },
  ],
  [
    { photo: 'air-liquide-visit-2026-group', alt: 'The group in safety vests and helmets at the Air Liquide site in Borj Cédria, November 2026', ratio: '1', at: '62% 50%' },
    { photo: 'breathe-out-2025', alt: 'Students at the Breathe Out stand, November 2025', ratio: '4/5' },
    { photo: 'human-library-2-2024', alt: 'Participants of the second Human Library, 2024', ratio: '1' },
  ],
  [
    { photo: 'iso-14001-workshop-2026-certificates', alt: 'Participants holding their ISO 14001 workshop certificates, 2026', ratio: '4/5', at: '50% 100%' },
    { photo: 'summer-school-8-2025-banner', alt: 'Summer School 2025 group with the EMBS INSAT banner', ratio: '1', at: '50% 80%' },
    { photo: 'wib-2024-cheque', alt: 'The winning team of the Wellness Innovation Bootcamp holding their cheque, 2024', ratio: '1', at: '36% 50%' },
  ],
];
