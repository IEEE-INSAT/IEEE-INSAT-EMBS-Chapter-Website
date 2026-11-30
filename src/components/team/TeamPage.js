import React, { useState } from "react";
import { motion } from "framer-motion";
import { SiFacebook, SiInstagram, SiLinkedin } from "react-icons/si";
import { MdFlip } from "react-icons/md";
import { Wrapper, BgImage, Content, pageTransition } from "../bannerElements";
import Marquee from "../marquee/Marquee";
import team from "./teamData";
import banner from "./img/banner.webp";
import "./team.css";

// Front: photo, name, role. Click -> flips to the back with the links.
const FlipCard = ({ member }) => {
  const [flipped, setFlipped] = useState(false);
  const links = [
    { href: member.linkedin, label: "LinkedIn", Icon: SiLinkedin },
    { href: member.fb, label: "Facebook", Icon: SiFacebook },
    { href: member.insta, label: "Instagram", Icon: SiInstagram },
  ].filter((l) => l.href);

  const toggle = () => setFlipped((f) => !f);
  const onKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  };

  return (
    <div
      className={`flip-card ${flipped ? "flipped" : ""}`}
      onClick={toggle}
      onKeyDown={onKey}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${member.name}, ${member.post}. Show links`}
    >
      <div className="flip-inner">
        <div className="flip-face flip-front">
          <img src={member.image} alt={member.name} loading="lazy" />
          <div className="flip-caption">
            <p className="flip-name">{member.name}</p>
            <p className="flip-post">{member.post}</p>
          </div>
          <span className="flip-hint" aria-hidden="true">
            <MdFlip />
          </span>
        </div>

        <div className="flip-face flip-back">
          <p className="flip-name">{member.name}</p>
          <p className="flip-post">{member.post}</p>
          <div className="flip-links">
            {links.length === 0 && <p className="flip-empty">Links coming soon</p>}
            {links.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()} // open the link without flipping back
                tabIndex={flipped ? 0 : -1}
              >
                <Icon /> {label}
              </a>
            ))}
          </div>
          <span className="flip-back-hint">Click to flip back</span>
        </div>
      </div>
    </div>
  );
};

const TeamPage = () => {
  return (
    <motion.div initial="out" animate="in" exit="out" variants={pageTransition}>
      <Wrapper>
        <BgImage src={banner}></BgImage>
        <Content>
          <h1 className="banner-text">Team</h1>
        </Content>
      </Wrapper>

      <section className="team-page">
        <span className="section-kicker">Board 2026 – 2027</span>
        <h1 className="title">Meet the Team</h1>
        <p className="team-tip">Click a card to see their links.</p>
        <Marquee
          items={team}
          getKey={(m) => m.name}
          secondsPerItem={5}
          renderItem={(m) => <FlipCard member={m} />}
        />
      </section>
    </motion.div>
  );
};

export default TeamPage;
