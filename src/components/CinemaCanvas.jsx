import React, {lazy, Suspense, useEffect, useRef, useState} from 'react';

const Scene = lazy(() => import('./ThreeScene'));

export default function CinemaCanvas({kind = 'planet'}) {
  const canvas = useRef(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    let job;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      job = window.requestIdleCallback
        ? window.requestIdleCallback(() => setMounted(true), {timeout: 400})
        : window.setTimeout(() => setMounted(true), 0);
    }, {rootMargin: '220px'});
    observer.observe(canvas.current);
    return () => {
      observer.disconnect();
      if (job !== undefined) {
        if (window.cancelIdleCallback) window.cancelIdleCallback(job);
        else clearTimeout(job);
      }
    };
  }, []);

  return <div className={`cinema-canvas cinema-canvas--${kind}`} aria-hidden="true" ref={canvas}>
    <div className="cinema-fallback"/>
    {mounted && <Suspense fallback={null}><Scene kind={kind}/></Suspense>}
  </div>;
}
