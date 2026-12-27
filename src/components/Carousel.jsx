import { useCallback, useEffect, useRef, useState } from "react";
import { publicUrl } from "../lib/publicUrl";

const HOLD_MS = 5000;
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Arrow({ direction, onClick }) {
  const back = direction < 0;
  return (
    <button
      type="button"
      className={back ? "arrow arrow-back" : "arrow arrow-next"}
      aria-label={back ? "Previous photo" : "Next photo"}
      onClick={onClick}
    >
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
        <path d={back ? "M20 12H4m7-7-7 7 7 7" : "M4 12h16m-7-7 7 7-7 7"} />
      </svg>
    </button>
  );
}

/**
 * One photo at a time, moving on every five seconds. Use the arrows, click the photo or swipe.
 * It loops round at both ends, and starts paused if motion is turned off.
 */
export default function Carousel({ photos, label = "Photos" }) {
  const strip = useRef(null);
  // Where the strip is heading, so quick clicks count while it is still sliding.
  const target = useRef(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !still());

  useEffect(() => {
    const el = strip.current;
    let settle;
    const update = () => {
      const now = Math.round(el.scrollLeft / el.clientWidth);
      setIndex(now);
      clearTimeout(settle);
      settle = setTimeout(() => (target.current = now), 150);
    };
    // Stay on the same photo when the page changes width.
    const observer = new ResizeObserver(() => {
      el.scrollTo({ left: target.current * el.clientWidth, behavior: "instant" });
    });
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      clearTimeout(settle);
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  const count = photos.length;
  const step = useCallback((direction) => {
    const el = strip.current;
    const next = (target.current + direction + count) % count;
    const wraps = Math.abs(next - target.current) > 1;
    target.current = next;
    // Looping round jumps, rather than sliding back past every photo.
    el.scrollTo({ left: next * el.clientWidth, behavior: wraps || still() ? "instant" : "smooth" });
  }, [count]);

  // Each photo gets its full five seconds, however it came up.
  useEffect(() => {
    if (!playing) return;
    const el = strip.current;
    let timer;
    let held = false;
    const tick = () => {
      // Waits while it is under a finger, behind an open window or in a background tab.
      const covered = document.querySelector("dialog[open]") !== el.closest("dialog");
      if (!held && !covered && !document.hidden) step(1);
    };
    // The count starts when the photo comes into view.
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) timer = setInterval(tick, HOLD_MS);
    }, { threshold: 0.5 });
    observer.observe(el);
    const hold = () => (held = true);
    const release = () => (held = false);
    el.addEventListener("touchstart", hold, { passive: true });
    el.addEventListener("touchend", release);
    el.addEventListener("touchcancel", release);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      el.removeEventListener("touchstart", hold);
      el.removeEventListener("touchend", release);
      el.removeEventListener("touchcancel", release);
    };
  }, [playing, index, step]);

  return (
    <section className="photos" aria-label={label}>
      <Arrow direction={-1} onClick={() => step(-1)} />
      <ul className="strip" ref={strip} tabIndex={0} aria-label={`${label}, scrolls sideways`}>
        {photos.map((p) => (
          <li key={p.src}>
            <figure>
              {/* A shortcut for the pointer. The arrows do the same for the keyboard. */}
              <img
                src={publicUrl(p.src)}
                alt={p.alt}
                width={p.width}
                height={p.height}
                loading="lazy"
                onClick={() => step(1)}
              />
              <figcaption>
                {p.link ? (
                  <a href={p.link} target="_blank" rel="noopener noreferrer">
                    {p.caption}
                  </a>
                ) : (
                  p.caption
                )}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <Arrow direction={1} onClick={() => step(1)} />
      <div className="photo-count">
        <p aria-live={playing ? "off" : "polite"}>
          {index + 1} of {count}
        </p>
        <button type="button" aria-label={playing ? "Pause photos" : "Play photos"} onClick={() => setPlaying(!playing)}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4l13 8-13 8z"} />
          </svg>
        </button>
      </div>
    </section>
  );
}
