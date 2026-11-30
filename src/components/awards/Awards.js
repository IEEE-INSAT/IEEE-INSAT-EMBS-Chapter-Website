import React from "react";
import { motion } from "framer-motion";
import { FaTrophy } from "react-icons/fa";
import { Wrapper, BgImage, Content, pageTransition } from "../bannerElements";
import Marquee from "../marquee/Marquee";
import awards from "./awardsData";
import banner from "./img/banner.webp";
import "./awards.css";

const AwardCard = ({ award }) => (
  <article className="award-card">
    <div className="award-media">
      {award.image ? (
        <img src={award.image} alt={award.title} loading="lazy" />
      ) : (
        <div className="award-placeholder">
          <FaTrophy />
        </div>
      )}
      <span className="award-year">{award.date.slice(0, 4)}</span>
    </div>
    <div className="award-body">
      <h3 className="award-title">{award.title}</h3>
      {award.organization && <p className="award-org">{award.organization}</p>}
      {award.description && <p className="award-desc">{award.description}</p>}
      {award.link && (
        <a className="event-link" href={award.link} target="_blank" rel="noopener noreferrer">
          Learn more →
        </a>
      )}
    </div>
  </article>
);

const Awards = () => {
  return (
    <motion.div initial="out" animate="in" exit="out" variants={pageTransition}>
      <Wrapper>
        <BgImage src={banner}></BgImage>
        <Content>
          <h1 className="banner-text">Awards</h1>
        </Content>
      </Wrapper>

      <section className="awards-section">
        <span className="section-kicker">Recognition</span>
        <h1 className="title">Our Awards</h1>
        {awards.length === 0 ? (
          <p className="empty-note">Coming soon.</p>
        ) : (
          <Marquee
            items={awards}
            getKey={(a) => `${a.date}-${a.title}`}
            renderItem={(a) => <AwardCard award={a} />}
          />
        )}
      </section>
    </motion.div>
  );
};

export default Awards;
