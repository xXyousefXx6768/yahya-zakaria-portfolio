import React, {useLayoutEffect, useRef} from 'react';
import gsap from 'gsap';
import {Link} from 'react-router-dom';
import {categoryLabel} from '../data/projects';
import {Arrow, Label} from './UI';
import {MediaTile} from './MediaViewer';
import BrandSymbol from './BrandSymbol';

export function CollectionMark({project}) {
  return <div className="collection-identity">
    <Label>{project.mark ? 'My work for' : categoryLabel(project.category)}</Label>
    <h3>{project.mark
      ? <img className="collection-mark" src={project.mark} alt={project.markAlt} loading="lazy" decoding="async"/>
      : project.title}</h3>
  </div>;
}

export function Collection({project, preview = false}) {
  const root = useRef(null);
  const media = preview ? (project.homePreview || project.media.slice(0, 3)) : project.media;
  useLayoutEffect(() => {
    if (!preview) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const article = root.current;
      const sheen = article.querySelector('.collection-sheen');
      const context = gsap.context(() => {
        gsap.timeline({scrollTrigger: {trigger: article, start: 'top 56%', once: true}})
          .fromTo(sheen, {xPercent: -112, opacity: 0}, {xPercent: -75, opacity: .54, duration: .24, ease: 'power2.out'})
          .to(sheen, {xPercent: 120, opacity: 0, duration: 1.15, ease: 'power2.out'});
      }, article);
      return () => context.revert();
    });
    return () => mm.revert();
  }, [preview]);
  return <article ref={root} className={preview ? "collection collection--home" : "collection"} id={preview ? undefined : project.id} data-project={project.id}
    data-tone={project.tone || project.category}>
    <header className="collection-heading" data-reveal>
      <CollectionMark project={project}/>
      {preview && <BrandSymbol kind={project.id}/>}
      {preview
        ? <Link className="text-link collection-link" to={`/work?category=${project.category}#${project.id}`}
            aria-label={`See more: ${project.title}`}>See more <Arrow diagonal/></Link>
        : <div className="collection-summary">
          <p className="muted">{project.description}</p>
          <Link className="text-link" to={`/work/${project.id}`} aria-label={`Project details: ${project.title}`}>Project details <Arrow diagonal/></Link>
        </div>}
    </header>
    <div className="collection-grid" data-stagger>
      {media.map(item => <figure key={item.source} className="collection-frame">
        <MediaTile media={item} title={project.title} className="photo-mat"/>
      </figure>)}
    </div>
    {preview && <div className="collection-shimmer" aria-hidden="true"><span className="collection-sheen"/></div>}
  </article>;
}
