import React, { useEffect, useRef, useState } from "react";
import timelineElements from "../activities2/timelineElements";
import awards from "../awards/awardsData";

// ---------------------------------------------------------------------
// Numbers shown under the hero. Activities and Awards are counted
// automatically from their lists; update MEMBERS / FOUNDED by hand.
// ---------------------------------------------------------------------
const MEMBERS = 150;
const FOUNDED = 2017;

const STATS = [
  { value: MEMBERS, suffix: "+", label: "Members" },
  { value: timelineElements.length, suffix: "", label: "Activities" },
  { value: awards.length, suffix: "", label: "Awards" },
  { value: FOUNDED, suffix: "", label: "Founded", from: 2000 },
];

const DURATION = 1800; // ms

const Stats = () => {
  const ref = useRef(null);
  const [progress, setProgress] = useState(0); // 0 -> 1

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      setProgress(1);
      return undefined;
    }

    let frame;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect(); // count up only the first time
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / DURATION);
          setProgress(1 - Math.pow(1 - t, 3)); // ease-out
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="stats" ref={ref}>
      <div className="stats-card">
        {STATS.map((s) => {
          const from = s.from || 0;
          const current = Math.round(from + (s.value - from) * progress);
          return (
            <div className="stat" key={s.label}>
              <span className="stat-value">
                {current}
                {s.suffix}
              </span>
              <span className="stat-label">{s.label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Stats;
