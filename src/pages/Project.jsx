import React from 'react';
import {Link, useParams} from 'react-router-dom';
import {usePortfolio} from '../data/Portfolio';
import {categoryLabel} from '../data/projects';
import {Arrow, Label} from '../components/UI';
import {MediaTile} from '../components/MediaViewer';

export default function Project() {
  const {id} = useParams();
  const {projects, loading} = usePortfolio();
  const index = projects.findIndex(project => project.id === id);
  if (index < 0) return <section className="shell page-section">
    <h1>{loading ? 'Loading project…' : 'Project Not Found'}</h1><Link to="/work">Back to Work</Link>
  </section>;
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  return <article className="shell page-section">
    <Link to="/work" className="text-link"><span className="reverse-arrow"><Arrow/></span> All Work</Link>
    <Label>{categoryLabel(project.category)}</Label>
    <h1 className="page-title">{project.title}<span className="accent">.</span></h1>
    <p className="muted max-w-xl">{project.description}</p>
    <div className="detail-grid" data-stagger>
      {project.media.map(media => <figure key={media.source}>
        <MediaTile media={media} title={project.title} className={media.kind === 'video' ? 'video-poster' : 'photo-mat'}/>
        <figcaption className="small muted mt-3">{media.alt}</figcaption>
      </figure>)}
    </div>
    <div className="next-project">
      <Label>Next Project</Label><Link to={`/work/${next.id}`} className="display-title">{next.title} <Arrow diagonal/></Link>
    </div>
  </article>;
}
