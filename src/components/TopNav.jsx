import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import mark from '../assets/mark.svg';
import { email } from '../data/profile';
import '../css/TopNav.css';

const items = [
  ['About', '/'],
  ['Experience', '/#experience'],
  ['Projects', '/projects'],
  ['Travel log', '/#travel-log'],
];

export default function TopNav() {
  const { pathname, key } = useLocation();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState('');
  const menuButton = useRef(null);
  const header = useRef(null);
  const path = pathname.replace(/\/$/, '') || '/';
  const active = section || path;

  useEffect(() => {
    setOpen(false);
  }, [key]);

  useEffect(() => {
    const sections = ['travel-log', 'experience'].map(id => document.getElementById(id)).filter(Boolean);
    const update = () => {
      const atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const current = sections.find(node => node.getBoundingClientRect().top < 150 || atEnd);
      setSection(current ? '/#' + current.id : '');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const dismiss = event => {
      if (event.key === 'Escape') {
        setOpen(false);
        menuButton.current.focus();
      } else if (!header.current.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', dismiss);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('keydown', dismiss);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  return (
    <header ref={header} className="site-header no-print">
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="layout nav-inner">
        <Link className="brand" to="/" aria-label="Tony Yang home">
          <img src={mark} width="38" height="34" alt="" />Tony Yang
        </Link>
        <a className="contact-link" href={`mailto:${email}`}>
          Get in touch <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <button className="menu-control" ref={menuButton} type="button"
          aria-controls="primary" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? 'nav-links is-open' : 'nav-links'} id="primary" aria-label="Main">
          {items.map(([label, to]) => (
            <Link key={to} to={to} aria-current={active === to ? 'location' : undefined}>{label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
