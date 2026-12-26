import { useLayoutEffect, useRef } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { publicUrl } from "../lib/publicUrl";
import Stage from "./Stage";

/** A card's title. Clicking it opens that item's window, which has its own address. */
export function OpenLink({ item, children }) {
  return (
    <Link className="open-link" to={`?open=${item.slug}`} state={{ fromCard: true }} aria-haspopup="dialog">
      {children ?? item.title}
    </Link>
  );
}

function Picture({ item }) {
  if (item.media) return <Stage media={item.media} />;
  if (!item.video) return <img src={publicUrl(item.image)} alt={item.alt} />;
  return (
    <video
      src={publicUrl(item.video)}
      poster={publicUrl(item.image)}
      aria-label={item.alt}
      controls
      muted
      loop
      playsInline
      autoPlay={!window.matchMedia("(prefers-reduced-motion: reduce)").matches}
    />
  );
}

/** Moves between a role and its projects without leaving the window, or adding to the back button. */
function TabLink({ item, current, children }) {
  const { state } = useLocation();
  return (
    <Link to={`?open=${item.slug}`} state={state} replace aria-current={current ? "true" : undefined}>
      {children}
    </Link>
  );
}

/** `item` is the card that was opened. `shown` is what is on screen: the card itself, or one of its projects. */
function Details({ item, shown, onClose }) {
  const dialog = useRef(null);
  const tabs = useRef(null);
  const next = item.work?.[item.work.indexOf(shown) + 1];

  // Layout effect, so it closes before it leaves the page and focus returns to the card.
  useLayoutEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);

  // A new tab starts at the top, with its name in view.
  useLayoutEffect(() => {
    dialog.current.scrollTop = 0;
    const tab = tabs.current?.querySelector("[aria-current]");
    if (tab) tabs.current.scrollLeft = tab.offsetLeft - 24;
  }, [shown]);

  return (
    <dialog
      ref={dialog}
      className={item.work ? "window window-wide" : "window"}
      aria-labelledby="window-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="window-body">
        <header>
          <div>
            <h2 id="window-title">{item.title}</h2>
            {item.org && <p>{item.org}</p>}
            {item.dates && <p className="quiet">{item.dates}</p>}
          </div>
          <button type="button" className="text-button" onClick={onClose}>
            Close
          </button>
        </header>
        {item.work && (
          <nav className="tabs" ref={tabs} aria-label={`${item.title} projects`}>
            <TabLink item={item} current={shown === item}>
              The role
            </TabLink>
            {item.work.map((p) => (
              <TabLink key={p.slug} item={p} current={shown === p}>
                {p.title}
              </TabLink>
            ))}
          </nav>
        )}
        <div className="window-main" key={shown.slug}>
          <div>
            <Picture item={shown} />
          </div>
          <div className="window-text">
            {shown.summary && <h3>{shown.summary}</h3>}
            {shown.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {shown.limit && <p className="limit">{shown.limit}</p>}
            {shown.tools && <p className="quiet">Built with {shown.tools}.</p>}
            {shown.link && (
              <p>
                <a href={shown.link} target="_blank" rel="noopener noreferrer">
                  {shown.linkLabel}
                </a>
              </p>
            )}
            {next && (
              <p className="next">
                <TabLink item={next}>Next: {next.title}</TabLink>
              </p>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** Shows the window for whichever item is named in the address, if any. */
export default function Window({ items }) {
  const [params] = useSearchParams();
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const slug = params.get("open");
  const item = items.find((i) => i.slug === slug || i.work?.some((p) => p.slug === slug));

  if (!item) return null;
  const shown = item.work?.find((p) => p.slug === slug) ?? item;
  // Closing is the same as going back, unless the visitor arrived straight at this window.
  const close = () => (state?.fromCard ? navigate(-1) : navigate(pathname, { replace: true }));
  return <Details key={item.slug} item={item} shown={shown} onClose={close} />;
}
