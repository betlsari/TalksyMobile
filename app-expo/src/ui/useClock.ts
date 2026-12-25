import { useEffect, useRef, useState } from 'react';

/** Geçen süre (saniye). total dolunca onDone bir kez çağrılır. frozen verilirse sayaç durur. */
export function useClock(total: number, onDone: () => void, frozen?: number) {
  const [elapsed, setElapsed] = useState(frozen === undefined ? 0 : total - frozen);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    if (frozen !== undefined) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const t = Math.min(total, (Date.now() - start) / 1000);
      setElapsed(t);
      if (t >= total) {
        clearInterval(timer);
        done.current();
      }
    }, 33);
    return () => clearInterval(timer);
  }, [total, frozen]);
  return elapsed;
}
