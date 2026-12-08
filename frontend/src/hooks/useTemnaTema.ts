import { useSyncExternalStore } from 'react';

const POIZVEDBA = '(prefers-color-scheme: dark)';

const naroci = (obvesti: () => void) => {
  const mq = window.matchMedia(POIZVEDBA);
  mq.addEventListener('change', obvesti);
  return () => mq.removeEventListener('change', obvesti);
};

/** Ali je v sistemu izbrana temna tema; ob spremembi se komponenta ponovno izriše. */
export const useTemnaTema = () =>
  useSyncExternalStore(naroci, () => window.matchMedia(POIZVEDBA).matches, () => false);
