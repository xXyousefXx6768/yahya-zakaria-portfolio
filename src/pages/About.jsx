import React from 'react';
import {Link} from 'react-router-dom';
import {Label, Arrow} from '../components/UI';
import {MediaTile} from '../components/MediaViewer';
import SocialLinks from '../components/SocialLinks';

function Certificate() {
  const image = __TAALAMHA_CERTIFICATE__;
  const certificate = {
    src: image,
    kind: 'photo',
    width: 1080,
    height: 708,
    alt: 'Taalamha Certificate of Achievement awarded to Yahia Zakria for completing the Content Creation Course',
  };

  return <section className="credential-section" aria-labelledby="certificate-title" data-certificate-image={Boolean(image)}>
    <div>
      <Label>Certificate of Achievement</Label>
      <h2 id="certificate-title" className="display-title">Content <em>Creation.</em></h2>
      <p className="muted">A 30-hour course at Taalamha covering video capture, editing, short-form storytelling and social media strategy.</p>
      <dl className="credential-facts" data-stagger>
        <div><dt>Issued by</dt><dd>Taalamha</dd></div>
        <div><dt>Completed</dt><dd><time dateTime="2026-01-10">10 January 2026</time></dd></div>
        <div><dt>Credential ID</dt><dd>CC-10JAN26-4P-003</dd></div>
      </dl>
    </div>
    {image && <figure className="credential-preview">
      <div data-reveal>
        <MediaTile media={certificate} title="Taalamha certificate" className="photo-mat"/>
      </div>
      <figcaption>Select the certificate to view it full size.</figcaption>
    </figure>}
  </section>;
}

export default function About() {
  return <article className="shell page-section about-page">
    <Label>Behind the lens</Label>
    <div className="about-grid">
      <div>
        <h1 className="page-title">Yahya<br/>Zakaria<span className="accent">.</span></h1>
        <h2 className="display-title">Built on <em>11 years</em> of looking closer.</h2>
        <p className="muted">Wedding, commercial and food photography and film. From a quiet glance to a high-energy brand campaign, I look for the detail that makes the story feel like yours.</p>
        <p className="muted">I build the frame around light, texture and timing. On set, that means knowing when to direct the scene and when to let it happen. In the edit, it means keeping the moments with something to say.</p>
        <Link to="/work" className="text-link">Explore work <Arrow diagonal/></Link>
      </div>
      <figure className="about-portrait" data-reveal><img src="/media/hero/portrait-cutout.webp" width="597" height="1088" alt="Yahya Zakaria"/></figure>
    </div>
    <Certificate/>
    <div className="about-channels">
      <h2 className="display-title">Find me <em>online.</em></h2>
      <SocialLinks/>
    </div>
  </article>;
}
