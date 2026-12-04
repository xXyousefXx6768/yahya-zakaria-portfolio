import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import gsap from 'gsap';
import {usePortfolio} from '../data/Portfolio';
import {MediaTile, PlayGlyph, useMediaViewer} from './MediaViewer';
import {Arrow, Label, MediaImage} from './UI';

function ReelPreview({media, title}) {
  const container = useRef(null);
  const video = useRef(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const {viewerOpen} = useMediaViewer();

  useEffect(() => {
    const element = container.current;
    const preload = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !matchMedia('(prefers-reduced-motion: reduce)').matches) setNear(true);
    }, {rootMargin: '520px'});
    const play = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .55), {threshold: .55});
    preload.observe(element);
    play.observe(element);
    return () => { preload.disconnect(); play.disconnect(); };
  }, []);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      if (visible && !motion.matches && !viewerOpen && !document.hidden) {
        player.muted = true;
        player.play().catch(() => {});
      } else {
        player.pause();
      }
    };
    update();
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      motion.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      player.pause();
    };
  }, [media.videoUrl, near, viewerOpen, visible]);

  return <div className="reel-preview" ref={container} style={{'--reel-ratio': media.width / media.height}}>
    <MediaTile media={media} title={title} className="video-poster" showPlay={!playing}>
      <MediaImage media={media} sizes="(max-width: 700px) 64vw, 28vw"/>
      {(near || visible) && <video ref={video} src={media.videoUrl} muted loop playsInline preload="metadata"
        width={media.width} height={media.height} aria-hidden="true" data-playing={playing}
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)} onError={() => setPlaying(false)}/>}
    </MediaTile>
  </div>;
}

export default function FilmCarousel() {
  const {films, loading, failed} = usePortfolio();
  const {openMedia} = useMediaViewer();
  const [index, setIndex] = useState(0);
  const ref = useRef(null);
  const interacted = useRef(false);
  const film = films[index % films.length];
  const next = films.length > 1 ? films[(index + 1) % films.length] : null;

  useLayoutEffect(() => {
    if (!film || !interacted.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      gsap.timeline({defaults: {ease: 'power3.out'}})
        .from('.reel-preview', {opacity: .5, rotateY: -8, duration: .66}, 0)
        .from('.film-next', {opacity: 0, x: 15, duration: .5}, .12);
    }, ref);
    return () => context.revert();
  }, [film]);

  return <section className="section shell film-section" aria-labelledby="film-heading" ref={ref}>
    <div className="film-copy" data-reveal>
      <Label>Moving Image</Label>
      <h2 id="film-heading" className="display-title">Films that<br/>make you<br/><em>feel.</em></h2>
      {film ? <>
        <div aria-live="polite"><h3 className="film-name">{film.title}</h3><p className="muted film-description">{film.description}</p></div>
        <button className="text-link" type="button" onClick={() => openMedia(film.media[0], film.title, ref.current.querySelector('.film-main button'))}>
          <span className="round small-round"><PlayGlyph/></span> Watch film
        </button>
        {next && <div className="film-controls flex items-center gap-3">
          <button type="button" className="round small-round" onClick={() => { interacted.current = true; setIndex(value => (value + films.length - 1) % films.length); }} aria-label="Previous film"><span className="reverse-arrow"><Arrow/></span></button>
          <span className="eyebrow tabular-nums">{String(index + 1).padStart(2, '0')} / {String(films.length).padStart(2, '0')}</span>
          <button type="button" className="round small-round" onClick={() => { interacted.current = true; setIndex(value => (value + 1) % films.length); }} aria-label="Next film"><Arrow/></button>
        </div>}
        <Link className="text-link" to="/work?kind=video">View all films <Arrow diagonal/></Link>
      </> : <p className="muted" role="status">
        {loading ? 'Loading films…' : failed ? 'Films are temporarily unavailable.' : 'Films coming soon.'}
      </p>}
    </div>
    {film && <div className="film-media">
      <figure className="film-main" key={film.id}>
        <ReelPreview media={film.media[0]} title={film.title}/>
        <figcaption className="eyebrow mt-3">{film.title}</figcaption>
      </figure>
      {next && <figure className="film-next" key={next.id}>
        <MediaTile media={next.media[0]} className="video-poster" title={next.title}/>
        <figcaption className="eyebrow mt-3">{next.title}</figcaption>
      </figure>}
    </div>}
  </section>;
}
