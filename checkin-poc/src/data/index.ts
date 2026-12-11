import { useSyncExternalStore } from 'react';
import type { DataStore } from './dataStore';
import { LocalStorageDataStore, MemoryStorage, type KeyValueStorage } from './localStorageStore';

function browserStorage(): KeyValueStorage {
  try {
    const probe = '__checkin_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    // Private mode or blocked storage: the demo still runs, it just won't persist.
    return new MemoryStorage();
  }
}

/** The app's single data-access instance. Swap this line to change backends. */
export const store: DataStore = new LocalStorageDataStore(browserStorage());

const subscribe = (cb: () => void) => store.subscribe(cb);
const getVersion = () => store.getVersion();

/** Returns the store and re-renders the caller whenever data changes. */
export function useStore(): DataStore {
  useSyncExternalStore(subscribe, getVersion);
  return store;
}
