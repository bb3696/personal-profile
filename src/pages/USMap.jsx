import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowDownToLine, ArrowUpRight, Check, Search, X } from 'lucide-react';
import AtlasShell from '../atlas/AtlasShell.jsx';
import LogViews from '../atlas/LogViews.jsx';
import StatesPlate from '../atlas/states/StatesPlate.jsx';
import { getStateProgress, pickStateEntries, STATE_BY_ID, STATE_ENTRIES, TONY_STATE_IDS } from '../atlas/states/stateAtlasData.js';
import { useAtlasStateLog } from '../atlas/states/useAtlasStateLog.js';
import '../atlas/states/states.css';

function RegionLines({ current, onChange, regions }) {
  return (
    <section className="states-regions" aria-labelledby="states-regions-title">
      <div className="states-section-heading">
        <div><p className="states-overline">02 / THE REGIONAL BREAKDOWN</p><h2 id="states-regions-title">Four regions.</h2></div>
        <button type="button" onClick={() => onChange('all')} aria-pressed={current === 'all'}>Show all <ArrowUpRight size={15} aria-hidden="true"/></button>
      </div>
      <div className="states-region-lines">
        {regions.map(({ id, index, label, count, total }) => (
          <button key={id} type="button" onClick={() => onChange(current === id ? 'all' : id)}
            aria-pressed={current === id}>
            <span className="states-region-index" aria-hidden="true">{index} / 04</span>
            <span className="states-region-name">{label}</span>
            <span className="states-region-bar" aria-hidden="true" style={{ '--region-limit': `${count / total * 100}%` }} />
            <span className="states-region-tally">{count}<span> / {total}</span></span>
          </button>
        ))}
      </div>
    </section>
  );
}

function StatePassport({ entries, selectedId, visited, onSelect, status, query, resetFilters }) {
  return (
    <section className="states-passport" id="state-passport" aria-labelledby="states-passport-title">
      <div className="states-section-heading">
        <div><p className="states-overline">03 / THE PASSPORT</p><h2 id="states-passport-title">Place index.</h2></div>
        <p aria-live="polite">{entries.length} {entries.length === 1 ? 'place' : 'places'}{query.trim() ? ' found' : ''}{status ? ' · visited only' : ''}</p>
      </div>
      {entries.length > 0 ? (
        <ul className="states-index">
          {entries.map((entry) => {
            const stamped = visited.has(entry.id);
            return (
              <li key={entry.id}>
                <button type="button" onClick={() => onSelect(entry.id)} aria-pressed={selectedId === entry.id}>
                  <span className="states-index-code">{entry.abbr}</span>
                  <span><strong>{entry.name}</strong><small>{stamped ? 'Visited' : 'Not visited'}</small></span>
                  {stamped ? <Check size={16} aria-hidden="true"/> : <span className="states-index-open" aria-hidden="true"/>}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="states-empty">
          <p>No places match these filters.</p>
          <button type="button" onClick={resetFilters}>Clear filters</button>
        </div>
      )}
    </section>
  );
}

export default function USMap() {
  const log = useAtlasStateLog();
  const [selection, setSelection] = useState('06');
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('all');
  const [visitedOnly, setVisitedOnly] = useState(false);
  const [management, setManagement] = useState('');
  const [exportState, setExportState] = useState('');
  const progress = useMemo(() => getStateProgress(log.ids), [log.ids]);
  const visited = progress.selected;
  const places = useMemo(() => pickStateEntries(STATE_ENTRIES, { query, region, visitedOnly, selected: visited }),
    [query, region, visitedOnly, visited]);
  const highlighted = useMemo(() => new Set(places.map(({ id }) => id)), [places]);
  const selectedId = highlighted.has(selection) ? selection : (places[0]?.id ?? '');
  const detail = STATE_BY_ID.get(selectedId);
  const currentRegion = progress.regions.find(({ id }) => id === detail?.region);
  const currentFilterName = progress.regions.find(({ id }) => id === region)?.label;
  const selectedVisited = detail ? visited.has(detail.id) : false;
  const presetComplete = TONY_STATE_IDS.every((id) => visited.has(id));
  const completeRegions = progress.regions.filter(({ count, total }) => count === total).length;

  async function exportLog() {
    setExportState('preparing');
    try {
      const { downloadStateAtlas } = await import('../atlas/states/exportStateAtlas.js');
      await downloadStateAtlas(visited, log.preview);
      setExportState('saved');
    } catch {
      setExportState('failed');
    }
  }

  function choose(id) {
    setSelection(id);
  }

  function switchLog(preview) {
    if (detail) setSelection(detail.id);
    log.setPreview(preview);
    setManagement('');
    setVisitedOnly(false);
  }

  function resetFilters() {
    setQuery('');
    setRegion('all');
    setVisitedOnly(false);
  }

  function selectFromIndex(id) {
    choose(id);
    requestAnimationFrame(() => document.getElementById('state-details')?.focus());
  }

  function finishManagement() {
    log.clear();
    setManagement('');
    resetFilters();
  }

  return (
    <AtlasShell folio="02" subtitle="Fifty states" variant="states">
      <div className="states-atlas">
        <header className="states-intro">
          <div>
            <p className="states-overline"><span>FIELD ATLAS</span><i aria-hidden="true" /> VOLUME 02</p>
            <h1>Fifty <em>States.</em></h1>
            <p className="states-deck">A personal geography of the United States, one state at a time.</p>
          </div>
          <div className="states-coverage" aria-label={`${progress.count} of 50 states visited, ${progress.count * 2} percent`}>
            <span className="states-overline">{log.preview ? 'TONY’S LOG / PREVIEW' : 'LOCAL LOG / COVERAGE'}</span>
            <span className="states-coverage-numeral">{String(progress.count).padStart(2, '0')}<span>/ 50</span></span>
            <div className="states-coverage-tail"><strong>{progress.count * 2}% explored</strong><span>{progress.hasDistrict ? '+ Washington, DC' : 'DC tracked separately'}</span><span className="states-source-mobile">{log.preview ? 'Tony’s log · preview' : 'Your browser log'}</span></div>
          </div>
        </header>

        <section className="states-chart" aria-labelledby="states-chart-title">
          <LogViews preview={log.preview} unsaved={log.unsaved} onChange={switchLog} />
          <div className="states-chart-controls">
            <h2 id="states-chart-title"><span>01 /</span> The atlas</h2>
            <div className="states-chart-tools">
              <label className="states-search">
                <Search size={17} aria-hidden="true" />
                <span className="sr-only">Search states</span>
                <input type="search" placeholder="Find a state" value={query} onChange={(event) => setQuery(event.target.value)} />
              </label>
              <button type="button" aria-pressed={visitedOnly} onClick={() => setVisitedOnly(!visitedOnly)}><Check size={16} aria-hidden="true"/> Visited only</button>
              <button type="button" onClick={exportLog} disabled={exportState === 'preparing'} title="Download the full state map and travel log (2880 × 3600 PNG)"><ArrowDownToLine size={17} aria-hidden="true"/> {exportState === 'preparing' ? 'Preparing…' : 'Export PNG'}</button>
            </div>
          </div>
          <div className="sr-only" role="status">{exportState === 'saved' ? 'PNG download started.' : ''}</div>
          {exportState === 'failed' && <p className="states-filter-summary" role="alert">PNG export failed. Try Export again.</p>}
          {currentFilterName && <div className="states-filter-summary">Showing {currentFilterName}<button type="button" aria-label="Clear region filter" onClick={() => setRegion('all')}><X size={16} aria-hidden="true"/></button></div>}
          <div className="states-chart-grid">
            <StatesPlate highlighted={highlighted} selectedId={selectedId} visited={visited} onSelect={choose}/>
            <aside className="states-details" id="state-details" tabIndex="-1" aria-labelledby="state-selection-title">
              <p className="states-overline">ATLAS / SELECTED PLACE</p>
              {detail ? (
                <div className="states-details-content">
                  <div className={`states-seal${selectedVisited ? ' is-visited' : ''}`} aria-hidden="true">
                    <span>FIELD ATLAS</span><strong>{detail.abbr}</strong><span>{selectedVisited ? '✓ VISITED' : 'NOT VISITED'}</span>
                  </div>
                  <div>
                    <p className="states-details-region">{currentRegion.label} / {detail.isState ? 'State' : 'Federal district'}</p>
                    <h3 id="state-selection-title">{detail.name}</h3>
                    <p className="states-status-text"><span aria-hidden="true">{selectedVisited ? '✓' : '○'}</span>{selectedVisited ? 'In the travel log' : 'Not in the travel log'}</p>
                  </div>
                  {log.preview ? <button className="states-primary" type="button" onClick={() => switchLog(false)}>Switch to my log</button> : <button className="states-primary" type="button" onClick={() => {
                    setSelection(detail.id);
                    log.toggle(detail.id);
                    if (visitedOnly && selectedVisited) setVisitedOnly(false);
                  }} disabled={log.damaged}>{selectedVisited ? 'Remove from visited' : 'Mark as visited'}</button>}
                </div>
              ) : <div className="states-details-content states-details-empty"><h3 id="state-selection-title">No matches</h3><p>Try another state name or clear the filters.</p><button type="button" className="states-primary" onClick={resetFilters}>Clear filters</button></div>}
              <a className="states-index-jump" href="#state-passport">Browse place index <ArrowDown size={16} aria-hidden="true"/></a>
            </aside>
          </div>
          <div className="states-chart-source"><span>ALASKA &amp; HAWAII SHOWN AS INSETS, AT DIFFERENT MAP SCALES</span><span>ALBERS EQUAL-AREA · U.S. CENSUS BUREAU / US-ATLAS</span></div>
        </section>

        <RegionLines current={region} onChange={setRegion} regions={progress.regions}/>
        <div className="states-milestone"><span className="states-overline">CURRENT MILESTONE</span><p>{progress.count === 50 ? 'All 50 states are in the log.' : completeRegions ? `${completeRegions} of 4 Census regions complete.` : `${50 - progress.count} states left to explore.`}</p></div>
        <StatePassport entries={places} selectedId={selectedId} visited={visited} onSelect={selectFromIndex}
          status={visitedOnly} query={query} resetFilters={resetFilters}/>
        <section className="states-log-tools" aria-label="Manage travel log">
          <p>{log.damaged ? 'Saved data could not be read. It has not been overwritten.' : log.unsaved ? 'Browser storage is unavailable. Changes will not survive reload.' : log.preview ? 'Showing Tony’s published log.' : 'Edits to your travel log are saved in this browser.'}</p>
          {log.preview ? <button type="button" onClick={() => switchLog(false)}>Switch to my log</button> : management ? (
            <div className="states-confirm">
              <span>Clear all locally saved visits?</span>
              <button type="button" onClick={finishManagement}>Confirm clear</button>
              <button type="button" onClick={() => setManagement('')}>Cancel</button>
            </div>
          ) : (
            <div>
              {!presetComplete && <button type="button" disabled={log.damaged} onClick={log.addTony}>Add Tony’s preset</button>}
              {log.undo && <button type="button" onClick={log.undo}>Undo last change</button>}
              <button type="button" onClick={() => setManagement('clear')}>Clear log</button>
            </div>
          )}
        </section>
      </div>
    </AtlasShell>
  );
}
