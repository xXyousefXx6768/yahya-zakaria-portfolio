import React, {useEffect, useRef} from 'react';

export default function BrandSymbol({kind}) {
  const ref = useRef(null);
  useEffect(() => {
    if (navigator.connection?.saveData) return;
    let disposed = false;
    let cleanup;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import('./brandSymbolScene').then(({mountBrandSymbol}) => {
        if (!disposed) cleanup = mountBrandSymbol(ref.current, kind);
      }).catch(() => {});
    }, {rootMargin: '200px'});
    observer.observe(ref.current);
    return () => {
      disposed = true;
      observer.disconnect();
      cleanup?.();
    };
  }, [kind]);

  return <div className="brand-symbol" aria-hidden="true" ref={ref}>
    <canvas width="272" height="162"/>
  </div>;
}
