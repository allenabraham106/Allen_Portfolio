import { useEffect, useRef, useState } from "react";
import { photos } from "../config";
import { publicUrl } from "../lib/publicUrl";

/** A strip you can swipe or step through. Photos keep their own shape. */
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

  function step(direction) {
    const el = strip.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.7, behavior: still ? "auto" : "smooth" });
  }

  return (
    <section className="photos" aria-label="Photos">
      <ul className="strip" ref={strip} tabIndex={0} aria-label="Photo strip, scrolls sideways">
        {photos.map((p) => (
          <li key={p.src} style={{ "--ratio": p.width / p.height }}>
            <figure>
              <img src={publicUrl(p.src)} alt={p.alt} width={p.width} height={p.height} loading="lazy" />
              <figcaption>{p.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="strip-controls">
        <button type="button" onClick={() => step(-1)} disabled={ends.start}>
          Back
        </button>
        <button type="button" onClick={() => step(1)} disabled={ends.end}>
          More photos
        </button>
      </div>
    </section>
  );
}
