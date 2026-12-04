import {useLayoutEffect} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function animateHero(root) {
  if (!root.querySelector('.hero')) return;
  gsap.timeline({defaults: {ease: 'power3.out'}})
    .fromTo('.hero-atmosphere', {opacity: 0, scale: 1.07}, {opacity: 1, scale: 1, duration: .86}, 0)
    .fromTo('.hero .cinema-canvas', {opacity: 0, scale: 1.06}, {opacity: 1, scale: 1, duration: 1.15}, .12)
    .fromTo('.hero-portrait-reveal', {clipPath: 'inset(0 0 100% 0)', opacity: 0},
      {clipPath: 'inset(0 0 0% 0)', opacity: 1, duration: 1.04, ease: 'expo.inOut', clearProps: 'clipPath,opacity'}, .36)
    .fromTo('.hero-portrait', {scale: 1.055, y: 17}, {scale: 1, y: 0, duration: 1.42}, .42)
    .fromTo('.hero-intro', {clipPath: 'inset(100% 0 0 0)'}, {clipPath: 'inset(0 0 0% 0)', duration: .55}, .49)
    .fromTo('.hero-title-line > span', {yPercent: 108, skewY: 6},
      {yPercent: 0, skewY: 0, duration: 1, stagger: .13, ease: 'expo.out'}, .63)
    .fromTo('.hero-tag', {clipPath: 'inset(0 100% 0 0)'}, {clipPath: 'inset(0 0% 0 0)', duration: .76}, 1.03)
    .fromTo('.hero-action,.hero-cross', {opacity: 0, y: 12}, {opacity: 1, y: 0, duration: .55, stagger: .09}, 1.21);
}

const text = 'h1,h2,h3,h4,.eyebrow,.muted,figcaption,legend,.hero-tag,.text-link,.footer-main > span:first-child,.footer-bottom nav a,.social-name';
const candidates = text + ',[data-reveal],[data-stagger] > *, .film-main, .film-next, .filter-button';
const directions = [
  ['inset(100% 0 0 0)', 'inset(0% 0 0 0)'],
  ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'],
  ['polygon(0% 100%,100% 100%,100% 100%,0% 100%)', 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)'],
  ['inset(0 50% 0 50%)', 'inset(0 0% 0 0%)'],
];

function targets(root) {
  return [...root.querySelectorAll(candidates)].filter(element => {
    if (element.closest('.hero, .site-header, .media-dialog') || element.matches('.eyebrow[aria-live]')) return false;
    if (element.matches(text)) return !element.parentElement?.closest(text);
    return !element.querySelector(text) || element.matches('.film-main,.film-next,.collection-frame,.gallery-item');
  });
}

export function useMotion(ref, route, enabled) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !enabled) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => animateHero(root), root);
      const visited = new WeakSet();
      const tracked = new Map();
      const queue = new Set();
      let frame;
      let disposed = false;

      function show(element, tween, alreadyPast) {
        visited.add(element);
        queue.delete(element);
        observer.unobserve(element);
        if (alreadyPast) {
          tween.progress(1);
          return;
        }
        const image = element.querySelector('img');
        if (image && !image.complete && element.closest('[data-route="home"]')) {
          const graphic = image.decode?.().catch(() => {});
          Promise.race([graphic, new Promise(resolve => setTimeout(resolve, 260))])
            .then(() => { if (!disposed && element.isConnected) tween.play(); });
        } else {
          tween.play();
        }
      }

      function check() {
        frame = undefined;
        const bottom = window.innerHeight;
        for (const element of queue) {
          const tween = tracked.get(element);
          if (!tween || !element.isConnected) {
            queue.delete(element);
            continue;
          }
          const rect = element.getBoundingClientRect();
          const opening = Math.min(bottom, rect.bottom) - Math.max(0, rect.top);
          const fits = rect.height > 0 && opening >= Math.min(rect.height, bottom) - 3;
          const passed = rect.top < 0 && rect.bottom < Math.min(rect.height, bottom) - 3;
          if (fits || passed) show(element, tween, passed && !fits);
        }
      }

      function requestCheck() {
        if (frame === undefined) frame = requestAnimationFrame(check);
      }

      const observer = new IntersectionObserver(entries => {
        entries.forEach(({target, isIntersecting}) => {
          if (isIntersecting) queue.add(target);
          else {
            const tween = tracked.get(target);
            if (tween && target.getBoundingClientRect().bottom < 0) show(target, tween, true);
            queue.delete(target);
          }
        });
        requestCheck();
      });

      function register() {
        for (const [element, tween] of tracked) {
          if (!root.contains(element)) {
            observer.unobserve(element);
            tween.kill();
            tracked.delete(element);
            queue.delete(element);
          }
        }
        targets(root).forEach((element, index) => {
          if (visited.has(element) || tracked.has(element)) return;
          const homePhoto = element.matches('.collection-frame, .gallery-item') && element.closest('[data-route="home"]');
          const isText = element.matches(text);
          const [start, end] = directions[(index + (homePhoto ? 1 : 0)) % directions.length];
          const tween = isText || homePhoto
            ? gsap.fromTo(element, {clipPath: start}, {clipPath: end, immediateRender: true, paused: true, duration: .69,
              delay: Math.min(index % 3 * .062, .13), ease: 'power4.out', clearProps: 'clipPath'})
            : gsap.fromTo(element, {opacity: 0, y: 16}, {opacity: 1, y: 0, paused: true, immediateRender: true,
              duration: .66, delay: index % 3 * .047, ease: 'power3.out', clearProps: 'opacity,transform'});
          tracked.set(element, tween);
          observer.observe(element);
          const rect = element.getBoundingClientRect();
          if (rect.bottom < 0) show(element, tween, true);
        });
      }

      function onFocus(event) {
        for (const [element, tween] of tracked) {
          if (!visited.has(element) && element.contains(event.target)) show(element, tween, true);
        }
      }

      register();
      const mutations = new MutationObserver(records => {
        if (records.some(record => [...record.addedNodes, ...record.removedNodes].some(node => node.nodeType === 1))) register();
      });
      mutations.observe(root, {childList: true, subtree: true});
      window.addEventListener('scroll', requestCheck, {passive: true});
      window.addEventListener('resize', requestCheck, {passive: true});
      root.addEventListener('focusin', onFocus);
      return () => {
        disposed = true;
        if (frame !== undefined) cancelAnimationFrame(frame);
        mutations.disconnect();
        observer.disconnect();
        window.removeEventListener('scroll', requestCheck);
        window.removeEventListener('resize', requestCheck);
        root.removeEventListener('focusin', onFocus);
        tracked.forEach(animation => animation.revert());
        context.revert();
      };
    });
    return () => media.revert();
  }, [ref, route, enabled]);
}

export function useHoverMotion(ref) {
  useLayoutEffect(() => {
    const root = ref.current;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const animations = new Map();
      const targetOf = node => node instanceof Element ? node.closest('a, button') : null;
      const attachFill = element => {
        if (!element.matches('button:not(.media-tile):not(.text-link), a.round')) return null;
        const fill = document.createElement('span');
        fill.className = 'gsap-button-fill';
        fill.setAttribute('aria-hidden', 'true');
        element.prepend(fill);
        return fill;
      };

      function build(element) {
        const fill = attachFill(element);
        const ink = element.querySelector('.nav-ink');
        let glyphs;
        if (!ink && element.matches('.text-link, .hero-action')) {
          glyphs = document.createElement('span');
          glyphs.className = 'gsap-link-ink';
          glyphs.setAttribute('aria-hidden', 'true');
          glyphs.append(...[...element.childNodes].map(node => node.cloneNode(true)));
          element.append(glyphs);
        }
        const art = element.querySelector('img,video');
        const icons = element.querySelectorAll('svg');
        const homeArt = art && element.closest('[data-route="home"]') && element.matches('.media-tile');
        const timeline = gsap.timeline({paused: true});
        if (fill) timeline
          .fromTo(fill, {clipPath: 'inset(0 100% 0 0)'}, {clipPath: 'inset(0 0% 0 0)', duration: .48, ease: 'power3.out'}, 0)
          .to(element, {color: '#101214', duration: .26, ease: 'power2.inOut'}, .10);
        if (glyphs) timeline.fromTo(glyphs, {clipPath: 'inset(0 100% 0 0)'},
          {clipPath: 'inset(0 0% 0 0)', duration: .55, ease: 'power4.inOut'}, 0);
        if (ink) timeline.fromTo(ink, {clipPath: 'inset(100% 0 0 0)'}, {clipPath: 'inset(0% 0 0 0)', duration: .5, ease: 'power4.out'}, 0);
        if (homeArt) {
          const tone = element.closest('[data-tone]')?.dataset.tone;
          const crop = {
            rubine: 'inset(1% 4% 2% 0%)',
            jade: 'inset(4% 1% 0% 2%)',
            amber: 'inset(3% 1% 1% 4%)',
            weddings: 'inset(2% 3% 3% 2%)',
            commercial: 'inset(1% 2% 3% 4%)',
          }[tone] || 'inset(2% 2% 2% 2%)';
          timeline.fromTo(art, {clipPath: 'inset(0% 0% 0% 0%)'}, {
            clipPath: crop, scale: 1.085, duration: .72, ease: 'power4.out', immediateRender: false,
          }, 0);
        } else if (art) timeline.to(art, {scale: 1.04, duration: .68, ease: 'power3.out'}, 0);
        if (icons.length && !ink && !glyphs) timeline.to(icons, {x: 3, y: -2, duration: .42, ease: 'back.out(2)'}, 0);
        return {timeline, fill, glyphs};
      }

      function enter(event) {
        const element = targetOf(event.target);
        if (!element || (event.relatedTarget instanceof Node && element.contains(event.relatedTarget)) || event.pointerType === 'touch') return;
        if (!animations.has(element)) animations.set(element, build(element));
        animations.get(element).timeline.timeScale(1).play();
      }

      function leave(event) {
        const element = targetOf(event.target);
        if (!element || (event.relatedTarget instanceof Node && element.contains(event.relatedTarget))) return;
        const animation = animations.get(element);
        animation?.timeline.timeScale(1.35).reverse();
      }

      function press(event) {
        const element = targetOf(event.target);
        if (element?.matches('.filter-button,.round,.nav a,.mobile-menu a')) {
          gsap.fromTo(element, {scale: .96}, {scale: 1, duration: .47, ease: 'elastic.out(1,.55)', clearProps: 'scale'});
        }
      }

      const handlers = {pointerover: enter, pointerout: leave, focusin: enter, focusout: leave, pointerdown: press};
      Object.entries(handlers).forEach(([event, handler]) => root.addEventListener(event, handler));
      const observer = new MutationObserver(() => {
        animations.forEach(({timeline}, element) => {
          if (!root.contains(element)) {
            timeline.kill();
            animations.delete(element);
          }
        });
      });
      observer.observe(root, {childList: true, subtree: true});
      return () => {
        Object.entries(handlers).forEach(([event, handler]) => root.removeEventListener(event, handler));
        observer.disconnect();
        animations.forEach(({timeline, fill, glyphs}) => { timeline.revert(); fill?.remove(); glyphs?.remove(); });
      };
    });
    return () => media.revert();
  }, [ref]);
}
