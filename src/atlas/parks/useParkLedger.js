import { useEffect, useState } from 'react';
import { DEFAULT_VISITED, PARK_NAMES } from '../../data/parkList.js';
import { hasUnsavedChanges, readStorageItem, writeStorageItem } from '../../utils/storage.js';

const LEDGER_FLAG = 'parks-ledger-personal-v1';
const visitKey = (name) => `visited_${name}`;
const published = new Set(DEFAULT_VISITED);

function readLedger() {
  const entries = PARK_NAMES.map(name => [name, readStorageItem(visitKey(name))]);
  const established = readStorageItem(LEDGER_FLAG) === 'true'
    || entries.some(([, value]) => value === 'true' || value === 'false');
  return {
    established,
    visits: new Set(entries.filter(([, value]) => value === 'true').map(([name]) => name)),
    persisted: !hasUnsavedChanges(LEDGER_FLAG) && !PARK_NAMES.some(name => hasUnsavedChanges(visitKey(name))),
  };
}

export default function useParkLedger() {
  const [ledger, setLedger] = useState(readLedger);
  const [preview, setPreview] = useState(!ledger.established);
  const [previous, setPrevious] = useState(null);

  useEffect(() => {
    function sync(event) {
      if (event.key === null || event.key === LEDGER_FLAG || event.key.startsWith('visited_')) {
        setLedger(readLedger());
        setPrevious(null);
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function commit(next, allowUndo = false) {
    setPrevious(allowUndo ? ledger.visits : null);
    for (const name of PARK_NAMES) {
      if (next.has(name) !== ledger.visits.has(name)) {
        writeStorageItem(visitKey(name), String(next.has(name)));
      }
    }
    writeStorageItem(LEDGER_FLAG, 'true');
    setLedger(readLedger());
    setPreview(false);
  }

  function toggle(name) {
    if (preview || !PARK_NAMES.includes(name)) return;
    const next = new Set(ledger.visits);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    commit(next);
  }

  return {
    visited: preview ? published : ledger.visits,
    persisted: ledger.persisted,
    isPreview: preview,
    setPreview,
    toggle,
    addTony: () => commit(new Set([...ledger.visits, ...published]), true),
    clear: () => commit(new Set(), true),
    undo: previous ? () => commit(previous) : null,
  };
}
