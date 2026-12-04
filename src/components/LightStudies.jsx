import React, {useLayoutEffect, useRef} from 'react';
import {Link} from 'react-router-dom';
import gsap from 'gsap';
import {getProject} from '../data/projects';
import {Arrow, Label, MediaImage} from './UI';

const studies = [
  ['wedding-editorial', 'IMG_6862.jpg', 'The quiet between portraits.'],
  ['eskimo', 'IMG_9240.JPEG', 'Colour in the afternoon light.'],
  ['jewelry', 'IMG_9214.JPEG', 'A fine line of gold caught by the light.'],
].map(([id, file, caption]) => ({media: getProject(id).media.find(item => item.source === file), caption}));

export default function LightStudies() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const scene = ref.current;
      const context = gsap.context(() => {
        gsap.timeline({scrollTrigger: {trigger: scene, start: 'top 63%', once: true}})
          .fromTo('.studies-wash', {opacity: .45}, {opacity: 1, duration: .94, ease: 'power3.inOut'}, 0)
          .to(scene, {'--study-warmth': '#f0d1b4', duration: .9, ease: 'sine.inOut'}, .27)
          .fromTo('.study-shot img', {filter: 'grayscale(1) contrast(1.14)', xPercent: -2},
            {filter: 'grayscale(0) contrast(1)', xPercent: 0, duration: .86, stagger: .14, ease: 'power3.out'}, .36)
          .fromTo('.studies-rule', {scaleX: 0}, {scaleX: 1, duration: 1.05, ease: 'expo.out'}, .38);
      }, scene);
      return () => context.revert();
    });
    return () => media.revert();
  }, []);

  return <section className="section light-studies" aria-labelledby="light-studies-title" ref={ref}>
    <div className="studies-wash" aria-hidden="true"/>
    <div className="shell">
      <header className="studies-heading">
        <div>
          <Label>Light &amp; Timing</Label>
          <h2 id="light-studies-title" className="display-title">The details<br/><em>stay with you.</em></h2>
        </div>
        <p className="muted">A good frame gives you somewhere to look first. Then it gives you a reason to look again.</p>
      </header>
      <div className="studies-rule" aria-hidden="true"/>
      <div className="studies-grid">
        {studies.map(({media, caption}) => <figure className="study-shot" key={media.source}>
          <MediaImage media={media} sizes="(max-width: 1440px) 30vw, 430px"/>
          <figcaption>{caption}</figcaption>
        </figure>)}
      </div>
      <Link to="/contact" className="text-link">Talk about your shoot <Arrow diagonal/></Link>
    </div>
  </section>;
}
