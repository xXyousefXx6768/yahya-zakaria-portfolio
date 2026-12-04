import React from 'react';
import {Link} from 'react-router-dom';
import {getProject} from '../data/projects';
import {Arrow, Label} from './UI';
import {MediaTile} from './MediaViewer';
import CinemaCanvas from './CinemaCanvas';

const visionImage = getProject('wedding-editorial').media[0];
const principles = [
  ['Direction with room to breathe.', 'A clear visual plan gives real gestures and reactions a place in the frame.'],
  ['Light does the storytelling.', 'The light can pull your eye to a glance, bring out texture, or give a familiar product a new presence.'],
  ['The edit earns every cut.', 'Pacing, colour and sound carry the mood from the first image to the last.'],
];

export function Vision() {
  return <section className="section shell vision-v3" aria-labelledby="vision-title">
    <header className="vision-v3-type">
      <Label>The Vision</Label>
      <h2 className="display-title" id="vision-title"><span>The moment</span><br/><em>has a pulse.</em></h2>
      <p className="muted">A glance across the room. Steam rising off the plate. The second before a room breaks into applause. I watch for the instant that makes a scene yours.</p>
      <Link to="/work" className="text-link">See the work <Arrow diagonal/></Link>
    </header>
    <figure className="gallery-item vision-v3-frame" data-reveal>
      <MediaTile media={visionImage} title="Wedding Editorial" className="photo-mat"/>
      <figcaption className="eyebrow">Wedding editorial</figcaption>
    </figure>
  </section>;
}

export function Approach() {
  return <section className="section shell approach" aria-labelledby="approach-title">
    <div className="approach-layout">
      <div className="approach-copy">
        <Label>On set & in the edit</Label>
        <h2 className="display-title" id="approach-title">Made to <em>hold your eye.</em></h2>
      </div>
      <div className="approach-art" data-reveal><CinemaCanvas kind="fragments"/></div>
    </div>
    <div className="approach-principles">
      {principles.map(([title, detail]) => <article key={title}>
        <h3>{title}</h3><p className="muted">{detail}</p>
      </article>)}
    </div>
    <Link to="/about" className="text-link">Meet Yahya <Arrow diagonal/></Link>
  </section>;
}
