// =====================================================================
// EMBS INSAT activities, shown on the Activities page (newest first).
// Source: IEEE vTools reports 2021-2026 (general assemblies and info
// sessions are intentionally left out).
//
// HOW TO ADD AN EVENT: copy one block, then fill in:
//   type        : "event"    -> shown under "Events"
//                 "activity" -> shown under "Activities & Workshops"
//   start / end : "YYYY-MM-DD" (end is optional, for multi-day events)
//   category    : "Technical" | "Professional" | "Humanitarian" | "Non-technical"
//   image       : import the photo at the top of this file, or null if none
//   link        : vTools / Facebook / Instagram link ("" to hide the button)
// The order on the page is automatic (sorted by date).
// =====================================================================

import timelessExchange2026 from "./img/events/timeless-exchange-2026.jpg";
import breatheOut2025 from "./img/events/breathe-out-2025.jpg";
import drugitSummit2025 from "./img/events/drugit-summit-2025.jpg";
import figmaWorkshop2025 from "./img/events/figma-workshop-2025.jpg";
import summerSchool2025Robotics from "./img/events/summer-school-2025-robotics.jpg";
import summerSchool2025Cosmetics from "./img/events/summer-school-2025-cosmetics.jpg";
import ctrlCure2025 from "./img/events/ctrl-cure-2025.jpg";
import bioinformaticsDocking2025 from "./img/events/bioinformatics-docking-2025.jpg";
import humanLibrary2_2024 from "./img/events/human-library-2-2024.jpg";
import aiDrugDiscovery2024 from "./img/events/ai-drug-discovery-2024.jpg";
import unmaskingEmotions2024 from "./img/events/unmasking-emotions-2024.jpg";
import summerSchool2024MentalHealth from "./img/events/summer-school-2024-mental-health.jpg";
import summerSchool2024Pharmacology from "./img/events/summer-school-2024-pharmacology.jpg";
import cancerAwareness2023 from "./img/events/cancer-awareness-2023.jpg";
import csrTraining2023 from "./img/events/csr-training-2023.jpg";
import ieeeDay2023 from "./img/events/ieee-day-2023-human-library.jpg";
import summerSchoolVI2023 from "./img/events/summer-school-vi-2023.jpg";
import canvaTraining2022 from "./img/events/canva-training-2022.jpg";
import photoEditing2022 from "./img/events/photo-editing-2022.jpg";
import teamBuilding2022 from "./img/events/team-building-2022.jpg";
import ieeeDay2022 from "./img/events/ieee-day-2022.jpg";
import bioinformaticsTraining2022 from "./img/events/bioinformatics-training-2022.jpg";
import covidTalks2021 from "./img/events/covid-talks-2021.jpg";
import teamBuilding2021 from "./img/events/team-building-2021.jpg";

const vtools = (id) => `https://events.vtools.ieee.org/m/${id}`;

let timelineElements = [
  // ---------------------------------------------------------------- 2026
  {
    title: "Summer School 9.0",
    type: "activity",
    start: "2026-09-26",
    end: "2026-09-27",
    category: "Technical",
    description:
      "Two weekend sessions with strong member participation, including the workshop “Introduction to Bioinformatics and Computational Biology” led by senior bioengineering student Oussama Njahi.",
    image: null,
    link: vtools(583271),
  },
  {
    title: "Timeless Exchange",
    type: "event",
    start: "2026-02-04",
    category: "Non-technical",
    description:
      "A networking event connecting INSAT students with alumni: a warm space to ask questions, share concerns about the future and get guidance on academic paths and career plans.",
    image: timelessExchange2026,
    link: vtools(539047),
  },
  // ---------------------------------------------------------------- 2025
  {
    title: "Breathe Out",
    type: "event",
    start: "2025-11-19",
    category: "Non-technical",
    description:
      "An event promoting emotional well-being and personal development, organized with the Clinical High Risk Program (CHiRP), an initiative dedicated to the early detection, prevention and research of severe mental illnesses.",
    image: breatheOut2025,
    link: vtools(516693),
  },
  {
    title: "DrugIT Summit",
    type: "event",
    start: "2025-10-22",
    category: "Technical",
    description:
      "A collaboration between IEEE EMBS INSAT SB, DrugIT and Genisus Lab at INSAT. The DrugIT team presented its deeptech products for pharmaceutical drug development, including live demonstrations of the Foenix platform and Mythik software.",
    image: drugitSummit2025,
    link: vtools(516538),
  },
  {
    title: "Media Workshop: Introduction to Figma & Visual Design",
    type: "activity",
    start: "2025-10-04",
    category: "Technical",
    description:
      "A hands-on session at the IEEE INSAT Co-Working Space led by Wahib Ben Marzouk (Product Designer at Trees Agency), covering how to navigate Figma and create your first designs.",
    image: figmaWorkshop2025,
    link: vtools(516541),
  },
  {
    title: "Summer School 2025 – Robotics in Health",
    type: "activity",
    start: "2025-09-28",
    category: "Technical",
    description:
      "Koussai Salem (CEO, DrugIT) and Maher Mahmoudi (Head of Embedded Solutions) presented Luna, a small robot designed to help elderly people, showing how robotics and healthcare can work together to improve daily life.",
    image: summerSchool2025Robotics,
    link: vtools(516564),
  },
  {
    title: "Summer School 2025 – From Plant Oil to Cosmetics",
    type: "activity",
    start: "2025-09-27",
    category: "Technical",
    description:
      "The first Summer School 2025 workshop, held at Amphi A4 INSAT, explored how plant oils are transformed into cosmetic products.",
    image: summerSchool2025Cosmetics,
    link: vtools(516555),
  },
  {
    title: "CTRL + CURE Bootcamp (EMBS INSAT × ISI)",
    type: "event",
    start: "2025-07-19",
    end: "2025-07-21",
    category: "Technical",
    description:
      "A three-day bootcamp co-organized with ISI, featuring workshops, a craft fair, networking activities and a choice of a Hackathon or a CTF competition.",
    image: ctrlCure2025,
    link: vtools(494653),
  },
  {
    title: "HistoBio",
    type: "event",
    start: "2025-05-07",
    category: "Technical",
    description:
      "An academic event at INSAT centred on the history of biology and its advancements, with a conference and two certified workshops on molecular biology, bioinformatics and artificial intelligence applied to biology.",
    image: null,
    link: vtools(484578),
  },
  {
    title: "Introduction to Bioinformatics & Molecular Docking",
    type: "activity",
    start: "2025-02-19",
    category: "Technical",
    description:
      "Animated by Rihab and Gahda Mahjoub, this workshop gave an overview of bioinformatics and its applications in medicine, followed by a hands-on molecular docking session using PyRx.",
    image: bioinformaticsDocking2025,
    link: vtools(470557),
  },
  // ---------------------------------------------------------------- 2024
  {
    title: "Human Library 2.0: Beyond the Time Capsule",
    type: "event",
    start: "2024-12-11",
    category: "Professional",
    description:
      "INSAT alumni from various fields shared their career journeys and personal stories (internships, jobs, further studies and the professional world) across two sessions, each closed with a Q&A.",
    image: humanLibrary2_2024,
    link: vtools(463189),
  },
  {
    title: "AI in Drug Discovery Workshop",
    type: "activity",
    start: "2024-11-20",
    category: "Technical",
    description:
      "Held at the IEEE INSAT Co-Working Space in collaboration with DrugIT, an emerging startup specialized in applying artificial intelligence to drug discovery.",
    image: aiDrugDiscovery2024,
    link: vtools(449404),
  },
  {
    title: "Unmasking Your Emotions",
    type: "event",
    start: "2024-10-19",
    category: "Technical",
    description:
      "A day dedicated to emotional well-being and personal growth, opening with a calming yoga session led by Coach Salma Challouf.",
    image: unmaskingEmotions2024,
    link: vtools(449611),
  },
  {
    title: "Summer School 2024 – Mental Health",
    type: "activity",
    start: "2024-09-22",
    category: "Technical",
    description:
      "Psychologists, psychiatrists and doctors from the “Association Tunisienne de la Promotion et Prévention de la Santé Mentale chez les Jeunes” discussed mental health with our participants.",
    image: summerSchool2024MentalHealth,
    link: vtools(449403),
  },
  {
    title: "Summer School 2024 – Pharmacology",
    type: "activity",
    start: "2024-09-21",
    category: "Technical",
    description:
      "A dive into the world of Big Pharma at Samsung Workspace INSAT, in three parts: clinical trials, market access and regulatory affairs, presented by industry professionals.",
    image: summerSchool2024Pharmacology,
    link: vtools(449394),
  },
  {
    title: "IEEE Sparkle",
    type: "event",
    start: "2024-05-01",
    category: "Humanitarian",
    description:
      "A series of special training sessions for children exploring the world of engineering, designed to awaken curiosity and ingenuity while fostering creativity and critical thinking.",
    image: null,
    link: vtools(422884),
  },
  {
    title: "WIB – Wellness Innovation Bootcamp (EMBS INSAT × Enactus INSAT)",
    type: "event",
    start: "2024-04-24",
    end: "2024-04-28",
    category: "Professional",
    description:
      "An intensive healthtech hackathon where participants from various backgrounds built technology solutions to healthcare challenges, from chronic disease management to mental health support.",
    image: null,
    link: vtools(422880),
  },
  // ---------------------------------------------------------------- 2023
  {
    title: "Cancer Awareness Conference",
    type: "event",
    start: "2023-11-22",
    category: "Professional",
    description:
      "The speaker presented breakthroughs in oncology (how cancer cells are detected and how their spread can be stopped) and shared her career path to encourage students towards R&D.",
    image: cancerAwareness2023,
    link: vtools(387632),
  },
  {
    title: "Team Building 2023",
    type: "event",
    start: "2023-11-18",
    category: "Humanitarian",
    description:
      "A bike ride through La Marsa, Carthage and Sidi Bou Said that brought members and the executive board closer together.",
    image: null,
    link: vtools(387626),
  },
  {
    title: "Training: Corporate Social Responsibility",
    type: "activity",
    start: "2023-10-14",
    category: "Professional",
    description:
      "How businesses can contribute to societal well-being and environmental sustainability, followed by a debate to look for solutions together.",
    image: csrTraining2023,
    link: vtools(387620),
  },
  {
    title: "IEEE Day 2023: Human Library",
    type: "event",
    start: "2023-10-11",
    category: "Humanitarian",
    description:
      "For IEEE Day, alumni speakers shared their paths and words of encouragement for professional life. An innovative concept that drew many participants and great feedback.",
    image: ieeeDay2023,
    link: vtools(387617),
  },
  {
    title: "Training: Climate Change & Energy Transition",
    type: "activity",
    start: "2023-10-07",
    category: "Professional",
    description:
      "The trainer explained energy transition and climate change, and we welcomed a young engineer from Jordan to learn more about sustainable energy sources.",
    image: null,
    link: vtools(387608),
  },
  {
    title: "Summer School VI",
    type: "activity",
    start: "2023-09-23",
    category: "Professional",
    description:
      "Opened with a workshop on the interplay of energy and water, in collaboration with IEEE PES/PELS, led by INSAT graduate Mariem Hassene (Project Assistant, ICP Environmental Consulting).",
    image: summerSchoolVI2023,
    link: vtools(387603),
  },
  {
    title: "Integration Day",
    type: "event",
    start: "2023-09-13",
    category: "Technical",
    description:
      "Our stand introduced IEEE, its chapters and EMBS to new students, especially in chemistry and biology, with flyers, stickers and a warm welcome.",
    image: null,
    link: vtools(387589),
  },
  {
    title: "Training: Python Libraries & Exploratory Data Analysis",
    type: "activity",
    start: "2023-03-04",
    category: "Technical",
    description:
      "How to investigate and summarize a dataset to identify patterns, relationships and trends: a crucial first step in any data analysis.",
    image: null,
    link: vtools(354732),
  },
  {
    title: "Training: Python Basics & Tools",
    type: "activity",
    start: "2023-02-08",
    category: "Technical",
    description:
      "An introduction to Python and its tools: a versatile, beginner-friendly language used from web development and data analysis to artificial intelligence.",
    image: null,
    link: vtools(354731),
  },
  // ---------------------------------------------------------------- 2022
  {
    title: "Training: Introduction to Canva",
    type: "activity",
    start: "2022-12-06",
    category: "Technical",
    description:
      "A training session for the media team on the basic tools of Canva, the online design and publishing platform.",
    image: canvaTraining2022,
    link: vtools(336716),
  },
  {
    title: "Training: Photo Editing Initiation",
    type: "activity",
    start: "2022-12-05",
    category: "Technical",
    description:
      "An introduction to photo editing with Adobe Lightroom, run by the chair and the media manager.",
    image: photoEditing2022,
    link: vtools(336367),
  },
  {
    title: "Debate: Abortion",
    type: "event",
    start: "2022-11-23",
    category: "Technical",
    description:
      "A moderated debate covering the medical, religious and ethical sides of abortion, followed by arguments for and against.",
    image: null,
    link: vtools(334756),
  },
  {
    title: "Team Building 2022",
    type: "event",
    start: "2022-10-19",
    category: "Non-technical",
    description:
      "Half a day in La Marsa to bring members and the executive board closer together.",
    image: teamBuilding2022,
    link: vtools(334738),
  },
  {
    title: "IEEE Day 2022",
    type: "event",
    start: "2022-10-12",
    category: "Professional",
    description:
      "IEEE Day celebrates the first time engineers worldwide gathered to share their technical ideas, in 1884. We held our stand on campus to present EMBS to students.",
    image: ieeeDay2022,
    link: vtools(327825),
  },
  {
    title: "Training: First Steps in Bioinformatics",
    type: "activity",
    start: "2022-10-05",
    category: "Technical",
    description:
      "An introduction to bioinformatics, a field born from the huge and fast-growing amount of data produced in the life sciences.",
    image: bioinformaticsTraining2022,
    link: vtools(327827),
  },
  {
    title: "Summer School 5.0 – Biomedical Engineering",
    type: "activity",
    start: "2022-09-18",
    category: "Professional",
    description:
      "How biomedical engineers combine physiology, biology, health informatics, mechanics and engineering to solve worldwide health issues.",
    image: null,
    link: vtools(327824),
  },
  {
    title: "Summer School 5.0 – Biocosmetics",
    type: "activity",
    start: "2022-09-17",
    category: "Professional",
    description:
      "A look at the booming biocosmetics sector, which generates about 1.77 billion dinars (1.6% of GDP) and around 10,000 direct jobs in Tunisia.",
    image: null,
    link: vtools(327821),
  },
  {
    title: "Training: ISO/IEC 17025",
    type: "activity",
    start: "2022-02-12",
    end: "2022-02-13",
    category: "Technical",
    description:
      "The standard that lets laboratories demonstrate their competence and produce valid results trusted nationally and internationally.",
    image: null,
    link: vtools(334264),
  },
  {
    title: "Training: ISO 9001 – Quality Management",
    type: "activity",
    start: "2022-01-26",
    category: "Technical",
    description:
      "The introductory training of the quality series, laying the foundations for the more specific workshops that followed.",
    image: null,
    link: vtools(334269),
  },
  // ---------------------------------------------------------------- 2021
  {
    title: "IEEE Day 2021",
    type: "event",
    start: "2021-09-12", // TODO: confirm date (vTools says 12/09/2021, IEEE Day is usually in October)
    category: "Non-technical",
    description:
      "Our IEEE Day participation raised awareness about internet addiction: the internet unites people across the globe, but it can also take over our daily lives.",
    image: null,
    link: vtools(334261),
  },
  {
    title: "Covid Talks",
    type: "event",
    start: "2021-02-17",
    category: "Technical",
    description:
      "A talk on COVID-19 vaccination, addressing the concerns and side effects that made many people hesitant to get vaccinated.",
    image: covidTalks2021,
    link: vtools(266939),
  },
  {
    title: "Team Building 2021",
    type: "event",
    start: "2021-02-15",
    category: "Non-technical",
    description:
      "A day in nature for the chapter members to get to know each other and build team chemistry.",
    image: teamBuilding2021,
    link: vtools(266932),
  },
  {
    title: "Sex Education Workshop",
    type: "activity",
    start: "2021-02-10",
    category: "Humanitarian",
    description:
      "A workshop breaking the taboo around sexual education, addressing misconceptions and stereotypes in society.",
    image: null,
    link: vtools(266934),
  },
];

// Newest first, whatever order the blocks above are written in.
timelineElements = timelineElements
  .map((e, i) => ({ id: i + 1, buttonText: "View on vTools", ...e }))
  .sort((a, b) => (a.start < b.start ? 1 : -1));

export default timelineElements;
