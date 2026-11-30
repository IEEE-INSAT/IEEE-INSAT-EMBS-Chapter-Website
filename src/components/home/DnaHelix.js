import React, { useEffect, useRef } from "react";

// Spinning DNA helix drawn on a <canvas> (used on the right of the home hero).
// ---- Settings you can change ----
const PINK = "#e48ce6";
const WHITE = "#f6f1fa";
const RUNGS = 14; // number of base pairs
const TWIST = 0.55; // how tightly the helix twists
const BASE_SPEED = 0.9; // spin speed (radians per second)
// ---------------------------------

const DnaHelix = () => {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = reduce ? BASE_SPEED * 0.25 : BASE_SPEED;

    let W = 0;
    let H = 0;
    let t = 0;
    let last = performance.now();
    let raf;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      W = wrap.clientWidth;
      H = wrap.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener("resize", resize);
    resize();

    const dot = (p, r) => {
      const s = 1 + (p.z / p.R) * 0.3; // nearer = bigger
      ctx.globalAlpha = 0.45 + (0.55 * (p.z / p.R + 1)) / 2; // nearer = brighter
      ctx.shadowColor = p.c;
      ctx.shadowBlur = r * 1.2;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    const frame = (now) => {
      t += Math.min((now - last) / 1000, 0.05) * speed;
      last = now;
      ctx.clearRect(0, 0, W, H);

      const R = Math.min(W * 0.28, H * 0.16);
      const top = H * 0.1;
      const gap = (H * 0.8) / (RUNGS - 1);
      const r = Math.max(5, R * 0.17);
      const cx = W / 2;
      const tilt = 0.22;

      const back = [];
      const front = [];
      const bars = [];
      for (let i = 0; i < RUNGS; i++) {
        const ang = t + i * TWIST;
        const y = top + i * gap;
        const swap = i % 2 === 0;
        const x1 = Math.cos(ang) * R;
        const z1 = Math.sin(ang) * R;
        const a = { R, z: z1, c: swap ? PINK : WHITE, sx: cx + x1, sy: y + z1 * tilt };
        const b = { R, z: -z1, c: swap ? WHITE : PINK, sx: cx - x1, sy: y - z1 * tilt };
        bars.push([a, b]);
        (a.z < 0 ? back : front).push(a);
        (b.z < 0 ? back : front).push(b);
      }
      back.sort((p, q) => p.z - q.z);
      front.sort((p, q) => p.z - q.z);

      back.forEach((p) => dot(p, r));

      ctx.strokeStyle = WHITE;
      ctx.lineCap = "round";
      ctx.lineWidth = r * 0.55;
      ctx.globalAlpha = 0.85;
      bars.forEach(([p, q]) => {
        ctx.beginPath();
        ctx.moveTo(p.sx, p.sy);
        ctx.lineTo(q.sx, q.sy);
        ctx.stroke();
      });

      front.forEach((p) => dot(p, r));
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // stop drawing when leaving the page
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="dna-wrap" ref={wrapRef} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
};

export default DnaHelix;
