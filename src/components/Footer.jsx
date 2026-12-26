import { ArrowUp } from 'lucide-react';
import { email, github, linkedin } from '../data/profile';
import '../css/Footer.css';

export default function Footer() {
  return (
    <footer className="layout footer no-print">
      <span>© Tony Yang</span>
      <nav aria-label="Footer links">
        <a href={github}>GitHub</a>
        <a href={linkedin}>LinkedIn</a>
        <a href={`mailto:${email}`}>Email</a>
        <a href="#top" aria-label="Back to top"><ArrowUp size={18} /></a>
      </nav>
    </footer>
  );
}
