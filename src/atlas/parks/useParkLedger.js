import { useState } from 'react';
import { DEFAULT_VISITED, PARK_NAMES } from '../../data/parkList.js';
import { readStorageItem, removeStorageItem, writeStorageItem } from '../../utils/storage.js';

const LEDGER_FLAG = 'parks-ledger-personal-v1';
const visitKey = (name) => `visited_${name}`;

function readLedger() {
  const established = readStorageItem(LEDGER_FLAG) === 'true';
  const entries = PARK_NAMES.map((name) => [name, readStorageItem(visitKey(name))]);
  if (!established && entries.every(([, value]) => value !== 'true' && value !== 'false')) {
    return { isPreview: true, visited: new Set(DEFAULT_VISITED), persisted: true };
  }
  return { isPreview: false, visited: new Set(entries.filter(([, value]) => value === 'true').map(([name]) => name)), persisted: true };
}

export default function useParkLedger() {
  const [ledger, setLedger] = useState(readLedger);

  function commit(next, keys, clear = false) {
    let persisted = true;
    for (const name of keys) {
      const saved = clear ? removeStorageItem(visitKey(name)) : writeStorageItem(visitKey(name), String(next.has(name)));
      persisted = persisted && saved;
    }
    const addedMarker = writeStorageItem(LEDGER_FLAG, 'true');
    setLedger({ isPreview: false, visited: next, persisted: persisted && addedMarker });
  }

  function toggle(name) {
    if (!PARK_NAMES.includes(name)) return;
    const next = new Set(ledger.visited);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    commit(next, ledger.isPreview ? new Set([...next, name]) : [name]);
  }

  function addTony() {
    commit(new Set([...ledger.visited, ...DEFAULT_VISITED]), DEFAULT_VISITED);
  }

  function clear() {
    commit(new Set(), PARK_NAMES, true);
  }

  return { ...ledger, toggle, addTony, clear };
}
