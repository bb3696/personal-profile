export default function LogViews({ preview, onChange, unsaved }) {
  return (
    <div className="log-views">
      <div role="group" aria-label="Travel log view">
        <button type="button" aria-pressed={preview} onClick={() => { if (!preview) onChange(true); }}>Tony’s log</button>
        <button type="button" aria-pressed={!preview} onClick={() => { if (preview) onChange(false); }}>My log</button>
      </div>
      {preview ? <span>Switch to My log to track your own visits.</span>
        : unsaved ? <span role="alert">Storage unavailable. Changes will be lost on refresh.</span>
          : <span>Your visits are saved in this browser.</span>}
    </div>
  );
}
