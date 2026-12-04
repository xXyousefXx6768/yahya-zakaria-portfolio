import React from 'react';
import {profile} from '../data/projects';
import {Arrow, Label} from '../components/UI';
import SocialLinks from '../components/SocialLinks';

export default function Contact() {
  return <section className="shell page-section contact-page">
    <Label>Start a Project</Label>
    <h1 className="page-title">Let’s create<br/><em>something timeless.</em></h1>
    <p className="muted">Tell me what you’re making and when you want to shoot.</p>
    <SocialLinks/>
    <a className="text-link" href={`tel:${profile.phone}`}>Call Yahya <Arrow diagonal/></a>
  </section>;
}
