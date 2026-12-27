import { useEffect, useRef, useState } from "react";
import { photos } from "../config";
import { publicUrl } from "../lib/publicUrl";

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

/** One photo at a time. Use the arrows, click the photo or swipe. It loops round at both ends. */
export default function Photos() {
  const strip = useRef(null);
  // Where the strip is heading, so quick clicks count while it is still sliding.
  const target = useRef(0);
  const [index, setIndex] = useState(0);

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

  function step(direction) {
    const el = strip.current;
    const next = (target.current + direction + photos.length) % photos.length;
    const wraps = Math.abs(next - target.current) > 1;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.current = next;
    // Looping round jumps, rather than sliding back past every photo.
    el.scrollTo({ left: next * el.clientWidth, behavior: wraps || still ? "instant" : "smooth" });
  }

  return (
    <section className="photos" aria-label="Photos">
      <Arrow direction={-1} onClick={() => step(-1)} />
      <ul className="strip" ref={strip} tabIndex={0} aria-label="Photos, scrolls sideways">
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
      <p className="photo-count" aria-live="polite">
        {index + 1} of {photos.length}
      </p>
    </section>
  );
}
