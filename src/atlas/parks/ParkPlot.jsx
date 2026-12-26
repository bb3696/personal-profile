import { useId, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import topology from '../data/states-10m.json';
import { HEIGHT, WIDTH, makeParkGeometry } from './parkMapLayout';

const { domesticPaths, insetEntries, resolvedMarkers } = makeParkGeometry(topology);

function makeTransform(zoom, focal) {
  if (zoom === 1) return 'matrix(1, 0, 0, 1, 0, 0)';
  const x = Math.max(WIDTH * (1 - zoom), Math.min(0, WIDTH / 2 - zoom * (focal?.x ?? WIDTH / 2)));
  const y = Math.max(HEIGHT * (1 - zoom), Math.min(0, HEIGHT / 2 - zoom * (focal?.y ?? HEIGHT / 2)));
  return `matrix(${zoom}, 0, 0, ${zoom}, ${x}, ${y})`;
}

export default function ParkPlot({ parks, selectedName, visited, onSelect, zoom, setZoom }) {
  const gridId = useId();
  const refs = useRef({});
  const [activeName, setActiveName] = useState(null);
  const [hoveredName, setHoveredName] = useState(null);
  const visibleParks = parks.filter(({ name }) => resolvedMarkers.has(name));
  const focusableName = visibleParks.some(({ name }) => name === activeName) ? activeName
    : visibleParks.some(({ name }) => name === selectedName) ? selectedName : visibleParks[0]?.name;
  const captionName = visibleParks.some(({ name }) => name === hoveredName) ? hoveredName : selectedName;
  const anchor = resolvedMarkers.get(activeName || selectedName);
  const markers = [...visibleParks].sort((a, b) => Number(a.name === captionName) - Number(b.name === captionName));

  function handleMarkerKey(event, parkName) {
    const direction = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      onSelect(parkName);
    } else if (event.key in direction || event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const from = visibleParks.findIndex(({ name }) => name === parkName);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? visibleParks.length - 1 :
        (from + direction[event.key] + visibleParks.length) % visibleParks.length;
      const nextName = visibleParks[next]?.name;
      refs.current[nextName]?.focus();
    }
  }

  return (
    <div className="park-plot">
      <div className="park-plot-label"><span>FIG. 01 / PARK DISTRIBUTION</span><span className="park-plot-selection" aria-live="polite">{selectedName ? `Selected: ${selectedName}` : 'No matching parks'}</span></div>
      <svg className="park-map-svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-label="National park locations. Arrow through markers and press Enter to select a park.">
        <defs>
          <pattern id={gridId} width="36" height="36" patternUnits="userSpaceOnUse"><path d="M 36 0 L 0 0 0 36" className="park-map-grid" /></pattern>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill={`url(#${gridId})`} aria-hidden="true" />
        <g className="park-map-world" style={{ transform: makeTransform(zoom, anchor) }}>
          <g aria-hidden="true">
            {domesticPaths.map(([id, path]) => <path key={id} d={path} className="park-map-state"/>)}
            {insetEntries.map((inset) => (
              <g key={inset.id}>
                <rect className="park-map-inset" x={inset.x} y={inset.y} width={inset.w} height={inset.h} />
                {inset.path && <path d={inset.path} className="park-map-state" />}
                <text x={inset.x + inset.w / 2} y={inset.y + inset.h - 6} className="park-map-inset-label" textAnchor="middle">{inset.name}</text>
              </g>
            ))}
            <text x="106" y="471" className="park-map-inset-label" textAnchor="middle">Alaska</text>
            <text x="294" y="481" className="park-map-inset-label" textAnchor="middle">Hawai‘i</text>
          </g>
          {markers.map(({ name }) => {
            const { x, y } = resolvedMarkers.get(name);
            const isSelected = selectedName === name;
            const isVisited = visited.has(name);
            const showLabel = captionName === name;
            return (
              <g key={name} ref={(element) => { refs.current[name] = element; }}
                transform={`translate(${x} ${y})`}
                className={`park-map-point${isSelected ? ' is-selected' : ''}${isVisited ? ' is-visited' : ''}`}
                role="button"
                tabIndex={focusableName === name ? 0 : -1}
                aria-label={`${name}, ${isVisited ? 'visited' : 'unvisited'}`}
                aria-pressed={isSelected}
                onClick={() => onSelect(name)}
                onKeyDown={(event) => handleMarkerKey(event, name)}
                onFocus={() => { setActiveName(name); setHoveredName(name); }}
                onBlur={() => { setActiveName(null); setHoveredName(null); }}
                onPointerEnter={() => setHoveredName(name)}
                onPointerLeave={() => setHoveredName(null)}
              >
                <title>{name}</title>
                <g transform={`scale(${1 / zoom})`} aria-hidden="true">
                  <circle className="park-map-hit" r={14} />
                  {isSelected && <circle className="park-map-halo" r={10} />}
                  {isVisited
                    ? <path d="M0 -5 L5 0 0 5 -5 0 Z" className="park-map-dot" />
                    : <circle className="park-map-dot" r={4.5} />}
                  {showLabel && <text className="park-map-tooltip" x={x > WIDTH * 0.65 ? '-10' : '10'} y="-9" textAnchor={x > WIDTH * 0.65 ? 'end' : 'start'}>{name}</text>}
                </g>
              </g>
            );
          })}
        </g>
      </svg>
      <div className="park-plot-footer">
        <div className="park-plot-legend" aria-label="Map legend">
          <span><i className="park-legend-visited" /> Logged</span>
          <span><i className="park-legend-open" /> Not logged</span>
        </div>
        <div className="park-plot-zoom" role="group" aria-label="Map zoom">
          <button type="button" title="Zoom in" aria-label="Zoom in" disabled={zoom >= 2.4} onClick={() => setZoom(zoom > 1 ? 2.4 : 1.6)}><Plus size={16} aria-hidden="true" /></button>
          <button type="button" title="Zoom out" aria-label="Zoom out" disabled={zoom === 1} onClick={() => setZoom(zoom > 1.6 ? 1.6 : 1)}><Minus size={16} aria-hidden="true" /></button>
          <button type="button" title="Reset view" aria-label="Reset map view" disabled={zoom === 1} onClick={() => setZoom(1)}><RotateCcw size={14} aria-hidden="true" /></button>
        </div>
      </div>
      <p className="sr-only">Park markers show approximate reference locations, not park boundaries. Alaska, Hawai‘i, American Samoa and the U.S. Virgin Islands are shown as insets, not at a common scale.</p>
    </div>
  );
}
