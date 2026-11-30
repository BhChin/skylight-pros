'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from '@/lib/gsap';

type Ctx = { done: boolean; complete: () => void; onComplete: (cb: () => void) => () => void };
const PreloaderCtx = createContext<Ctx>({ done: true, complete: () => {}, onComplete: () => () => {} });

import { SESSION_KEY } from '@/lib/preloader-key';
export { SESSION_KEY };

export function PreloaderProvider({ children }: { children: React.ReactNode }) {
  const [done, setDone] = useState(false);
  const listeners = useRef(new Set<() => void>());

  const complete = useCallback(() => {
    setDone(true);
    listeners.current.forEach((cb) => cb());
    listeners.current.clear();
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  const onComplete = useCallback(
    (cb: () => void) => {
      if (done) {
        cb();
        return () => {};
      }
      listeners.current.add(cb);
      return () => listeners.current.delete(cb);
    },
    [done],
  );

  // Session already saw the preloader → done immediately (client navigations never re-run it)
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY)) complete();
    } catch {
      complete();
    }
  }, [complete]);

  return <PreloaderCtx.Provider value={{ done, complete, onComplete }}>{children}</PreloaderCtx.Provider>;
}

export const usePreloader = () => useContext(PreloaderCtx);
