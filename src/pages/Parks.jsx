import { useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Check, Compass, Download, MapPin, Plus, Search } from 'lucide-react';
import AtlasShell from '../atlas/AtlasShell';
import { PARK_COVER_SIZES } from '../data/parkCover';
import { PARK_MEDIA } from '../atlas/data/atlasMedia';
import ParkPhoto from '../atlas/parks/ParkPhoto';
import ParkPlot from '../atlas/parks/ParkPlot';
import { filterParkRows, formatCoordinates, PARK_REGIONS, parkRows, parkStates, stateName, TONY_PARK_COUNT } from '../atlas/parks/parkModel';
import useParkLedger from '../atlas/parks/useParkLedger';
import { DEFAULT_VISITED } from '../data/parkList';
import { getParkThumbnailPath } from '../utils/parkImages';
import LogViews from '../atlas/LogViews';
import '../atlas/parks/parksAtlas.css';

const initialFilters = { search: '', status: '', region: '', state: '', sort: 'az' };
const PARK_COUNT = parkRows.length;
const COVER_NAME = 'Yosemite';

function ParkPhotoCredit({ media }) {
  return media ? <a className="park-photo-credit" href={media.source} target="_blank" rel="noreferrer">{media.credit} <ArrowUpRight size={12} aria-hidden="true" /></a> : null;
}

function ParkCover() {
  const media = PARK_MEDIA[COVER_NAME];
  const coverPark = parkRows.find(({ name }) => name === COVER_NAME);

  return (
    <header className="parks-cover" aria-labelledby="parks-title">
      <div className="parks-cover-copy">
        <p className="parks-eyebrow parks-cover-issue"><span>01</span> The great outdoors</p>
        <h1 id="parks-title">National<br /> Parks<span>.</span></h1>
        <p className="parks-cover-deck">A personal field journal of America’s national parks, from wind-cut canyons to the edge of the Pacific.</p>
        <a className="parks-cover-link" href="#park-atlas">Open the atlas <ArrowDown size={17} aria-hidden="true" /></a>
        <p className="parks-cover-edition">Field journal <span>—</span> U.S. &amp; territories</p>
      </div>
      <figure className="parks-cover-plate">
        <div className="parks-cover-photo">
          <ParkPhoto media={media} cover sizes={PARK_COVER_SIZES} />
          <div className="parks-cover-pin" aria-hidden="true"><span /> PARK REF. {formatCoordinates(coverPark?.coordinates)}</div>
        </div>
        <figcaption><span><b>PL. 01</b> Yosemite Valley <i>California</i></span><ParkPhotoCredit media={media} /></figcaption>
      </figure>
    </header>
  );
}

function ParkFilterBar({ filters, setFilter, resultCount, clearFilters }) {
  const regionCodes = PARK_REGIONS.find(([name]) => name === filters.region)?.[1].split(' ');
  const states = filters.region ? parkStates.filter((code) => regionCodes?.includes(code)) : parkStates;
  return (
    <div className="park-filter" role="search" aria-label="Park explorer filters">
      <label className="park-search">
        <span className="sr-only">Search national parks</span>
        <Search size={18} aria-hidden="true" />
        <input type="search" placeholder="Find a park or state" value={filters.search} onChange={(event) => setFilter('search', event.target.value)} />
      </label>
      <label>
        <span>Region</span><select value={filters.region} onChange={(event) => setFilter('region', event.target.value)}>
          <option value="">All regions</option>
          {PARK_REGIONS.map(([name]) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label>
        <span>State / territory</span><select value={filters.state} onChange={(event) => setFilter('state', event.target.value)}>
          <option value="">All locations</option>
          {states.map((code) => <option key={code} value={code}>{stateName(code)}</option>)}
        </select>
      </label>
      <label>
        <span>Visit status</span><select value={filters.status} onChange={(event) => setFilter('status', event.target.value)}>
          <option value="">All parks</option><option value="visited">Logged</option><option value="unvisited">Not logged</option>
        </select>
      </label>
      <div className="park-filter-result">
        <output aria-live="polite">{resultCount} {resultCount === 1 ? 'match' : 'matches'}</output>
        {(filters.search || filters.region || filters.state || filters.status) && <button className="parks-text-button" type="button" onClick={clearFilters}>Reset filters</button>}
      </div>
    </div>
  );
}

function ParkDossierImage({ name }) {
  const [failed, setFailed] = useState(false);
  const media = failed ? null : PARK_MEDIA[name];
  return (
    <figure className="park-dossier-plate">
      {media ? (
        <ParkPhoto media={media} sizes="(max-width: 540px) 100vw, (max-width: 900px) 38vw, (max-width: 1080px) 33vw, min(26vw, 410px)"
          onError={() => setFailed(true)} />
      ) : (
        <img src={getParkThumbnailPath(name)} alt={`Illustration of ${name} National Park`} />
      )}
      <figcaption>{media ? <ParkPhotoCredit media={media} /> : 'Park illustration'}</figcaption>
    </figure>
  );
}

function ParkDossier({ park, visited, isPreview, onToggle, panelRef, onPersonal }) {
  if (!park) return (
    <aside className="park-dossier park-dossier--empty" aria-label="Park details">
      <Compass size={36} aria-hidden="true" />
      <h3>No matching parks</h3>
      <p>Try a different park name or broaden the location and visit filters.</p>
    </aside>
  );
  return (
    <aside className="park-dossier" aria-labelledby="park-dossier-title" ref={panelRef} tabIndex={-1}>
      <ParkDossierImage key={park.name} name={park.name} />
      <div className="park-dossier-copy">
        <p className="parks-eyebrow">Park record {String(park.index).padStart(2, '0')}</p>
        <h3 id="park-dossier-title">{park.name}</h3>
        <p className="park-dossier-place"><MapPin size={15} aria-hidden="true" /> {park.states?.map(stateName).join(' · ')}</p>
        <p className="park-dossier-coords">{formatCoordinates(park.coordinates)}</p>
        <div className="park-dossier-actions">
          {isPreview ? (
            <button className="parks-button" type="button" onClick={onPersonal}>Switch to my log</button>
          ) : (
            <button className={`parks-button${visited ? ' parks-button--logged' : ''}`} type="button" onClick={() => onToggle(park.name)}>{visited ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}{visited ? 'Remove visit' : 'Log a visit'}</button>
          )}
          {park.code && <a className="parks-text-button park-nps" href={`https://www.nps.gov/${park.code}/index.htm`} target="_blank" rel="noreferrer">Park guide <ArrowUpRight size={14} aria-hidden="true" /></a>}
        </div>
        {isPreview && <p className="park-dossier-note">{visited ? 'Visited by Tony' : 'Not in Tony’s log'}</p>}
      </div>
    </aside>
  );
}

function ParkIndex({ parks, selectedName, visited, onSelect, sort, onSort }) {
  const [expanded, setExpanded] = useState(false);
  const rows = expanded ? parks : parks.slice(0, 8);
  return (
    <section className="park-index" aria-labelledby="park-index-title">
      <div className="park-index-head">
        <h3 id="park-index-title">Park index</h3>
        <label>Sort by <select value={sort} onChange={(event) => onSort(event.target.value)}>
          <option value="az">Name A–Z</option><option value="za">Name Z–A</option><option value="visited">Logged first</option><option value="region">Region</option>
        </select></label>
      </div>
      {parks.length > 0 ? <ul className="park-index-list">
        {rows.map((park) => (
          <li key={park.name}>
            <button className="park-index-row" type="button" aria-pressed={selectedName === park.name} onClick={() => onSelect(park.name)}>
              <span className="park-index-number" aria-hidden="true">{String(park.index).padStart(2, '0')}</span>
              <span className="park-index-name">{park.name}</span>
              <span className="park-index-locations">{park.states?.join(' · ')}</span>
              <span className={visited.has(park.name) ? 'park-index-status is-logged' : 'park-index-status'}>{visited.has(park.name) ? <Check size={14} aria-hidden="true" /> : <span aria-hidden="true">○</span>} <span>{visited.has(park.name) ? 'Logged' : 'Not logged'}</span></span>
              <ArrowRight className="park-index-arrow" size={15} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul> : <p className="park-index-empty">No entries in this view.</p>}
      {parks.length > 8 && <button type="button" className="parks-outline-button park-index-expander" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Show fewer entries' : `See all ${parks.length} results`} <ArrowDownRight size={15} aria-hidden="true"/></button>}
    </section>
  );
}

function ParkPassport({ ledger, selectPark, onPersonal }) {
  const [exportState, setExportState] = useState('');
  async function exportLog() {
    setExportState('preparing');
    try {
      const { downloadParkAtlas } = await import('../atlas/parks/exportParkAtlas');
      await downloadParkAtlas(ledger.visited, ledger.isPreview);
      setExportState('saved');
    } catch {
      setExportState('failed');
    }
  }
  const logged = parkRows.filter(({ name }) => ledger.visited.has(name));
  const stampGroups = PARK_REGIONS.flatMap(([region]) => {
    const regionParks = parkRows.filter((park) => park.regions.includes(region));
    const count = regionParks.filter((park) => ledger.visited.has(park.name)).length;
    return regionParks.length ? [{ region, count, total: regionParks.length }] : [];
  });
  const [askClear, setAskClear] = useState(false);
  const [expanded, setExpanded] = useState(false);
  return (
    <section className="parks-passport" id="park-passport" aria-labelledby="park-passport-title">
      <div className="parks-passport-intro">
        <p className="parks-eyebrow">02 / The passport</p>
        <h2 id="park-passport-title">Leave a mark.</h2>
        <p>Every logged park earns a stamp. Mark a visit in the atlas to update this record.</p>
        <div className="passport-counter" aria-live="polite"><strong>{logged.length}</strong><span>of {PARK_COUNT} logged<br />{ledger.isPreview ? 'Tony’s log · preview' : 'My browser log'}</span></div>
        <meter className="passport-meter" value={logged.length} min="0" max={PARK_COUNT} aria-label={`${logged.length} of ${PARK_COUNT} parks logged`} />
        <div className="parks-passport-actions">
          <button type="button" className="parks-outline-button" onClick={exportLog} disabled={exportState === 'preparing'} title="Download the full national park passport (2880 × 3600 PNG)"><Download size={16} aria-hidden="true" /> {exportState === 'preparing' ? 'Preparing PNG…' : 'Export PNG'}</button>
          {exportState === 'failed' && <p role="alert">PNG export failed. Please try again.</p>}
          {exportState === 'saved' && <span role="status" className="sr-only">PNG download started.</span>}
          {ledger.isPreview ? <button type="button" className="parks-outline-button" onClick={onPersonal}>Switch to my log</button> : <details className="parks-log-options">
            <summary>Manage visit log</summary>
            <p>Visit changes are stored in this browser only.</p>
            <button type="button" onClick={ledger.addTony}>Add Tony’s {TONY_PARK_COUNT} parks</button>
            {!askClear ? <button type="button" onClick={() => setAskClear(true)}>Clear this log</button> : (
              <div role="group" aria-label="Confirm clear"><p>This clears all local park marks.</p><button type="button" onClick={() => { ledger.clear(); setAskClear(false); }}>Clear all park marks</button><button type="button" onClick={() => setAskClear(false)}>Cancel</button></div>
            )}
            {ledger.undo && <button type="button" onClick={ledger.undo}>Undo last change</button>}
          </details>}
        </div>
        {!ledger.persisted && <p role="status" className="parks-save-warning">Storage is unavailable. Changes will last only for this page session.</p>}
      </div>
      <div className="parks-passport-pages">
        <div className="parks-region-stamps" aria-label="Regional progress">
          {stampGroups.map(({ region, count, total }) => (
            <div key={region} className="parks-region-stamp">
              <span>{region}</span><strong>{count}<small>/{total}</small></strong>
              <meter value={count} min="0" max={total} aria-label={`${region}: ${count} of ${total} parks logged`} />
            </div>
          ))}
        </div>
        <details className="parks-stamp-register" open={expanded} onToggle={(event) => setExpanded(event.currentTarget.open)}>
          <summary>{logged.length ? `${logged.length} park stamps` : 'No stamps yet'}</summary>
          {logged.length ? <ul>
            {logged.map((park) => <li key={park.name}><button type="button" onClick={() => selectPark(park.name)}>{park.name} <ArrowUpRight size={12} aria-hidden="true" /></button></li>)}
          </ul> : <p>Log a visit from the atlas to open a stamp.</p>}
        </details>
      </div>
    </section>
  );
}

function ParkGallery({ selectPark }) {
  const curated = ['Grand Canyon', 'Zion', 'Mount Rainier', 'Acadia', 'Rocky Mountain', 'Olympic', 'Yellowstone', 'Bryce Canyon', 'Arches', 'Sequoia'];
  const images = curated.filter((name) => DEFAULT_VISITED.includes(name) && PARK_MEDIA[name]).slice(0, 3);
  if (!images.length) return null;

  return (
    <section className="parks-contact-sheet" aria-labelledby="parks-contact-title">
      <div className="parks-contact-head">
        <div><p className="parks-eyebrow">03 / A contact sheet</p><h2 id="parks-contact-title">Out in the field.</h2></div>
        <p>Selections from Tony’s visited parks, shown with credited editorial photographs rather than personal travel photos.</p>
      </div>
      <div className="parks-contact-plates">{images.map((name, index) => (
        <figure key={name} className="parks-contact-plate">
          <button type="button" onClick={() => selectPark(name)} aria-label={`Explore ${name} in the atlas`}><ParkPhoto media={PARK_MEDIA[name]} sizes="(max-width: 620px) 100vw, 33vw" /></button>
          <figcaption><div><span>PL. {String(index + 2).padStart(2, '0')}</span><strong>{name}</strong></div><ParkPhotoCredit media={PARK_MEDIA[name]} /></figcaption>
        </figure>
      ))}</div>
    </section>
  );
}

export default function Parks() {
  const [filters, setFilters] = useState(initialFilters);
  const [preferredName, setPreferredName] = useState(COVER_NAME);
  const [zoom, setZoom] = useState(1);
  const ledger = useParkLedger();
  const panelRef = useRef(null);
  const pendingFocus = useRef(0);
  const matches = useMemo(() => filterParkRows(parkRows, ledger.visited, filters), [ledger.visited, filters]);
  const selected = matches.find((park) => park.name === preferredName) ?? matches[0];
  const selectPark = (name, navigate = false, restoreMatches = false) => {
    setPreferredName(name);
    if (restoreMatches) setFilters(initialFilters);
    if (navigate) {
      setZoom(1);
      window.cancelAnimationFrame(pendingFocus.current);
      pendingFocus.current = window.requestAnimationFrame(() => panelRef.current?.focus());
    }
  };
  const setFilter = (key, value) => {
    setZoom(1);
    setFilters((previous) => ({ ...previous, [key]: value, ...(key === 'region' ? { state: '' } : {}) }));
  };
  const switchLog = (preview) => {
    if (selected) setPreferredName(selected.name);
    ledger.setPreview(preview);
    setFilter('status', '');
  };

  return (
    <AtlasShell folio="01" subtitle="National parks" variant="parks">
      <div className="parks-atlas">
        <ParkCover />
        <div className="parks-summary">
          <div><span className="parks-summary-index">ATLAS REGISTER</span><strong>{PARK_COUNT} parks</strong></div>
          <div><span className="parks-summary-index">TONY’S FIELD LOG</span><strong>{TONY_PARK_COUNT} visited</strong></div>
          <a className="parks-summary-link" href="#park-passport">The passport <ArrowDownRight size={21} aria-hidden="true" /></a>
        </div>
        <section id="park-atlas" className="parks-chapter" aria-labelledby="park-atlas-title">
          <div className="parks-chapter-heading">
            <div><p className="parks-eyebrow">01 / The atlas</p><h2 id="park-atlas-title">Where the land changes.</h2></div>
            <p>Follow the markers from coast to coast. Select a park to see its location and log a visit.</p>
          </div>
          <LogViews preview={ledger.isPreview} unsaved={!ledger.persisted} onChange={switchLog} />
          <ParkFilterBar filters={filters} setFilter={setFilter} resultCount={matches.length} clearFilters={() => { setFilters(initialFilters); setZoom(1); }} />
          <div className="parks-atlas-spread">
            <ParkPlot parks={matches} selectedName={selected?.name} visited={ledger.visited} onSelect={selectPark} zoom={zoom} setZoom={setZoom} />
            <ParkDossier park={selected} visited={ledger.visited.has(selected?.name)} isPreview={ledger.isPreview}
              onPersonal={() => switchLog(false)}
              onToggle={name => { ledger.toggle(name); setFilter('status', ''); setPreferredName(name); }} panelRef={panelRef} />
          </div>
          <p className="parks-map-note">Markers are representative locations. Alaska, Hawai‘i, American Samoa and the U.S. Virgin Islands are inset at different scales.</p>
          <ParkIndex parks={matches} visited={ledger.visited} selectedName={selected?.name} onSelect={(name) => selectPark(name, true)} sort={filters.sort} onSort={(value) => setFilter('sort', value)} />
        </section>
        <ParkPassport ledger={ledger} selectPark={(name) => selectPark(name, true, true)} onPersonal={() => switchLog(false)} />
        <ParkGallery selectPark={(name) => selectPark(name, true, true)} />
      </div>
    </AtlasShell>
  );
}
