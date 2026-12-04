import React from 'react';
import {Link} from 'react-router-dom';
import {Arrow} from './UI';
import CinemaCanvas from './CinemaCanvas';

export default function Hero() {
  return <section className="hero shell" aria-labelledby="hero-title">
    <div className="hero-atmosphere" aria-hidden="true"/>
    <div className="hero-art">
      <CinemaCanvas/>
      <div className="hero-portrait-reveal">
        <img className="hero-portrait" src="/media/hero/portrait-cutout.webp" width="597" height="1088"
          alt="Monochrome portrait of Yahya Zakaria" fetchpriority="high"/>
      </div>
      <div className="hero-cross" aria-hidden="true">+</div>
    </div>
    <div className="hero-copy">
      <p className="hero-intro eyebrow">Photographer<br/>&amp; Filmmaker</p>
      <h1 id="hero-title"><span className="hero-title-line"><span>YAHYA</span></span><span className="hero-title-line"><span>ZAKARIA</span></span></h1>
      <p className="hero-tag">Visual stories.<br/>Crafted with intention.</p>
      <Link to="/work" className="hero-action inline-flex items-center gap-4">
        <span className="round"><Arrow/></span><span className="eyebrow">Explore selected work</span>
      </Link>
    </div>
  </section>;
}
