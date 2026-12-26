import { Link } from "react-router-dom";
import { site } from "../config";
import { publicUrl } from "../lib/publicUrl";

export default function Layout({ children }) {
  return (
    <div className="shell">
      <header className="top">
        <Link to="/" className="name">
          {site.name}
        </Link>
        <nav className="nav" aria-label="Main">
          <Link to="/experience">Experience</Link>
          <Link to="/projects">Projects</Link>
          <a href={publicUrl(site.resumeUrl)} target="_blank" rel="noopener noreferrer">
            Resume
          </a>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}
