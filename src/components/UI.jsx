import React, {useLayoutEffect, useRef, useState} from 'react';
import {Link, NavLink, useLocation} from 'react-router-dom';
import gsap from 'gsap';
import SocialLinks from './SocialLinks';

const navigation = [['/', 'Home'], ['/work', 'Work'], ['/about', 'About'], ['/contact', 'Contact']];

export function Arrow({diagonal = false}) {
  return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
    <path d={diagonal ? 'M6 18 18 6M7 6h11v11' : 'M4 12h15m-6-6 6 6-6 6'} stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export function Logo({dock = false}) {
  return <Link to="/" className="brand" data-logo-dock={dock ? '' : undefined} aria-label="Yahya Zakaria — Home">
    <img src="/mark.svg" width="48" height="48" alt=""/>
    {!dock && <span><strong>YAHYA ZAKARIA</strong><small>PHOTOGRAPHER / FILMMAKER</small></span>}
  </Link>;
}

function NavigationLinks({onNavigate}) {
  return navigation.map(([to, label]) => <NavLink end={to === '/'} key={to} to={to} onClick={onNavigate}>
    <span className="nav-label">{label}</span><span className="nav-ink" aria-hidden="true">{label}</span>
  </NavLink>);
}

export function Header() {
  const container = useRef(null);
  const menu = useRef(null);
  const toggle = useRef(null);
  const timeline = useRef(null);
  const viewfinder = useRef(null);
  const linksPanel = useRef(null);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? .001 : .7;
      timeline.current = gsap.timeline({paused: true})
        .fromTo(menu.current, {clipPath: 'inset(0 0 100% 0 round 0 0 42% 42%)'}, {
          clipPath: 'inset(0 0 0% 0 round 0 0 0% 0%)', duration, ease: 'power4.inOut',
        }, 0)
        .to('.burger-top', {attr: {x1: 6, y1: 6, x2: 18, y2: 18}, duration: duration * .65, ease: 'power3.inOut'}, 0)
        .to('.burger-bottom', {attr: {x1: 6, y1: 18, x2: 18, y2: 6}, duration: duration * .65, ease: 'power3.inOut'}, 0)
        .fromTo('.mobile-menu a', {clipPath: 'inset(100% 0 0 0)'}, {
          clipPath: 'inset(0% 0 0 0)', duration: duration * .88, stagger: duration * .11, ease: 'power4.out',
        }, duration * .36)
        .fromTo('.mobile-menu-glow', {opacity: 0, backgroundPositionX: '90%'}, {
          opacity: 1, backgroundPositionX: '0%', duration, ease: 'power2.out',
        }, 0);
    }, container);
    return () => context.revert();
  }, []);

  useLayoutEffect(() => { setOpen(false); }, [location.key]);

  useLayoutEffect(() => {
    const viewport = matchMedia('(max-width: 1024px)');
    const onResize = event => { if (!event.matches) setOpen(false); };
    viewport.addEventListener('change', onResize);
    return () => viewport.removeEventListener('change', onResize);
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      timeline.current.reverse();
      if (menu.current.contains(document.activeElement)) toggle.current.focus();
      return;
    }
    const panel = linksPanel.current;
    const frame = viewfinder.current;
    const initial = panel.querySelector('.active') || panel.querySelector('a');
    let current = initial;
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : .57;
    function moveFrame(target, animate = true) {
      current = target;
      const link = target.getBoundingClientRect();
      const area = panel.getBoundingClientRect();
      const bounds = {x: link.left - area.left - 10, y: link.top - area.top, width: link.width + 20, height: link.height};
      if (animate) gsap.to(frame, {...bounds, duration, ease: 'expo.out', overwrite: true});
      else gsap.set(frame, bounds);
    }
    const follow = event => {
      const link = event.target.closest('a');
      if (link && panel.contains(link) && current !== link) moveFrame(link);
    };
    const resize = () => moveFrame(current, false);
    moveFrame(initial, false);
    panel.addEventListener('pointerover', follow);
    panel.addEventListener('focusin', follow);
    window.addEventListener('resize', resize, {passive: true});
    timeline.current.play();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const links = Array.from(menu.current.querySelectorAll('a'));
    const background = [...document.querySelectorAll('.site-content > main, .site-content > footer, .site-content > .skip-link, .site-header .brand')];
    background.forEach(element => { element.inert = true; });
    const handleKey = event => {
      if (event.key === 'Escape') {
        toggle.current.focus();
        setOpen(false);
      }
      if (event.key !== 'Tab') return;
      const first = toggle.current;
      const last = links.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      panel.removeEventListener('pointerover', follow);
      panel.removeEventListener('focusin', follow);
      window.removeEventListener('resize', resize);
      gsap.killTweensOf(frame);
      document.body.style.overflow = previousOverflow;
      background.forEach(element => { element.inert = false; });
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return <header ref={container} className="site-header shell" data-menu-open={open}>
    <Logo dock/>
    <nav aria-label="Main navigation" className="nav"><NavigationLinks/></nav>
    <Link className="round header-contact" to="/contact" aria-label="Contact Yahya"><Arrow diagonal/></Link>
    <button type="button" ref={toggle} className="burger" aria-expanded={open}
      aria-controls="mobile-navigation" aria-label={open ? 'Close menu' : 'Open menu'}
      onClick={() => setOpen(value => !value)}>
      <svg className="burger-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <line className="burger-top" x1="3" y1="7" x2="21" y2="7"/>
        <line className="burger-bottom" x1="3" y1="17" x2="21" y2="17"/>
      </svg>
    </button>
    <nav ref={menu} id="mobile-navigation" className="mobile-menu" aria-label="Mobile navigation"
      aria-hidden={!open} inert={open ? undefined : ''}>
      <div className="mobile-menu-glow" aria-hidden="true"/>
      <div className="mobile-menu-links" ref={linksPanel}>
        <div className="menu-viewfinder" ref={viewfinder} aria-hidden="true"><i/><i/><i/><i/></div>
        <NavigationLinks onNavigate={() => setOpen(false)}/>
      </div>
    </nav>
  </header>;
}

export function Footer() {
  return <footer className="shell footer">
    <div className="footer-cta"><Link to="/contact" className="footer-main">
      <span>LET’S CREATE SOMETHING<br/><em>TIMELESS.</em></span><span className="round"><Arrow diagonal/></span>
    </Link></div>
    <div className="footer-bottom">
      <Logo/>
      <nav aria-label="Footer navigation" className="flex flex-wrap gap-5">
        {navigation.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
      </nav>
      <SocialLinks compact/>
    </div>
  </footer>;
}

export function Label({number, children}) {
  return <div className="eyebrow">{number && <span>{number} / </span>}{children}</div>;
}

const defaultSizes = '(max-width: 700px) 48vw, (max-width: 1100px) 33vw, 420px';

export function MediaImage({media, className = '', eager = false, sizes = defaultSizes}) {
  const [loaded, setLoaded] = useState(false);
  const srcSet = media.sizes?.length
    ? [...media.sizes, {src: media.src, width: media.width}].map(source => `${source.src} ${source.width}w`).join(', ')
    : undefined;
  return <img className={`portfolio-image ${className}`} src={media.src} width={media.width} height={media.height}
    srcSet={srcSet} sizes={srcSet ? sizes : undefined} alt={media.alt}
    style={!loaded && media.placeholder ? {backgroundImage: `url("${media.placeholder}")`} : undefined}
    onLoad={() => setLoaded(true)} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchpriority={eager ? 'high' : 'auto'}/>;
}
