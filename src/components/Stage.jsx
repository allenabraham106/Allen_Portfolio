import { useEffect, useRef } from "react";
import { publicUrl } from "../lib/publicUrl";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Every video starts as it opens. Short clips loop silently, longer films keep their sound. */
function VideoStage({ media }) {
  const video = useRef(null);

  useEffect(() => {
    const el = video.current;
    if (still()) return;
    el.play().catch((error) => {
      // Browsers can refuse to start sound by themselves, for example when someone arrives by a direct link.
      if (error.name !== "NotAllowedError") return;
      el.muted = true;
      el.play().catch(() => {});
    });
  }, []);

  return (
    <figure className="stage">
      <video
        ref={video}
        src={publicUrl(media.src)}
        poster={publicUrl(media.poster)}
        aria-label={media.label}
        style={media.ratio && { aspectRatio: media.ratio }}
        controls
        playsInline
        muted={media.loop}
        loop={media.loop}
        preload="auto"
      />
      <figcaption>{media.caption}</figcaption>
    </figure>
  );
}

/** The comparison video, then the rooms it was tested in. */
function RoomsStage({ media }) {
  return (
    <>
      <VideoStage media={media} />
      <figure className="stage stage-next">
        <ul className="rooms">
          {media.rooms.map((room) => (
            <li key={room.name}>
              <img src={publicUrl(room.src)} alt="" width="345" height="258" loading="lazy" />
              {room.name}
            </li>
          ))}
        </ul>
        <figcaption>The four unseen places. Each encoder got 600 tries across them.</figcaption>
      </figure>
    </>
  );
}

/** The median error at its real size, with a Canadian quarter (23.88 mm) for scale. */
function ReachStage({ media }) {
  return (
    <>
      <VideoStage media={media} />
      <figure className="stage stage-next">
        <div className="reach" role="img" aria-label="A circle of 0.4 centimetre radius inside the outline of a Canadian quarter">
          <span className="reach-quarter" />
          <span className="reach-error" />
          <p>
            <strong>0.4 cm</strong> median hand error
          </p>
        </div>
        <figcaption>The outline is a Canadian quarter. The dot is how far off the hand is.</figcaption>
      </figure>
    </>
  );
}

export default function Stage({ media }) {
  if (media.type === "video") return <VideoStage media={media} />;
  if (media.type === "rooms") return <RoomsStage media={media} />;
  if (media.type === "reach") return <ReachStage media={media} />;
  return (
    <figure className="stage">
      <img src={publicUrl(media.src)} alt={media.label} />
      <figcaption>{media.caption}</figcaption>
    </figure>
  );
}
