import React from "react";
import Hero from "./Hero";
import Stats from "./Stats";
import Sponsors from "./Sponsors";
import { motion } from "framer-motion";
import { pageTransition } from "../bannerElements";
import "./homeStyle.css";

const Home = () => {
  return (
    <motion.div initial="out" animate="in" exit="out" variants={pageTransition}>
      <Hero />
      <Stats />
      <Sponsors />
    </motion.div>
  );
};

export default Home;
