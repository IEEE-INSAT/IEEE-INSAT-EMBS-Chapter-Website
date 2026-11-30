import React from "react";
import DnaHelix from "./DnaHelix";
import "./hero.css";

const Hero = () => (
  <section className="hero">
    <div className="hero-inner">
      <div className="hero-text">
        <h1 className="hero-title">
          Connect,
          <br />
          <span>Innovate,</span>
          <br />
          Engineer.
        </h1>
        <p className="hero-sub">
          Your global connection to the world of biomedical engineering:
          workshops, events and a community where engineering meets medicine
          and biology.
        </p>
      </div>
      <div className="hero-visual">
        <DnaHelix />
      </div>
    </div>
  </section>
);

export default Hero;
