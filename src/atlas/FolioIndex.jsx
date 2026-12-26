import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEFAULT_VISITED, PARK_NAMES } from '../data/parkList';
import { DEFAULT_VISITED_STATES } from '../data/stateList';
import './atlas-shell.css';
import './folio-index.css';

const volumes = [
  {
    id: '01',
    series: 'Field notes',
    title: 'National Parks',
    description:
      'Locate a park, open its field notes and see which places have a stamp in the passport.',
    meta: DEFAULT_VISITED.length + ' / ' + PARK_NAMES.length + ' parks in Tony’s log',
    image: 'photos/yosemite-small.webp',
    credit: 'Yosemite · NPS / C. Jacoby',
    to: '/parks',
  },
  {
    id: '02',
    series: 'Cartographic plates',
    title: 'Fifty States',
    description: 'Read the country through one map. Explore the states on record, region by region.',
    meta: DEFAULT_VISITED_STATES.filter((v) => v !== 'DC').length + ' states + D.C. in Tony’s log',
    image: 'state-plate.svg',
    credit: 'U.S. Census Bureau · Albers USA',
    to: '/usmap',
  },
];

export default function FolioIndex() {
  return (
    <section className="folio-index" id="travel-log" tabIndex={-1} aria-labelledby="travel-volumes">
      <div className="folio-index__head">
        <div>
          <p className="folio-index__kicker">Field Index / Travel</p>
          <h2 id="travel-volumes">The travel volumes</h2>
        </div>
        <span aria-hidden="true">01 — 02</span>
      </div>
      <div className="folio-volumes">
        {volumes.map((v) => (
          <Link className={'folio-volume folio-volume--' + v.id} to={v.to} key={v.id}>
            <div className="folio-volume__cover">
              <img
                src={import.meta.env.BASE_URL + 'atlas/' + v.image}
                width="640"
                height="320"
                loading="lazy"
                alt=""
              />
              <span className="folio-volume__issue">Folio {v.id}</span>
              <span className="folio-volume__credit">{v.credit}</span>
            </div>
            <div className="folio-volume__body">
              <span className="folio-index__kicker">{v.series}</span>
              <div className="folio-volume__title">
                <h3>{v.title}</h3>
                <ArrowUpRight aria-hidden="true" size={26} />
              </div>
              <p>{v.description}</p>
              <span className="folio-volume__meta">{v.meta}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
