import { useEffect, useRef } from "react";
import { robot } from "../data/robot";
import { drawGlyph, makeGlyphs } from "../lib/glyphs";

const COLS = robot[0].length;
const ROWS = robot.length;
// Empty cells around the robot, so pushed characters aren't clipped at the canvas edge
const PAD_X = 6;
const PAD_Y = 4;
const WIDE = COLS + PAD_X * 2;
const TALL = ROWS + PAD_Y * 2;
const CUT = { x: 0.78, y: -0.62 }; // direction of the blade

const STEP_MS = 1000 / 60;

const cells = [];
robot.forEach((row, y) => {
  for (let x = 0; x < COLS; x += 1) {
    if (row[x] !== " ") cells.push({ x: x + PAD_X, y: y + PAD_Y, tone: Number(row[x]) });
  }
});

/** Pioneer, drawn in characters. They part around the pointer, and a click cuts the robot in two. */
export default function AsciiRobot() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bits = cells.map((c) => ({ ...c, ox: 0, oy: 0, vx: 0, vy: 0, delay: 0, hot: 0 }));
    let cell = 0;
    let line = 0;
    let glyphs;
    let buffer;
    let frame = 0;
    let clock = 0;
    let pointer = null;

    function draw() {
      const { width, height } = canvas;
      const out = buffer.pixels;
      const dpr = width / canvas.clientWidth;
      out.fill(0);
      for (const b of bits) {
        const left = Math.round((b.x * cell + b.ox) * dpr);
        const top = Math.round((b.y * line + b.oy) * dpr);
        drawGlyph(glyphs, out, width, height, b.tone, b.hot > 0.25, left, top);
      }
      ctx.putImageData(buffer.image, 0, 0);
    }

    /** One 60th of a second of spring motion. Returns whether anything is still moving. */
    function step() {
      let busy = false;
      for (const b of bits) {
        if (b.delay > 0) {
          b.delay -= 1;
          busy = true;
          continue;
        }
        // Where this character wants to be: home, or pushed clear of the pointer.
        let tx = 0;
        let ty = 0;
        if (pointer) {
          const dx = (b.x + 0.5) * cell - pointer.x;
          const dy = (b.y + 0.5) * line - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          const reach = cell * 15;
          if (distance < reach) {
            const push = (1 - distance / reach) ** 2 * cell * 11;
            // Mostly outward, with a little swirl
            tx = ((dx - dy * 0.45) / distance) * push;
            ty = ((dy + dx * 0.45) / distance) * push;
            b.hot = Math.max(b.hot, distance < reach * 0.5 ? 1 : 0);
          }
        }
        b.vx = (b.vx + (tx - b.ox) * 0.05) * 0.8;
        b.vy = (b.vy + (ty - b.oy) * 0.05) * 0.8;
        b.ox += b.vx;
        b.oy += b.vy;
        b.hot *= 0.95;
        const settling = Math.abs(tx - b.ox) + Math.abs(ty - b.oy) + Math.abs(b.vx) + Math.abs(b.vy) > 0.08;
        if (settling || (b.hot > 0.2 && b.hot < 0.95)) busy = true;
        else if (tx === 0 && ty === 0) {
          b.ox = 0;
          b.oy = 0;
          b.hot = 0;
        }
      }
      return busy;
    }

    // Steps by elapsed time, so a cut takes as long on a slow phone as on a 120 Hz screen.
    function tick(now) {
      let busy = true;
      let steps = Math.min(60, Math.floor((now - clock) / STEP_MS));
      if (steps > 0) clock = steps === 60 ? now : clock + steps * STEP_MS;
      for (; steps > 0 && busy; steps -= 1) busy = step();
      draw();
      frame = busy ? requestAnimationFrame(tick) : 0;
    }

    function wake() {
      if (frame) return;
      clock = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function cut(px, py, force) {
      for (const b of bits) {
        const dx = b.x * cell - px;
        const dy = b.y * line - py;
        const side = dx * -CUT.y + dy * CUT.x; // signed distance from the blade
        const sign = side < 0 ? 1 : -1;
        const near = Math.exp(-Math.abs(side) / (cell * 9));
        b.ox = sign * CUT.x * force * (1 + Math.random() * near);
        b.oy = sign * CUT.y * force * (1 + Math.random() * near);
        b.vx = 0;
        b.vy = 0;
        b.delay = 10 + Math.random() * 12 * near;
        b.hot = Math.abs(side) < cell * 3 ? 1 : 0;
      }
      wake();
    }

    function resize() {
      const width = canvas.clientWidth;
      if (!width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cell = width / WIDE;
      line = cell / 0.6;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(line * TALL * dpr);
      const image = ctx.createImageData(canvas.width, canvas.height);
      buffer = { image, pixels: new Uint32Array(image.data.buffer) };
      glyphs = makeGlyphs(cell, line, dpr);
      draw();
    }

    function onClick(e) {
      if (still) return;
      const box = canvas.getBoundingClientRect();
      cut(e.clientX - box.left, e.clientY - box.top, cell * 6);
    }

    function onMove(e) {
      if (still) return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
      wake();
    }

    function onLeave() {
      pointer = null;
      wake();
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (!still) cut(canvas.clientWidth * 0.5, line * TALL * 0.27, cell * 7);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="robot-canvas"
      style={{
        aspectRatio: `${WIDE * 0.6} / ${TALL}`,
        width: `${(100 * WIDE) / COLS}%`,
        margin: `${(-100 * PAD_Y) / 0.6 / COLS}% ${(-100 * PAD_X) / COLS}%`,
      }}
      role="img"
      aria-label="The Pioneer humanoid robot, drawn from a photo in text characters"
    />
  );
}
