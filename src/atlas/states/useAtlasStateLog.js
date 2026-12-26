import { useEffect, useState } from 'react';
import { atlasStateId, changeLegacyStateIds, TONY_STATE_IDS, VISITED_STATES_KEY } from './stateAtlasData.js';
import { hasUnsavedChanges, readStorageItem, writeStorageItem } from '../../utils/storage.js';

function read() {
  const raw = readStorageItem(VISITED_STATES_KEY);
  if (raw == null) return { ids: [], established: false };
  try {
    const ids = JSON.parse(raw);
    if (Array.isArray(ids)) return { ids, established: true };
  } catch {
    // Preserve damaged data until the visitor explicitly confirms a reset.
  }
  return { ids: [], established: true, damaged: true };
}

export function useAtlasStateLog() {
  const [log, setLog] = useState(read);
  const [preview, setPreview] = useState(!log.established);
  const [previous, setPrevious] = useState(null);

  useEffect(() => {
    function receiveChange(event) {
      if (event.key === VISITED_STATES_KEY || event.key === null) {
        setLog(read());
        setPrevious(null);
      }
    }
    window.addEventListener('storage', receiveChange);
    return () => window.removeEventListener('storage', receiveChange);
  }, []);

  function save(ids, allowUndo = false) {
    setPrevious(allowUndo && !log.damaged ? log.ids : null);
    writeStorageItem(VISITED_STATES_KEY, JSON.stringify(ids));
    setLog({ ids, established: true });
    setPreview(false);
  }

  function toggle(id) {
    if (preview || log.damaged) return;
    const known = log.ids.some(value => atlasStateId(value) === id);
    save(changeLegacyStateIds(log.ids, id, !known));
  }

  function addTony() {
    if (log.damaged) return;
    const ids = new Set(log.ids.map(atlasStateId));
    save([...log.ids, ...TONY_STATE_IDS.filter(id => !ids.has(id))], true);
  }

  return {
    ids: preview ? TONY_STATE_IDS : log.ids,
    damaged: log.damaged,
    unsaved: hasUnsavedChanges(VISITED_STATES_KEY),
    preview,
    setPreview,
    toggle,
    addTony,
    clear: () => save([], true),
    undo: previous ? () => save(previous) : null,
  };
}
