// =====================================================================
// EMBS INSAT awards, shown on the Awards page (newest first, automatic)
// and counted on the Home page.
//
// HOW TO ADD AN AWARD: copy a block, fill it in, and import the photo at
// the top if you have one.
//   date        : "YYYY-MM-DD" (the year is shown on the card)
//   title       : name of the award
//   organization: who gave it
//   description : one or two sentences ("" if none)
//   image       : imported photo, or null (a trophy is shown instead)
//   link        : announcement / post link, or "" to hide the button
// =====================================================================

// import award2020 from "./img/award-2020.jpg";

const awards = [
  {
    date: "2020-04-09",
    title: "Outstanding Regional Student Chapter Award",
    organization: "IEEE EMBS · Middle East & Africa",
    description:
      "EMBS INSAT was recognized as the 2020 Outstanding Regional Student Chapter for the Middle East and Africa.",
    image: null, // TODO: add the photo
    link: "",
  },
];

export default [...awards].sort((a, b) => (a.date < b.date ? 1 : -1));
