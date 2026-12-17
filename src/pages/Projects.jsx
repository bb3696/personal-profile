import TopNav from '../components/TopNav';
import FolioIndex from '../atlas/FolioIndex';
import { useInteractiveBackground } from '../hooks/useInteractiveBackground';
import '../css/Projects.css';

export default function Projects() {
  useInteractiveBackground();
  return (
    <main className="projects-page">
      <TopNav />
      <section className="projects-shell" aria-labelledby="projects-title">
        <div className="projects-heading">
          <p className="section-kicker">Projects</p>
          <h1 id="projects-title">Things I Built</h1>
          <p>Selected personal work, including two interactive atlases drawn from my travel log.</p>
        </div>
        <FolioIndex />
      </section>
    </main>
  );
}
