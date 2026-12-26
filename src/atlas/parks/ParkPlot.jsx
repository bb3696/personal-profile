import { useId, useMemo, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import topology from '../data/states-10m.json';
import { HEIGHT, WIDTH, layoutParkMarkers, makeParkGeometry } from './parkMapLayout';

const { domesticPaths, insetEntries, resolvedMarkers } = makeParkGeometry(topology);

function clampCenter(value, size, zoom) {
  const half = size / (2 * zoom);
  return Math.max(half, Math.min(size - half, value ?? size / 2));
}

export default function ParkPlot({ parks, selectedName, visited, onSelect, zoom, setZoom }) {
  const gridId = useId();
  const refs = useRef({});
  const [activeName, setActiveName] = useState(null);
  const [hoveredName, setHoveredName] = useState(null);
  const drag = useRef(null);
  const [pan, setPan] = useState(null);
  const markerScale = Math.sqrt(zoom);
  const positions = useMemo(() => layoutParkMarkers(resolvedMarkers, markerScale), [markerScale]);
  const visibleParks = parks.filter(({ name }) => resolvedMarkers.has(name));
  const focusableName = visibleParks.some(({ name }) => name === activeName) ? activeName
    : visibleParks.some(({ name }) => name === selectedName) ? selectedName : visibleParks[0]?.name;
  const captionName = visibleParks.some(({ name }) => name === hoveredName) ? hoveredName : focusableName;
  const anchor = pan ?? positions.get(focusableName);
  const x = clampCenter(anchor?.x, WIDTH, zoom);
  const y = clampCenter(anchor?.y, HEIGHT, zoom);

  function startDrag(event) {
    if (zoom === 1 || !event.isPrimary || event.button !== 0) return;
    const scale = WIDTH / event.currentTarget.getBoundingClientRect().width / zoom;
    drag.current = { id: event.pointerId, left: event.clientX, top: event.clientY, x, y, scale };
  }

  function moveDrag(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId || !(event.buttons & 1)) return;
    const dx = event.clientX - start.left;
    const dy = event.clientY - start.top;
    // Only capture drags. Taps and small movements should still select a marker.
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      if (Math.hypot(dx, dy) < 5) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      setHoveredName(null);
    }
    setPan({ x: start.x - dx * start.scale, y: start.y - dy * start.scale });
  }

  function endDrag(event) {
    if (drag.current?.id === event.pointerId) drag.current = null;
  }

  function changeZoom(value) {
    if (value === 1 || zoom === 1) setPan(null);
    setZoom(value);
  }

  function selectMarker(name) {
    setPan(null);
    onSelect(name);
  }

  function handleMarkerKey(event, parkName) {
    setHoveredName(null);
    const direction = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      selectMarker(parkName);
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
      <div className="park-plot-label">
        <span>{zoom > 1 ? 'Drag to pan' : <>FIG. 01<span className="park-plot-title"> / PARK DISTRIBUTION</span></>}</span>
        <span className="park-plot-selection" aria-hidden="true">
          {captionName ? <><strong>{captionName}</strong> · {visited.has(captionName) ? 'Logged' : 'Not logged'}</> : 'No matching parks'}
        </span>
        <span className="sr-only" aria-live="polite">{selectedName ? `Selected: ${selectedName}` : 'No matching parks'}</span>
      </div>
      <svg className={`park-map-svg${zoom > 1 ? ' is-zoomed' : ''}`} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag}
        aria-label="National park locations. Arrow through markers and press Enter to select a park.">
        <defs>
          <pattern id={gridId} width="36" height="36" patternUnits="userSpaceOnUse"><path d="M 36 0 L 0 0 0 36" className="park-map-grid" /></pattern>
        </defs>
        <rect width={WIDTH} height={HEIGHT} fill={`url(#${gridId})`} aria-hidden="true" />
        <g className="park-map-world" style={{ transform: `matrix(${zoom}, 0, 0, ${zoom}, ${WIDTH / 2 - zoom * x}, ${HEIGHT / 2 - zoom * y})` }}>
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
          {visibleParks.map(({ name }) => {
            const { x, y, radius } = positions.get(name);
            const isSelected = selectedName === name;
            const isVisited = visited.has(name);
            return (
              <g key={name} ref={(element) => { refs.current[name] = element; }}
                transform={`translate(${x} ${y})`}
                className={`park-map-point${isSelected ? ' is-selected' : ''}${isVisited ? ' is-visited' : ''}`}
                role="button"
                tabIndex={focusableName === name ? 0 : -1}
                aria-label={`${name}, ${isVisited ? 'visited' : 'unvisited'}`}
                aria-pressed={isSelected}
                onClick={() => selectMarker(name)}
                onKeyDown={(event) => handleMarkerKey(event, name)}
                onFocus={event => {
                  if (event.currentTarget.matches(':focus-visible')) {
                    setActiveName(name);
                    setPan(null);
                  }
                }}
                onBlur={() => setActiveName(null)}
                onPointerEnter={event => { if (event.pointerType === 'mouse') setHoveredName(name); }}
                onPointerLeave={() => setHoveredName(null)}
              >
                <g transform={`scale(${1 / markerScale})`} aria-hidden="true">
                  <circle className="park-map-hit" r={radius} />
                  {isSelected && <circle className="park-map-halo" r={9} />}
                  <circle className="park-map-focus" r={11} />
                  {isVisited
                    ? <path d="M0 -5 L5 0 0 5 -5 0 Z" className="park-map-dot" />
                    : <circle className="park-map-dot" r={4.5} />}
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
          <button type="button" title="Zoom in" aria-label="Zoom in" disabled={zoom >= 2.4} onClick={() => changeZoom(zoom > 1 ? 2.4 : 1.6)}><Plus size={16} aria-hidden="true" /></button>
          <button type="button" title="Zoom out" aria-label="Zoom out" disabled={zoom === 1} onClick={() => changeZoom(zoom > 1.6 ? 1.6 : 1)}><Minus size={16} aria-hidden="true" /></button>
          <button type="button" title="Reset view" aria-label="Reset map view" disabled={zoom === 1} onClick={() => changeZoom(1)}><RotateCcw size={14} aria-hidden="true" /></button>
        </div>
      </div>
      <p className="sr-only">Park markers show approximate reference locations, not park boundaries. Alaska, Hawai‘i, American Samoa and the U.S. Virgin Islands are shown as insets, not at a common scale.</p>
    </div>
  );
}
