import { Link } from "react-router-dom";
import { site } from "../config";
import { publicUrl } from "../lib/publicUrl";

/** A menu word that vanishes and snaps back on hover, leaving a slash and a sliced afterimage. The styles are in index.css. */
function FlashStep({ children }) {
  return (
    <span className="flash" data-text={children}>
      <span className="flash-word">{children}</span>
      <span className="flash-slash" aria-hidden="true" />
    </span>
  );
}

export default function Layout({ children }) {
  return (
    <div className="shell">
      <header className="top">
        <Link to="/" className="name">
          {site.name}
        </Link>
        <nav className="nav" aria-label="Main">
          <Link to="/experience">
            <FlashStep>Experience</FlashStep>
          </Link>
          <Link to="/projects">
            <FlashStep>Projects</FlashStep>
          </Link>
          <a href={publicUrl(site.resumeUrl)} target="_blank" rel="noopener noreferrer">
            <FlashStep>Resume</FlashStep>
          </a>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}
