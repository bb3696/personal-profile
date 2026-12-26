import { ArrowUpRight, BellRing, CloudUpload, Database } from 'lucide-react';
import { github } from '../data/profile';
import riverline from '../assets/projects/riverline.svg';
import industry from '../assets/projects/industry.svg';
import gallery from '../assets/projects/gallery.svg';
import '../css/Projects.css';

const liveProjects = [
  {
    name: 'Riverline Poker',
    href: 'https://poker.tonyyang972.com/',
    logo: riverline,
    description: 'Play Texas Hold’em against AI opponents with virtual chips. Review each hand and track your decisions in the browser.',
    stack: 'React · TypeScript · IndexedDB',
  },
  {
    name: 'Industrial Horizon Worlds',
    href: 'https://industry.tonyyang972.com/',
    logo: industry,
    description: 'Grow a farm into a supply network. Route freight across a 3D map and see how a late shipment affects production.',
    stack: 'JavaScript · 3D maps · Simulation',
  },
  {
    name: 'Gallery',
    href: 'https://gallery.tonyyang972.com/',
    logo: gallery,
    description: 'Explore AI artwork by series, save favorites and share individual pieces. Lightweight previews open into high-resolution images.',
    stack: 'Vite · Sharp · AWS CloudFront',
  },
];

const repo = `${github}/file-upload-platform`;
const java = 'backend/src/main/java/com/tonyyang/fileuploadlookup';
const steps = [
  {
    title: 'Accept the upload',
    icon: CloudUpload,
    description: 'The React client sends a multipart request to a Spring Boot controller. The same API handles listing and deletion.',
    path: `${java}/controller/FileUploadController.java`,
  },
  {
    title: 'Store the file and its metadata',
    icon: Database,
    description: 'The service streams the file to S3, then writes its name, size, upload time and URL to DynamoDB. The list view only reads metadata.',
    path: `${java}/service/FileMetadataService.java`,
  },
  {
    title: 'Notify subscribers',
    icon: BellRing,
    description: 'DynamoDB Streams sends new records to a Python Lambda function. It publishes to SNS so the upload request can finish without waiting for delivery.',
    path: 'backend/lambda/notify_on_upload/handler.py',
  },
];

function BackendProject() {
  return (
    <section className="backend-project" aria-labelledby="backend-title">
      <div className="project-overview">
        <p className="section-kicker">Backend case study</p>
        <h2 id="backend-title">File Upload Platform</h2>
        <p className="project-summary">
          I built a Java 17 API and React client for managing files on AWS. Users can browse files without downloading their contents and receive a notification when a new file arrives.
        </p>
        <a className="button primary" href={repo}>View on GitHub <ArrowUpRight size={18} /></a>
        <div className="project-links">
          <a className="text-link" href={`${repo}/tree/main/backend/src/test/java/com/tonyyang/fileuploadlookup`}>API tests <ArrowUpRight size={16} /></a>
          <a className="text-link" href={`${repo}/tree/main/terraform`}>Terraform <ArrowUpRight size={16} /></a>
        </div>
      </div>
      <div className="upload-flow">
        <h3>How an upload works</h3>
        <ol>
          {steps.map(({ title, description, path, icon: Icon }) => (
            <li key={path}>
              <Icon size={23} strokeWidth={1.7} aria-hidden="true" />
              <div>
                <h4><a href={`${repo}/blob/main/${path}`}>{title} <ArrowUpRight size={16} aria-hidden="true" /></a></h4>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function Projects() {
  return (
    <main className="layout projects" id="main" tabIndex={-1}>
      <p className="section-kicker">Portfolio</p>
      <h1>Selected <em>projects</em></h1>
      <ul className="live-projects">
        {liveProjects.map(({ name, href, logo, description, stack }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              <img src={logo} width="44" height="44" alt="" />
              <h2>{name}</h2>
              <p>{description}</p>
              <span className="project-stack">{stack}</span>
              <span className="project-open">Open project <ArrowUpRight size={17} aria-hidden="true" /></span>
            </a>
          </li>
        ))}
      </ul>
      <BackendProject />
    </main>
  );
}
