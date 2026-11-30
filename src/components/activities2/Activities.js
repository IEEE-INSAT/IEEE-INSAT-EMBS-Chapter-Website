import React, { useState } from "react";
import { motion } from "framer-motion";
import "./styleAct.css";
import "./Activities.css";
import act from "./img/act.jpeg";
import eventsBanner from "./img/events/summer-school-2025-robotics.jpg";
import timelineElements from "./timelineElements";
import { Wrapper, BgImage, Content, pageTransition } from "../bannerElements";
import Marquee from "../marquee/Marquee";
import logoWhite from "../../assets/logos/embs_horizontal_white.png";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2025-07-19" + "2025-07-21"  ->  "19 – 21 Jul 2025"
export const formatDate = (start, end) => {
  const [y1, m1, d1] = start.split("-").map(Number);
  if (!end || end === start) return `${d1} ${MONTHS[m1 - 1]} ${y1}`;
  const [y2, m2, d2] = end.split("-").map(Number);
  if (y1 === y2 && m1 === m2) return `${d1} – ${d2} ${MONTHS[m1 - 1]} ${y1}`;
  if (y1 === y2) return `${d1} ${MONTHS[m1 - 1]} – ${d2} ${MONTHS[m2 - 1]} ${y1}`;
  return `${d1} ${MONTHS[m1 - 1]} ${y1} – ${d2} ${MONTHS[m2 - 1]} ${y2}`;
};

// Academic year: September -> August.  "2025-10-22" -> "2025–26"
const academicYear = (start) => {
  const [y, m] = start.split("-").map(Number);
  const first = m >= 9 ? y : y - 1;
  return `${first}–${String(first + 1).slice(2)}`;
};

const EventCard = ({ item }) => (
  <article className="event-card">
    <div className="event-media">
      {item.image ? (
        <img src={item.image} alt={item.title} loading="lazy" />
      ) : (
        <div className="event-placeholder">
          <img src={logoWhite} alt="" />
        </div>
      )}
      <span className="event-chip">{item.category}</span>
    </div>
    <div className="event-body">
      <p className="event-date">{formatDate(item.start, item.end)}</p>
      <h3 className="event-title">{item.title}</h3>
      <p className="event-desc">{item.description}</p>
      {item.link && (
        <a className="event-link" href={item.link} target="_blank" rel="noopener noreferrer">
          View on vTools →
        </a>
      )}
    </div>
  </article>
);

const Strip = ({ items, emptyText, filterKey }) =>
  items.length === 0 ? (
    <p className="empty-note">{emptyText}</p>
  ) : (
    <Marquee
      key={filterKey} // restart the animation when the year changes
      items={items}
      getKey={(e) => e.id}
      renderItem={(e) => <EventCard item={e} />}
    />
  );

const PAGES = {
  event: {
    title: "Events",
    kicker: "What we organize",
    heading: "Our Events",
    empty: "No events this academic year.",
    banner: eventsBanner,
  },
  activity: {
    title: "Activities",
    kicker: "Learn by doing",
    heading: "Activities & Workshops",
    empty: "No workshops this academic year.",
    banner: act,
  },
};

// One page per type: "event" -> /events, "activity" -> /activities
const WorkPage = ({ type }) => {
  const page = PAGES[type];
  const [year, setYear] = useState("all");

  const items = timelineElements.filter((e) => (type === "event" ? e.type === "event" : e.type !== "event"));
  const years = Array.from(new Set(items.map((e) => academicYear(e.start)))).sort().reverse();
  const visible = year === "all" ? items : items.filter((e) => academicYear(e.start) === year);

  return (
    <motion.div initial="out" animate="in" exit="out" variants={pageTransition}>
      <Wrapper>
        <BgImage src={page.banner}></BgImage>
        <Content>
          <h1 className="banner-text">{page.title}</h1>
        </Content>
      </Wrapper>

      <div className="pills" role="tablist" aria-label="Filter by academic year">
        {["all", ...years].map((y) => (
          <button
            key={y}
            type="button"
            role="tab"
            aria-selected={year === y}
            className={`pill ${year === y ? "active" : ""}`}
            onClick={() => setYear(y)}
          >
            {y === "all" ? "All" : y}
            {year === y && <span className="pill-count">{visible.length}</span>}
          </button>
        ))}
      </div>

      <section className="work-section">
        <span className="section-kicker">{page.kicker}</span>
        <h1 className="title">{page.heading}</h1>
        <Strip items={visible} filterKey={`${type}-${year}`} emptyText={page.empty} />
      </section>
    </motion.div>
  );
};

export const EventsPage = () => <WorkPage type="event" />;
export const ActivitiesPage = () => <WorkPage type="activity" />;
