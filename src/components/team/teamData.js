// =====================================================================
// Board 2026-2027, shown on the Team page.
// Photos live in src/components/home/img/team/ (600x750 px works best).
// Leave fb / insta / linkedin as "" if the person has none.
// =====================================================================
import mohamed from "../home/img/team/mohamed.jpg";
import yomna from "../home/img/team/yomna.jpg";
import zaineb from "../home/img/team/zaineb.jpg";
import yessmin from "../home/img/team/yessmin.jpg";
import fairouz from "../home/img/team/fairouz.jpg";
import placeholder from "../home/img/team/placeholder.jpg";

const team = [
  {
    image: mohamed,
    name: "Mohamed Graja",
    post: "Chair",
    fb: "",
    insta: "",
    linkedin: "https://www.linkedin.com/in/mohamed-graja-169aa1271",
  },
  {
    image: placeholder, // TODO: replace with Nour's photo
    name: "Nour El Houda Chebli",
    post: "Vice Chair – Technical Activities",
    fb: "",
    insta: "",
    linkedin: "",
  },
  {
    image: yomna,
    name: "Yomna Chaouech",
    post: "Vice Chair – Membership Activities",
    fb: "",
    insta: "",
    linkedin: "",
  },
  {
    image: zaineb,
    name: "Zaineb Malek Saidi",
    post: "General Secretary",
    fb: "",
    insta: "",
    linkedin: "https://www.linkedin.com/in/zeineb-saidi-2147093b8",
  },
  {
    image: yessmin,
    name: "Yessmin Chemlali",
    post: "Treasurer",
    fb: "",
    insta: "",
    linkedin: "https://www.linkedin.com/in/yessmin-chemlali-5528733a7/",
  },
  {
    image: fairouz,
    name: "Fairouz Ben Youssef",
    post: "Media Manager",
    fb: "",
    insta: "",
    linkedin: "https://www.linkedin.com/in/fairouz-ben-youssef-5a1ab5366/",
  },
];

export default team;
