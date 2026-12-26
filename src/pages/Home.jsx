import FolioIndex from '../atlas/FolioIndex';
import { Activity, ArrowDown, ArrowRight, Cloud, Layers, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import AvatarCard from '../components/AvatarCard';
import TechStack from '../components/TechStack';
import { github, linkedin } from '../data/profile';
import githubIcon from '../assets/devicon/github.svg';
import linkedinIcon from '../assets/devicon/linkedin.svg';
import '../css/Home.css';

const workHighlights = [
  {
    icon: Activity,
    title: 'Safer gateway operations',
    description: 'I traced gateway management failures and added backend validation and resource checks. Canary checks and staged releases helped me verify the fixes in production.',
    tools: 'Java · AWS · Release validation',
  },
  {
    icon: ShieldCheck,
    title: 'API authorization',
    description: 'I designed OAuth 2.0 permissions for individual routes and HTTP methods, then tested that tenants couldn’t access each other’s data across environments and regions.',
    tools: 'REST APIs · OAuth 2.0 · Automated testing',
  },
  {
    icon: Cloud,
    title: 'Multi-region TLS certificates',
    description: 'I redesigned certificate issuance, import and renewal, then checked live certificates during the production rollout before retiring old resources.',
    tools: 'AWS Certificate Manager · Terraform · TLS',
  },
  {
    icon: Layers,
    title: 'Consolidating Kafka services',
    description: 'I merged two Kafka platform services into one Spring Boot application, updated integrations and used traffic data to identify resources to retire in non-production environments.',
    tools: 'Java · Spring Boot · Kafka',
  },
];

export default function Home() {
  return (
    <main id="main" tabIndex={-1}>
      <section className="hero" aria-labelledby="about-title">
        <div className="layout hero-inner">
          <div className="about-copy">
            <p className="section-kicker">Backend &amp; Platform Engineer</p>
            <h1 id="about-title">Hi, I’m <em>Tony Yang.</em></h1>
            <p className="about-text">
              I build secure APIs and reliable cloud platforms. I work with Java, Spring Boot and AWS to keep services running smoothly in production.
            </p>
            <div className="about-links">
              <Link className="button primary" to="/projects">View projects <ArrowRight size={18} /></Link>
              <Link className="button" to="/#experience">Experience <ArrowDown size={17} /></Link>
            </div>
            <div className="about-meta">
              <a href={github} aria-label="GitHub" title="GitHub"><img src={githubIcon} alt="" /></a>
              <a href={linkedin} aria-label="LinkedIn" title="LinkedIn"><img src={linkedinIcon} alt="" /></a>
              <span><MapPin size={16} aria-hidden="true" /> Irvine, California</span>
            </div>
          </div>
          <AvatarCard />
        </div>
      </section>

      <TechStack />

      <section className="layout experience" id="experience" tabIndex={-1} aria-labelledby="experience-title">
        <p className="section-kicker">Experience</p>
        <div className="heading-row">
          <h2 id="experience-title">Engineering for production</h2>
          <Link className="text-link" to="/projects">See projects <ArrowRight size={17} /></Link>
        </div>
        <div className="experience-content">
          <div>
            <h3>Capital Group</h3>
            <p>Client · Contract engagement</p>
            <p><time dateTime="2026-02">February 2026</time> – Present</p>
            <p className="experience-summary">
              I work on enterprise API and event-streaming platforms. I also investigate incidents with Datadog and Splunk, build Python migration tools and write release runbooks.
            </p>
          </div>
          <div className="highlights">
            {workHighlights.map(({ icon: Icon, title, description, tools }) => (
              <article key={title}>
                <Icon size={22} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <p className="tools">{tools}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="layout home-atlas"><FolioIndex /></div>
    </main>
  );
}
