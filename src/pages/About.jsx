import React from 'react';
import {Link} from 'react-router-dom';
import {profile} from '../data/projects';
import {Label, Arrow} from '../components/UI';
import SocialLinks from '../components/SocialLinks';

export default function About() {
  return <article className="shell page-section about-page">
    <Label>Behind the lens</Label>
    <div className="about-grid">
      <div>
        <h1 className="page-title">Yahya<br/>Zakaria<span className="accent">.</span></h1>
        <h2 className="display-title">Built on <em>11 years</em> of looking closer.</h2>
        <p className="muted">Wedding, commercial and food photography and film. From a quiet glance to a high-energy brand campaign, I look for the detail that makes the story feel like yours.</p>
        <p className="muted">I build the frame around light, texture and timing. On set, that means knowing when to direct the scene and when to let it happen. In the edit, it means keeping the moments with something to say.</p>
        {profile.certificateUrl && <a className="text-link" href={profile.certificateUrl} target="_blank" rel="noreferrer">Photography certificate <Arrow diagonal/></a>}
        <Link to="/work" className="text-link">Explore work <Arrow diagonal/></Link>
      </div>
      <figure className="about-portrait" data-reveal><img src="/media/hero/portrait-cutout.webp" width="597" height="1088" alt="Yahya Zakaria"/></figure>
    </div>
    <div className="about-channels">
      <h2 className="display-title">Find me <em>online.</em></h2>
      <SocialLinks/>
    </div>
  </article>;
}
