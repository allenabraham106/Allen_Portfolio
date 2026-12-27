import { useEffect, useRef } from "react";
import { publicUrl } from "../lib/publicUrl";
import { OpenLink } from "./Window";

/** The projects done in a role, attached to the bottom of its card. */
function RoleWork({ work }) {
  return (
    <ul className="role-work">
      {work.map((p) => (
        <li key={p.slug}>
          <img src={publicUrl(p.media.poster ?? p.media.src)} alt="" style={{ objectPosition: p.position }} />
          <OpenLink item={p} />
        </li>
      ))}
    </ul>
  );
}

/** Experience: photo squares, the first one wide. */
export function RoleCards({ jobs }) {
  return (
    <ul className="roles">
      {jobs.map((job) => (
        <li key={job.slug}>
          <div className="role">
            <img src={publicUrl(job.image)} alt={job.alt} style={{ objectPosition: job.position }} />
            <div className="role-text">
              <h3>
                <OpenLink item={job} />
              </h3>
              <p>{job.org}</p>
              <p className="quiet">{job.dates}</p>
              <p>{job.teaser}</p>
            </div>
          </div>
          {job.work && <RoleWork work={job.work} />}
        </li>
      ))}
    </ul>
  );
}

/** A silent clip that loops while it is on screen. It stays a still picture if motion is turned off. */
function CardVideo({ clip }) {
  const video = useRef(null);

  useEffect(() => {
    const el = video.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={video}
      src={publicUrl(clip.video)}
      poster={publicUrl(clip.poster)}
      preload="none"
      muted
      loop
      playsInline
      disablePictureInPicture
      tabIndex={-1}
      aria-hidden="true"
    />
  );
}

/** Projects: a picture or a clip, a title and one line. */
export function ProjectCards({ items }) {
  return (
    <ul className="projects">
      {items.map((p) => (
        <li key={p.slug}>
          {p.card ? <CardVideo clip={p.card} /> : <img src={publicUrl(p.image)} alt="" />}
          <h3>
            <OpenLink item={p} />
          </h3>
          <p>{p.teaser}</p>
        </li>
      ))}
    </ul>
  );
}
