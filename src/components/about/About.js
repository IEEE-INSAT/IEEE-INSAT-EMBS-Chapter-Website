import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiChevronDown } from "react-icons/fi";
import pic from "./img/act.webp";
import ieeeLogo from "./img/ieee_black.png";
import ieeeTunisiaLogo from "./img/ieee_tunisia_black.png";
import ieeeInsatLogo from "./img/ieee_insat_black.png";
import embsLogo from "../../assets/logos/embs_full_white.png";
import groupPhoto from "../activities2/img/events/summer-school-vi-2023.jpg";
import outingPhoto from "../activities2/img/events/team-building-2022.jpg";
import talkPhoto from "../activities2/img/events/ieee-day-2023-human-library.jpg";
import "./aboutStyle.css"; // also holds the Sponsors styles used on Home
import "./aboutPage.css";
import { Wrapper, BgImage, Content, pageTransition } from "../bannerElements";

// Questions shown in the accordion (one open at a time)
const FAQ = [
  {
    q: "Who are IEEE?",
    a: (
      <>
        IEEE is the world’s largest technical professional organization
        dedicated to advancing technology for the benefit of humanity. Through
        more than 423,000 members in over 160 countries, its highly cited
        publications, conferences, technology standards and educational
        activities, IEEE is the trusted “voice” for engineering, computing and
        technology information around the globe.
      </>
    ),
  },
  {
    q: "What is EMBS?",
    a: (
      <>
        The IEEE Engineering in Medicine and Biology Society (EMBS) is the
        world’s largest international society of biomedical engineers, with
        members in some 97 countries. EMBS gives its members access to the
        people, practices, information, ideas and opinions shaping one of the
        fastest growing fields in science.
      </>
    ),
  },
  {
    q: "What about the EMBS Tunisia Section?",
    a: (
      <>
        The IEEE Tunisia EMB Chapter was established in January 2009 to
        encourage researchers to cooperate, increase contributions to the field,
        help solve complex real-life problems, support students in competitions
        and bring the latest advanced research to Tunisia, through seminars,
        lectures, schools, conferences and other events.
      </>
    ),
  },
  {
    q: "How did EMBS INSAT start?",
    a: (
      <>
        EMBS is the latest chapter within our Student Branch. It was created in
        2017 by students from different specialties (mainly Biological and
        Chemical Engineering, but also Instrumentation and Industrial Computer
        Science) aiming to link our studies to the latest technologies and
        opinions worldwide.
      </>
    ),
  },
  {
    q: "Why should I join?",
    a: (
      <>
        Want to design the circuits that make a pacemaker run, create the
        software that reads an MRI, or develop wireless technologies that let
        patients and doctors communicate over long distances? At EMBS INSAT we
        offer training sessions with highly qualified speakers, workshops and
        events where engineering meets medicine and biology.
      </>
    ),
  },
];

const NETWORK = [
  { src: ieeeLogo, alt: "IEEE" },
  { src: ieeeTunisiaLogo, alt: "IEEE Tunisia Section" },
  { src: ieeeInsatLogo, alt: "IEEE INSAT Student Branch" },
  { src: embsLogo, alt: "IEEE EMBS" },
];

const Accordion = () => {
  const [open, setOpen] = useState(0);
  return (
    <div className="accordion-list">
      {FAQ.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q} className={`acc-item ${isOpen ? "open" : ""}`}>
            <button
              type="button"
              className="acc-head"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? -1 : i)}
            >
              <span>{item.q}</span>
              <FiChevronDown className="acc-icon" />
            </button>
            <div className="acc-body">
              <p>{item.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const About = () => {
  return (
    <motion.div initial="out" animate="in" exit="out" variants={pageTransition}>
      <Wrapper>
        <BgImage src={pic}></BgImage>
        <Content>
          <h1 className="banner-text">About us</h1>
        </Content>
      </Wrapper>

      {/* 1. Who we are */}
      <section className="about-intro">
        <div className="about-collage">
          <img className="collage-main" src={groupPhoto} alt="EMBS INSAT members at Summer School" loading="lazy" />
          <img className="collage-small" src={outingPhoto} alt="EMBS INSAT team building" loading="lazy" />
          <div className="collage-badge">
            <strong>2017</strong>
            <span>Founded at INSAT</span>
          </div>
        </div>

        <div className="about-text">
          <span className="section-kicker left">Who we are</span>
          <h2>IEEE EMBS INSAT Student Branch Chapter</h2>
          <p>
            We are the Engineering in Medicine and Biology Society chapter of
            the IEEE INSAT Student Branch: students linking what we learn in
            class to the technologies shaping healthcare and the life sciences.
          </p>
          <ul className="about-points">
            <li>Engineering meets medicine &amp; biology</li>
            <li>Workshops, trainings, conferences &amp; events</li>
            <li>A community that learns and shares</li>
          </ul>
        </div>
      </section>

      {/* 2. Questions (accordion) */}
      <section className="about-faq">
        <div className="about-faq-media">
          <img src={talkPhoto} alt="IEEE Day 2023 Human Library" loading="lazy" />
        </div>
        <div className="about-faq-text">
          <span className="section-kicker left">Get to know us</span>
          <h2>Everything you might ask</h2>
          <Accordion />
        </div>
      </section>

      {/* 3. Network */}
      <section className="about-network">
        <span className="section-kicker">Part of a global network</span>
        <div className="network-logos">
          {NETWORK.map((l) => (
            <div key={l.alt} className="network-logo">
              <img src={l.src} alt={l.alt} loading="lazy" />
            </div>
          ))}
        </div>
      </section>

      {/* 4. Closing message */}
      <section className="about-cta">
        <h2>Welcome to our community!</h2>
        <p>
          Our goal is to guide future biomedical engineers: the link between
          science and life science, creating innovations in healthcare
          technology for the benefit of all humanity.
        </p>
      </section>
    </motion.div>
  );
};

export default About;
