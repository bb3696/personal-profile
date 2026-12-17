import { useEffect, useState } from 'react';
import { atlasStateId, TONY_STATE_IDS, VISITED_STATES_KEY } from './stateAtlasData.js';

function decode(raw) {
  if (raw == null) return { ids: TONY_STATE_IDS, damaged: false, preview: true };
  try {
    const decoded = JSON.parse(raw);
    if (Array.isArray(decoded)) return { ids: decoded, damaged: false };
  } catch {
    // A malformed existing value is not the same as an empty log.
  }
  return { ids: [], damaged: true };
}

function read() {
  try {
    return decode(window.localStorage.getItem(VISITED_STATES_KEY));
  } catch {
    return { ids: TONY_STATE_IDS, damaged: false, preview: true, unsaved: true };
  }
}

export function useAtlasStateLog() {
  const [log, setLog] = useState(read);

  useEffect(() => {
    function receiveChange(event) {
      if (event.key === VISITED_STATES_KEY) setLog(decode(event.newValue));
      else if (event.key === null) setLog(read());
    }
    window.addEventListener('storage', receiveChange);
    return () => window.removeEventListener('storage', receiveChange);
  }, []);

  function save(ids) {
    let unsaved = false;
    try {
      window.localStorage.setItem(VISITED_STATES_KEY, JSON.stringify(ids));
    } catch {
      unsaved = true;
    }
    setLog({ ids, damaged: false, unsaved });
  }

  function toggle(id) {
    if (log.damaged) return;
    const known = log.ids.some((value) => atlasStateId(value) === id);
    save(known ? log.ids.filter((value) => atlasStateId(value) !== id) : [...log.ids, id]);
  }

  function togglePreset() {
    if (log.damaged) return;
    const ids = new Set(log.ids.map(atlasStateId));
    const presetComplete = TONY_STATE_IDS.every((id) => ids.has(id));
    if (presetComplete) {
      const preset = new Set(TONY_STATE_IDS);
      save(log.ids.filter((value) => !preset.has(atlasStateId(value))));
    } else {
      save([...log.ids, ...TONY_STATE_IDS.filter((id) => !ids.has(id))]);
    }
  }

  return { ...log, toggle, togglePreset, clear: () => save([]) };
}
