import React, {useLayoutEffect} from 'react';
import {Link, useLocation, useSearchParams} from 'react-router-dom';
import {categories, devices} from '../data/projects';
import {usePortfolio} from '../data/Portfolio';
import {Collection} from '../components/Collections';
import {Arrow, Label} from '../components/UI';
import {MediaTile} from '../components/MediaViewer';
import {goToPosition} from '../hooks/useSmoothScroll';

const kinds = [{id: 'all', label: 'All media'}, {id: 'photo', label: 'Photography'}, {id: 'video', label: 'Films'}];

export default function Work() {
  const [params, setParams] = useSearchParams();
  const {hash} = useLocation();
  const {projects, loading} = usePortfolio();
  const device = params.get('device') || 'all';
  const category = params.get('category') || 'all';
  const kind = params.get('kind') || 'all';

  useLayoutEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => {
      const project = document.getElementById(hash.slice(1));
      if (project) goToPosition(project, {immediate: true, offset: -24});
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, category]);

  function change(key, value) {
    const filters = new URLSearchParams(params);
    if (value === 'all') filters.delete(key);
    else filters.set(key, value);
    setParams(filters, {preventScrollReset: true});
  }

  const results = projects.filter(project => category === 'all' || project.category === category)
    .map(project => ({
      ...project, media: project.media.filter(item =>
        (device === 'all' || item.device === device) && (kind === 'all' || item.kind === kind)),
    }))
    .filter(project => project.media.length);

  const photoResults = results.filter(project => project.media[0].kind === 'photo');
  const filmResults = results.filter(project => project.media[0].kind === 'video');

  return <section className="shell page-section">
    <Label>Selected Work / The Archive</Label>
    <h1 className="page-title">The work<span className="accent">.</span></h1>
    <div className="filter-panel">
      {[
        ['device', 'Capture Device', device, devices],
        ['category', 'Category', category, categories],
        ['kind', 'Media Type', kind, kinds],
      ].map(([key, label, value, options]) => <fieldset key={key}>
        <legend>{label}</legend><div className="filter-row">
          {options.map(option => <button type="button" key={option.id} className="filter-button"
            aria-pressed={value === option.id} onClick={() => change(key, option.id)}>{option.label}</button>)}
        </div>
      </fieldset>)}
    </div>
    <p className="eyebrow mb-6" aria-live="polite">{results.length} Projects · {results.reduce((sum, project) => sum + project.media.length, 0)} Media Items</p>
    {results.length ? <div className="work-collections" key={[device, category, kind].join("/")}>
      {photoResults.map(project => <Collection key={project.id} project={project}/>)}
      {filmResults.length > 0 && <article className="collection work-films">
        <header className="collection-heading"><h2 className="display-title">Films</h2></header>
        <div className="collection-grid" data-stagger>
          {filmResults.map(project => <figure key={project.id} id={project.id} className="collection-frame">
            <MediaTile media={project.media[0]} title={project.title} className="video-poster"/>
            <figcaption><Link className="text-link" to={`/work/${project.id}`}>{project.title} <Arrow diagonal/></Link></figcaption>
          </figure>)}
        </div>
      </article>}
    </div> : <div className="empty-state">
      <h2>{loading && kind === 'video' ? 'Loading films…' : 'No matching work yet.'}</h2>
      <button type="button" className="filter-button" onClick={() => setParams({})}>Clear filters</button>
    </div>}
  </section>;
}
