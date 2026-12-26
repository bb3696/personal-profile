import { Link, NavLink } from 'react-router-dom';
import './atlas-shell.css';

function CompassMark() {
  return (
    <svg
      aria-hidden="true"
      className="atlas-compass"
      viewBox="0 0 40 40"
      width="35"
      height="35"
      fill="none"
    >
      <circle cx="20" cy="20" r="14.5" stroke="currentColor" strokeWidth=".9" />
      <path d="m20 2 3.2 14.8L38 20l-14.8 3.2L20 38l-3.2-14.8L2 20l14.8-3.2Z" stroke="currentColor" />
      <path
        d="m20 5 0 15-3.2-3.2Zm15 15H20l3.2-3.2ZM20 35V20l3.2 3.2ZM5 20h15l-3.2 3.2Z"
        fill="currentColor"
      />
    </svg>
  );
}
/** Shared imprint and keyboard entry point; the two page compositions intentionally differ. */
export default function AtlasShell({ variant, folio, subtitle, children }) {
  return (
    <div className={`atlas-shell atlas-shell--${variant}`}>
      <a className="atlas-skip" href="#atlas-main">
        Skip to atlas
      </a>
      <header className="atlas-masthead">
        <div className="atlas-masthead__inner">
          <Link className="atlas-brand" to="/">
            <CompassMark />
            <span>
              Tony Yang <span className="atlas-brand__imprint">Field Index</span>
            </span>
          </Link>
          <span aria-hidden="true" className="atlas-running-head">
            Folio {folio}
            <i />
            {subtitle}
          </span>
          <nav className="atlas-mastnav" aria-label="Travel atlas navigation">
            <NavLink to="/#travel-log" end>
              Index
            </NavLink>
            <NavLink to="/parks">Parks</NavLink>
            <NavLink to="/usmap">States</NavLink>
          </nav>
        </div>
      </header>
      <main id="atlas-main" className="atlas-body" tabIndex="-1">
        {children}
      </main>
    </div>
  );
}
