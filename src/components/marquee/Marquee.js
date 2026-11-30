import React from "react";
import "./marquee.css";

/*
  Endless horizontal strip that scrolls from LEFT to RIGHT and pauses
  while the cursor is on it.

  items        : array of data
  renderItem   : (item) => JSX for one card
  getKey       : (item) => unique key for an item
  minItems     : below this count the cards are simply centred (no scroll)
  secondsPerItem: speed (bigger = slower)
*/
const Marquee = ({
  items,
  renderItem,
  getKey = (item, i) => i,
  minItems = 4,
  secondsPerItem = 6,
}) => {
  if (!items || items.length === 0) return null;

  if (items.length < minItems) {
    return (
      <div className="marquee-static">
        {items.map((item, i) => (
          <div className="marquee-item" key={getKey(item, i)}>
            {renderItem(item)}
          </div>
        ))}
      </div>
    );
  }

  // Repeat the list so one "half" is always wider than the screen,
  // then render it twice: the animation slides by exactly one half.
  const repeats = Math.max(1, Math.ceil(8 / items.length));
  const half = Array.from({ length: repeats }).flatMap(() => items);
  const duration = half.length * secondsPerItem;

  return (
    <div className="marquee">
      <div className="marquee-track" style={{ animationDuration: `${duration}s` }}>
        {[...half, ...half].map((item, i) => (
          <div
            className="marquee-item"
            key={`${getKey(item, i % items.length)}-${i}`}
            aria-hidden={i >= items.length ? "true" : undefined}
          >
            {renderItem(item)}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Marquee;
