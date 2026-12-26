import React, { useMemo, useRef, useState } from 'react';
import { Compass } from 'lucide-react';
import { PLACES, SMALL, US_MAP_HEIGHT, US_MAP_WIDTH } from './stateAtlasGeometry.js';
import { STATE_BY_ID } from './stateAtlasData.js';

const label = (state, isVisited) => `Select ${state.name}, ${isVisited ? 'visited' : 'not visited'}`;

export default function StatesPlate({ highlighted, selectedId, visited, onSelect }) {
  const [hovered, setHovered] = useState('');
  const [mapFocus, setMapFocus] = useState('');
  const mapTargets = useRef(new Map());
  const active = highlighted.has(mapFocus) ? mapFocus : selectedId;
  const preview = highlighted.has(hovered) ? hovered : active;
  const place = STATE_BY_ID.get(preview);
  const smallPlaces = useMemo(() => PLACES.filter(({ abbr }) => SMALL.has(abbr)).sort((a, b) => a.name.localeCompare(b.name)), []);

  function navigate(event, state) {
    setHovered('');
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(state.id);
      return;
    }
    const vector = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!vector) return;
    event.preventDefault();
    const distances = PLACES.filter((p) => highlighted.has(p.id) && p.id !== state.id).map((p) => {
      const [dx, dy] = [p.center[0] - state.center[0], p.center[1] - state.center[1]];
      const along = dx * vector[0] + dy * vector[1];
      const cross = Math.abs(dx * vector[1] - dy * vector[0]);
      return { p, along, score: along + cross * 2 };
    });
    const next = distances.filter((d) => d.along > 3).sort((a, b) => a.score - b.score)[0];
    if (next) mapTargets.current.get(next.p.id)?.focus({ preventScroll: true });
  }

  return (
    <figure className="states-plate" aria-labelledby="states-map-caption">
      <header className="states-plate-meta">
        <span>PLATE 02<span className="states-plate-title"> / THE UNITED STATES</span></span>
        <span className="states-map-peek" aria-hidden="true">
          {place ? <><strong>{place.name}</strong> · {visited.has(preview) ? 'Visited' : 'Not visited'}</> : 'No matches'}
        </span>
      </header>
      <div className="states-visual">
        <svg className="states-svg" viewBox={`-10 -6 ${US_MAP_WIDTH + 20} ${US_MAP_HEIGHT + 12}`} role="group" aria-label="Interactive United States map" aria-describedby="states-map-help">
          <defs>
            <pattern id="states-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M 48 0 H 0 V 48" fill="none" stroke="#55738d" strokeOpacity=".13" strokeWidth="1" />
            </pattern>
            <pattern id="states-stamp-lines" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(26)">
              <rect width="4.5" height="4.5" fill="#294968"/>
              <line x1="0" y1="0" x2="0" y2="5" stroke="#86a1b7" strokeOpacity=".36" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect x="-10" y="-6" width={US_MAP_WIDTH + 20} height={US_MAP_HEIGHT + 12} fill="url(#states-grid)" aria-hidden="true" />
          <g className="states-ocean-annotations" aria-hidden="true">
            <text className="states-pacific" x="32" y="303">PACIFIC</text>
            <text className="states-pacific" x="32" y="320">OCEAN</text>
            <text textAnchor="end" x="944" y="371">ATLANTIC</text>
            <text textAnchor="end" x="944" y="390">OCEAN</text>
            <path d="M 294 600 L 294 481 L 445 481" />
            <path d="M 21 600 H 445" />
          </g>
          {PLACES.map((state) => {
            const isVisited = visited.has(state.id);
            const isHighlighted = highlighted.has(state.id);
            return (
              <g
                key={state.id}
                className={`states-shape${isVisited ? ' is-visited' : ''}${isHighlighted ? '' : ' is-muted'}`}
                role="button"
                tabIndex={isHighlighted ? (active === state.id ? 0 : -1) : undefined}
                aria-disabled={!isHighlighted || undefined}
                aria-pressed={selectedId === state.id}
                aria-label={label(state, isVisited)}
                onClick={() => { if (isHighlighted) onSelect(state.id); }}
                onKeyDown={(event) => { if (isHighlighted) navigate(event, state); }}
                onPointerEnter={(event) => { if (isHighlighted && event.pointerType === 'mouse') setHovered(state.id); }}
                onPointerDown={() => setMapFocus('')}
                onPointerLeave={() => setHovered('')}
                onFocus={(event) => setMapFocus(event.currentTarget.matches(':focus-visible') ? state.id : '')}
                onBlur={() => setMapFocus('')}
                ref={(node) => {
                  if (node) mapTargets.current.set(state.id, node);
                  else mapTargets.current.delete(state.id);
                }}
              >
                {state.abbr === 'HI' && (
                  <rect x={state.center[0] - 55} y={state.center[1] - 35} width={110} height={70} fill="transparent" stroke="none" />
                )}
                <path d={state.outline} />
              </g>
            );
          })}
          <g className="states-overlay" aria-hidden="true">
            {PLACES.filter(({ id }) => id === selectedId || id === preview || id === active).map((state) => (
              <g key={state.id}>
                <path d={state.outline} className="states-outline-keyline" />
                <path d={state.outline} className={state.id === selectedId ? 'states-selected-outline' : 'states-hover-outline'} />
                {state.id === mapFocus && <path d={state.outline} className="states-focus-outline" />}
              </g>
            ))}
            {PLACES.filter(({ abbr }) => !SMALL.has(abbr)).map((state) => (
              <text key={state.id} className={`states-map-label${visited.has(state.id) && state.abbr !== 'HI' ? ' is-visited' : ''}${highlighted.has(state.id) ? '' : ' is-muted'}`}
                x={state.center[0]} y={state.center[1] + 5} textAnchor="middle">{state.abbr}</text>
            ))}
          </g>
        </svg>
        <span className="states-compass" aria-hidden="true">N<Compass size={20} strokeWidth={1.4}/></span>
      </div>
      <div className="states-atlantic" role="group" aria-label="Small Northeast and Atlantic states on the map">
        <span>ATLANTIC KEY</span>
        {smallPlaces.map((state) => (
          <button key={state.id} type="button" aria-label={`${state.abbr}: ${label(state, visited.has(state.id))}`} disabled={!highlighted.has(state.id)}
            aria-pressed={selectedId === state.id} className={visited.has(state.id) ? 'is-visited' : ''}
            onClick={() => onSelect(state.id)}>{state.abbr}</button>
        ))}
      </div>
      <figcaption className="states-map-caption" id="states-map-caption">
        <div aria-label="Map legend"><span className="states-swatch is-visited" /> Visited <span className="states-swatch" /> Not visited <span className="states-swatch is-selected" /> Selected</div>
        <span id="states-map-help">{highlighted.size < PLACES.length ? 'Dimmed places are outside these filters.' : 'Select a place. Arrow keys move on the map.'}</span>
      </figcaption>
    </figure>
  );
}
