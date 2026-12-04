import React, {createContext, useCallback, useContext, useLayoutEffect, useRef, useState} from 'react';
import gsap from 'gsap';
import {MediaImage} from './UI';

const MediaViewerContext = createContext(null);
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function PlayGlyph({paused = true}) {
  return <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path d="M11.5 7.5H8v3.5m12.5-3.5H24v3.5M8 21v3.5h3.5m12.5-3.5v3.5h-3.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"/>
    {paused
      ? <path d="M13 11.7a.6.6 0 0 0-.9.5v7.6a.6.6 0 0 0 .9.5l6-3.8a.6.6 0 0 0 0-1Z" fill="currentColor"/>
      : <path d="M14 12v8m4-8v8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>}
  </svg>;
}

function ScreenGlyph() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>;
}

function SoundGlyph({muted}) {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 9h4l5-4v14l-5-4H4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    <path d={muted ? 'm16 10 5 5m0-5-5 5' : 'M16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>;
}

function timeLabel(seconds) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

function Player({media, title, enabled}) {
  const player = useRef(null);
  const video = useRef(null);
  const [paused, setPaused] = useState(true);
  const [muted, setMuted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);
  const [captions, setCaptions] = useState(false);

  useLayoutEffect(() => { if (!enabled) video.current?.pause(); }, [enabled]);

  function togglePlayback() {
    if (video.current.paused) video.current.play().catch(() => {});
    else video.current.pause();
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (player.current.requestFullscreen) player.current.requestFullscreen().catch(() => {});
    else video.current.webkitEnterFullscreen?.();
  }

  function toggleCaptions() {
    const track = video.current.textTracks[0];
    if (!track) return;
    track.mode = captions ? 'disabled' : 'showing';
    setCaptions(!captions);
  }

  return <div className="premium-player" ref={player}>
    <div className="player-picture">
      <video ref={video} playsInline preload="metadata" poster={media.src} src={media.videoUrl} aria-label={title}
        onPlay={() => setPaused(false)} onPause={() => setPaused(true)} onTimeUpdate={event => setCurrent(event.currentTarget.currentTime)}
        onLoadedMetadata={event => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
        onVolumeChange={event => setMuted(event.currentTarget.muted)} onError={() => setFailed(true)}>
        {media.captionsUrl && <track kind="captions" src={media.captionsUrl} label="Captions"/>}
      </video>
      {paused && !failed && <button type="button" className="player-center" onClick={togglePlayback} aria-label="Play film"><PlayGlyph/></button>}
      {failed && <p className="player-error" role="status">This film is currently unavailable.</p>}
    </div>
    <div className="player-controls" role="group" aria-label="Video controls">
      <button type="button" onClick={togglePlayback} aria-label={paused ? 'Play' : 'Pause'} disabled={failed}><PlayGlyph paused={paused}/></button>
      <span className="player-time">{timeLabel(current)}</span>
      <input type="range" min="0" max={duration || 1} step=".1" value={Math.min(current, duration)} aria-label="Seek"
        disabled={!duration} onChange={event => { video.current.currentTime = Number(event.target.value); }}/>
      <span className="player-time">{timeLabel(duration)}</span>
      <button type="button" onClick={() => { video.current.muted = !muted; }} aria-label={muted ? 'Unmute' : 'Mute'} disabled={failed}><SoundGlyph muted={muted}/></button>
      {media.captionsUrl && <button type="button" onClick={toggleCaptions} aria-pressed={captions} aria-label="Closed captions">CC</button>}
      <button type="button" onClick={toggleFullscreen} aria-label="Toggle fullscreen"><ScreenGlyph/></button>
    </div>
  </div>;
}

function rectTransform(target, origin) {
  if (!origin || !origin.width || !origin.height) return {x: 0, y: 16, scaleX: .96, scaleY: .96};
  return {
    x: origin.left + origin.width / 2 - target.left - target.width / 2,
    y: origin.top + origin.height / 2 - target.top - target.height / 2,
    scaleX: origin.width / target.width,
    scaleY: origin.height / target.height,
  };
}

export function MediaViewerProvider({children}) {
  const dialog = useRef(null);
  const panel = useRef(null);
  const shade = useRef(null);
  const closeButton = useRef(null);
  const timeline = useRef(null);
  const origin = useRef(null);
  const returnFocus = useRef(null);
  const [selection, setSelection] = useState(null);
  const [ready, setReady] = useState(false);
  const [closing, setClosing] = useState(false);

  const openMedia = useCallback((media, title, trigger) => {
    if (dialog.current.open) return;
    origin.current = trigger;
    returnFocus.current = document.activeElement?.matches('button, a') ? document.activeElement : trigger;
    setClosing(false);
    setSelection({media, title});
  }, []);

  const requestClose = useCallback(() => {
    if (dialog.current.open) setClosing(true);
  }, []);

  useLayoutEffect(() => {
    if (!selection) return;
    const surface = dialog.current;
    const picture = panel.current;
    surface.showModal();
    closeButton.current.focus({preventScroll: true});
    const target = picture.getBoundingClientRect();
    const source = origin.current?.getBoundingClientRect();
    const duration = reducedMotion() ? 0 : .58;
    timeline.current = gsap.timeline({onComplete: () => setReady(true)})
      .fromTo(shade.current, {opacity: 0}, {opacity: 1, duration: duration * .8, ease: 'power2.out'}, 0)
      .fromTo(picture, {...rectTransform(target, source), opacity: .72}, {
        x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration, ease: 'power3.inOut',
      }, 0)
      .fromTo(closeButton.current, {opacity: 0, rotation: -45}, {opacity: 1, rotation: 0, duration: duration * .6}, duration * .5);
    return () => {
      timeline.current?.kill();
      if (surface.open) surface.close();
    };
  }, [selection]);

  useLayoutEffect(() => {
    if (!closing || !selection) return;
    timeline.current?.kill();
    const picture = panel.current;
    const transform = picture.style.transform;
    picture.style.transform = 'none';
    const target = picture.getBoundingClientRect();
    picture.style.transform = transform;
    const source = origin.current?.isConnected ? origin.current.getBoundingClientRect() : null;
    const trigger = returnFocus.current;
    const duration = reducedMotion() ? 0 : .48;
    timeline.current = gsap.timeline({onComplete: () => {
      dialog.current.close();
      setReady(false);
      setSelection(null);
      setClosing(false);
      trigger?.focus({preventScroll: true});
    }})
      .to(closeButton.current, {opacity: 0, rotation: 45, duration: duration * .45}, 0)
      .to(shade.current, {opacity: 0, duration, ease: 'power2.in'}, 0)
      .to(picture, {...rectTransform(target, source), opacity: 0, duration, ease: 'power3.inOut'}, 0);
  }, [closing, selection]);

  return <MediaViewerContext.Provider value={{openMedia, viewerOpen: Boolean(selection)}}>
    {children}
    <dialog className="media-dialog" ref={dialog} aria-label={selection?.title || 'Media viewer'}
      onCancel={event => { event.preventDefault(); requestClose(); }}>
      <div className="viewer-shade" ref={shade} aria-hidden="true"/>
      <div className="viewer-stage" onClick={event => { if (event.target === event.currentTarget) requestClose(); }}>
        {selection && <div className="viewer-panel" ref={panel} data-kind={selection.media.kind}
          style={{'--media-aspect': selection.media.width / selection.media.height}}>
          <button type="button" className="viewer-close" ref={closeButton} onClick={requestClose} aria-label="Close media">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </button>
          {selection.media.kind === 'video'
            ? <Player media={selection.media} title={selection.title} enabled={ready && !closing}/>
            : <MediaImage media={selection.media} sizes="(max-width: 700px) 92vw, 85vw" eager/>}
        </div>}
      </div>
    </dialog>
  </MediaViewerContext.Provider>;
}

export const useMediaViewer = () => useContext(MediaViewerContext);

export function MediaTile({media, title, className = '', children, showPlay = true, sizes}) {
  const {openMedia} = useMediaViewer();
  return <button type="button" className={`media-tile ${className}`}
    aria-label={media.kind === 'video' ? `Open film: ${title}` : `Enlarge photo: ${media.alt}`}
    onClick={event => { openMedia(media, title, event.currentTarget) }}>
    {children || <MediaImage media={media} sizes={sizes}/>}
    {media.kind === 'video' && showPlay && <span className="play-icon"><PlayGlyph/></span>}
  </button>;
}
