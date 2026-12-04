import React, {useId, useLayoutEffect, useRef} from 'react';
import gsap from 'gsap';

const strokes = [
  'M17 21H38L60 45 82 21H105L66 64V95',
  'M17 21L54 64V95H66',
  'M76 55H105L83 80H105V95H71V83L95 55',
  'M15 44V99H39M105 104H51',
];

function Mark() {
  const clip = useId();
  return <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
    <defs><clipPath id={clip}><rect className="mark-shutter" width="120" height="120"/></clipPath></defs>
    <g className="mark-plate" clipPath={`url(#${clip})`}>
      <path d="M15 21h23l22 24 22-24h23L66 64v31H54V64L15 21Z" fill="#f4f6f8"/>
      <path d="M76 55h29L83 80h22v15H71V83l24-28H76Z" fill="#939da8"/>
      <path d="M15 44v55h24M105 104H51" stroke="#e7ebf0" strokeWidth="2" strokeLinecap="square"/>
    </g>
    <g className="mark-trace" stroke="#dbe1e7" strokeWidth="1.2" strokeLinejoin="miter">
      {strokes.map(path => <path className="mark-stroke" key={path} d={path}/>)}
    </g>
  </svg>;
}

export function Intro({onComplete}) {
  const layer = useRef(null);
  const introMark = useRef(null);

  useLayoutEffect(() => {
    const destination = document.querySelector('[data-logo-dock] img');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !destination) {
      onComplete();
      return;
    }
    const origin = introMark.current;
    const stage = layer.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const context = gsap.context(() => {
      gsap.set(destination, {autoAlpha: 0});
      const paths = [...origin.querySelectorAll('.mark-stroke')];
      paths.forEach(path => {
        const length = path.getTotalLength();
        gsap.set(path, {strokeDasharray: length, strokeDashoffset: length});
      });

      const destinationTransform = () => {
        const bounds = destination.getBoundingClientRect();
        return {x: bounds.left + bounds.width / 2 - stage.clientWidth / 2,
          y: bounds.top + bounds.height / 2 - stage.clientHeight / 2, scale: bounds.width / origin.offsetWidth};
      };

      gsap.timeline({onComplete})
        .set('.mark-shutter', {attr: {width: 0}}, 0)
        .from('.intro-orbit', {scale: 1.2, rotate: -8, opacity: 0, duration: .65, stagger: .075, ease: 'power3.out'}, 0)
        .from('.intro-blade', {scale: .51, rotate: index => index % 2 ? 31 : -25, opacity: 0,
          duration: .59, stagger: {each: .052, from: 'edges'}, ease: 'expo.out'}, .09)
        .from('.intro-register i', {scale: 0, opacity: 0, duration: .34, stagger: .05, ease: 'back.out(2)'}, .23)
        .to(paths, {strokeDashoffset: 0, duration: .66, stagger: .15, ease: 'power2.inOut'}, .29)
        .to('.mark-shutter', {attr: {width: 120}, duration: .68, ease: 'power3.inOut'}, .99)
        .to('.mark-trace', {opacity: 0, duration: .28}, 1.53)
        .to('.intro-blade', {scale: 1.59, rotate: index => (index - 3) * 18, opacity: 0, duration: .52, stagger: .026, ease: 'expo.inOut'}, 1.53)
        .to('.intro-orbit,.intro-register', {rotate: 14, scale: .8, opacity: 0, duration: .55, stagger: .04, ease: 'power3.inOut'}, 1.57)
        .fromTo('.intro-flash', {opacity: 0}, {opacity: .19, duration: .07, yoyo: true, repeat: 1}, 1.83)
        .to('.intro-shade', {clipPath: 'inset(0 0 100% 0)', duration: .76, ease: 'expo.inOut'}, 1.92)
        .to(origin, {x: () => destinationTransform().x, y: () => destinationTransform().y,
          scale: () => destinationTransform().scale, duration: .84, ease: 'expo.inOut'}, 1.93)
        .set(destination, {autoAlpha: 1})
        .set(origin, {autoAlpha: 0});
    }, layer);

    return () => {
      context.revert();
      document.body.style.overflow = previousOverflow;
    };
  }, [onComplete]);

  return <div className="intro-layer" ref={layer} aria-hidden="true">
    <div className="intro-shade"/>
    <div className="intro-orbit"/><div className="intro-orbit intro-orbit--inner"/>
    <svg className="intro-iris" viewBox="0 0 240 240">
      {Array.from({length: 6}, (_, index) => <g key={index} transform={`rotate(${index * 60} 120 120)`}>
        <path className="intro-blade" d="M120 14 185 37 218 92 181 105 147 76 113 62Z"/>
      </g>)}
    </svg>
    <div className="intro-register"><i/><i/><i/><i/></div>
    <div className="intro-mark" ref={introMark}><Mark/></div>
    <div className="intro-flash"/>
  </div>;
}
