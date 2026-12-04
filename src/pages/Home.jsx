import React from 'react';
import {Link} from 'react-router-dom';
import Hero from '../components/Hero';
import Archive from '../components/Archive';
import FilmCarousel from '../components/FilmCarousel';
import {Collection} from '../components/Collections';
import {Arrow, Label} from '../components/UI';
import {MediaTile} from '../components/MediaViewer';
import {getProject as getLocalProject} from '../data/projects';
import {usePortfolio} from '../data/Portfolio';
import {Vision, Approach} from '../components/Editorial';
import LightStudies from '../components/LightStudies';

const selected = [
  ['wedding-editorial', 'IMG_6858.jpg', 'Wedding Stories'],
  ['el-sharkawy', 'IMG_9157.JPEG', 'Food & Hospitality'],
  ['jewelry', 'IMG_9223.JPEG', 'Jewelry Editorial'],
  ['fashion', 'IMG_6140.jpg', 'Fashion Editorial'],
];

function CollectionsSection({id, label, title, emphasis, description, projects}) {
  const {getProject} = usePortfolio();
  return <section className="section shell" aria-labelledby={id}>
    <div className="section-heading" data-reveal>
      <div><Label>{label}</Label><h2 id={id} className="display-title">{title}<br/><em>{emphasis}</em></h2></div>
      <p className="muted">{description}</p>
    </div>
    {projects.map(project => <Collection key={project} project={getProject(project)} preview/>)}
  </section>;
}

export default function Home() {
  const {getProject} = usePortfolio();
  return <>
    <Hero/>
    <Vision/>
    <LightStudies/>
    <section className="section shell" aria-labelledby="selected-title">
      <div className="section-heading" data-reveal>
        <div><Label>Selected Work</Label><h2 id="selected-title" className="display-title">A few frames.</h2></div>
        <Link to="/work" className="text-link">All work <Arrow diagonal/></Link>
      </div>
      <div className="selected-grid" data-stagger>
        {selected.map(([id, file, title]) => {
          const project = getProject(id);
          return <figure key={id} className="gallery-item">
            <MediaTile className="photo-mat" media={project.media.find(item => item.source === file) || getLocalProject(id).media.find(item => item.source === file)} title={title}/>
            <figcaption className="card-caption"><h3>{title}</h3></figcaption>
          </figure>;
        })}
      </div>
    </section>
    <CollectionsSection id="wedding-collections" label="Wedding Stories" title="The art of" emphasis="the moment."
      description="Portraits, gestures and quiet moments from real wedding work." projects={['wedding-editorial', 'bridal-portraits']}/>
    <CollectionsSection id="food-collections" label="Food & Hospitality" title="Made to" emphasis="be tasted."
      description="Product details, texture and composition for food brands." projects={['el-sharkawy', 'over-pizza', 'eskimo', 'pizza-and-sides', 'oriental-food']}/>
    <CollectionsSection id="commercial-collections" label="Commercial" title="In the" emphasis="details."
      description="Studio photographs for jewelry, textiles and apparel." projects={['jewelry', 'fashion', 'clothes-outlet']}/>
    <Archive/>
    <Approach/>
    <FilmCarousel/>
  </>;
}
