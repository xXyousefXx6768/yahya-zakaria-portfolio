import React, {useLayoutEffect, useRef, useState} from 'react';
import gsap from 'gsap';
import {getProject} from '../data/projects';
import {Arrow, Label} from './UI';
import {MediaTile} from './MediaViewer';

const frames = [
  ['wedding-editorial', 'IMG_6857.jpg'],
  ['over-pizza', 'IMG_9268.PNG'],
  ['wedding-editorial', 'IMG_6863.JPG'],
  ['eskimo', 'IMG_9239.JPEG'],
  ['jewelry', 'IMG_9223.JPEG'],
].map(([id, source]) => {
  const project = getProject(id);
  return {title: project.title, media: project.media.find(item => item.source === source)};
});

export default function Archive() {
  const [active, setActive] = useState(2);
  const scene = useRef(null);
  const firstRender = useRef(true);

  useLayoutEffect(() => {
    const entries = scene.current.querySelectorAll('.archive-frame');
    const duration = firstRender.current || matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : .86;
    const animation = gsap.to(entries, {
      xPercent: index => (((index - active + 7) % 5) - 2) * 73,
      yPercent: index => Math.abs(((index - active + 7) % 5) - 2) * 6,
      z: index => Math.abs(((index - active + 7) % 5) - 2) * -105,
      rotationY: index => (((index - active + 7) % 5) - 2) * -22,
      opacity: index => 1 - Math.abs(((index - active + 7) % 5) - 2) * .18,
      zIndex: index => 5 - Math.abs(((index - active + 7) % 5) - 2),
      duration, ease: 'expo.out', overwrite: 'auto',
    });
    firstRender.current = false;
    return () => animation.kill();
  }, [active]);

  function change(delta) { setActive(index => (index + delta + frames.length) % frames.length); }

  return <section className="section archive-section shell" aria-labelledby="archive-title">
    <div data-reveal>
      <Label>The Frame Archive</Label>
      <h2 id="archive-title" className="display-title">A world of<br/><em>visual stories.</em></h2>
      <p className="muted">A curated selection of photography.</p>
      <div className="flex items-center gap-3 mt-6">
        <button type="button" className="round small-round" onClick={() => change(-1)} aria-label="Previous archive frame"><span className="reverse-arrow"><Arrow/></span></button>
        <span className="eyebrow tabular-nums" aria-live="polite">0{active + 1} / 0{frames.length}</span>
        <button type="button" className="round small-round" onClick={() => change(1)} aria-label="Next archive frame"><Arrow/></button>
      </div>
    </div>
    <div className="archive-scene" ref={scene} data-reveal>
      <div className="archive-orbit" aria-hidden="true"/>
      {frames.map(({title, media}) => <div key={media.source} className="archive-frame">
        <MediaTile media={media} title={title}/>
      </div>)}
    </div>
  </section>;
}
