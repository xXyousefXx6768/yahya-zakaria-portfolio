import {useLayoutEffect} from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

let activeLenis;

export function goToPosition(target, options = {}) {
  if (activeLenis) activeLenis.scrollTo(target, {force: true, ...options});
  else if (typeof target === 'number') window.scrollTo({top: target, behavior: 'instant'});
  else target?.scrollIntoView({block: 'start', behavior: 'instant'});
}

export function useSmoothScroll() {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({autoRaf: false, smoothWheel: true, syncTouch: false, lerp: .085, wheelMultiplier: .9,
        prevent: element => Boolean(element.closest('dialog, .mobile-menu'))});
      activeLenis = lenis;
      const tick = seconds => lenis.raf(seconds * 1000);
      const update = () => ScrollTrigger.update();
      const observer = new MutationObserver(() => {
        const locked = document.body.style.overflow === 'hidden' || document.querySelector('dialog[open]');
        if (locked) lenis.stop();
        else lenis.start();
      });
      observer.observe(document.body, {attributes: true, attributeFilter: ['style']});
      document.querySelectorAll('dialog').forEach(dialog => observer.observe(dialog, {attributes: true, attributeFilter: ['open']}));
      lenis.on('scroll', update);
      gsap.ticker.add(tick);

      function navigate(event) {
        if ((event.key !== 'PageDown' && event.key !== 'PageUp') || event.ctrlKey || event.metaKey ||
          event.target.closest?.('button, input, textarea, select, [contenteditable]') || lenis.isStopped) return;
        const sections = [...document.querySelectorAll('main > .hero, main > .section, footer')];
        if (sections.length < 2) return;
        const offset = event.key === 'PageDown' ? 1 : -1;
        const position = lenis.scroll;
        const stops = sections.map(section => section.getBoundingClientRect().top + window.scrollY);
        const inReadingRange = stops.some((stop, index) => position > stop + 55 &&
          position + window.innerHeight < (stops[index + 1] ?? lenis.limit) - 30);
        if (inReadingRange) return;
        const target = offset > 0 ? stops.find(stop => stop > position + 36) : stops.findLast(stop => stop < position - 36);
        if (target === undefined) return;
        event.preventDefault();
        lenis.scrollTo(target, {duration: .94, easing: gsap.parseEase('power3.inOut')});
      }

      document.addEventListener('keydown', navigate);
      return () => {
        document.removeEventListener('keydown', navigate);
        observer.disconnect();
        gsap.ticker.remove(tick);
        activeLenis = undefined;
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, []);
}
