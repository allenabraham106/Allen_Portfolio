import { useEffect, useRef, useState } from "react";
import { photos } from "../config";
import { publicUrl } from "../lib/publicUrl";

/** A strip you can swipe, click or step through. Photos keep their own shape. */
export default function Photos() {
  const strip = useRef(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = strip.current;
    const update = () =>
      setEnds({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  /** Slide to the next or previous photo. `loop` goes back to the first one after the last. */
  function step(direction, loop = false) {
    const el = strip.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lefts = [...el.children].map((li) => li.offsetLeft - el.children[0].offsetLeft);
    let left = direction > 0 ? lefts.find((x) => x > el.scrollLeft + 8) : lefts.findLast((x) => x < el.scrollLeft - 8);
    if (loop && ends.end) left = 0;
    el.scrollTo({ left: left ?? el.scrollWidth, behavior: still ? "auto" : "smooth" });
  }

  return (
    <section className="photos" aria-label="Photos">
      <ul className="strip" ref={strip} tabIndex={0} aria-label="Photo strip, scrolls sideways">
        {photos.map((p) => (
          <li key={p.src} style={{ "--ratio": p.width / p.height }}>
            <figure>
              {/* A shortcut for the pointer. The buttons below do the same for the keyboard. */}
              <img
                src={publicUrl(p.src)}
                alt={p.alt}
                width={p.width}
                height={p.height}
                loading="lazy"
                onClick={() => step(1, true)}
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
      <div className="strip-controls">
        <button type="button" onClick={() => step(-1)} disabled={ends.start}>
          Back
        </button>
        <button type="button" onClick={() => step(1)} disabled={ends.end}>
          Next
        </button>
      </div>
    </section>
  );
}
