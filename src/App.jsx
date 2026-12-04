import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Routes, Route, useLocation, Link} from 'react-router-dom';
import {Header, Footer} from './components/UI';
import {Intro} from './components/Brand';
import {MediaViewerProvider} from './components/MediaViewer';
import {PortfolioProvider} from './data/Portfolio';
import {useMotion, useHoverMotion} from './hooks/useMotion';
import {goToPosition, useSmoothScroll} from './hooks/useSmoothScroll';
import Home from './pages/Home';
import Work from './pages/Work';
import Project from './pages/Project';
import About from './pages/About';
import Contact from './pages/Contact';

export default function App() {
  const root = useRef(null);
  const main = useRef(null);
  const location = useLocation();
  const [intro, setIntro] = useState(true);
  const finishIntro = useCallback(() => setIntro(false), []);
  useSmoothScroll();
  useMotion(root, location.pathname, !intro);
  useHoverMotion(root);

  useEffect(() => {
    const page = location.pathname.split('/')[1];
    document.title = 'Yahya Zakaria — ' + (page ? page[0].toUpperCase() + page.slice(1) : 'Photographer & Filmmaker');
    if (location.hash) return;
    goToPosition(0, {immediate: true});
    if (!intro) main.current?.focus({preventScroll: true});
  }, [location.pathname, intro]);

  return <PortfolioProvider><div ref={root} className="site-root" data-intro={intro}>
    <MediaViewerProvider>
      <div className="site-content" inert={intro ? '' : undefined}>
        <a className="skip-link" href="#main" onClick={event => {event.preventDefault(); main.current?.focus();}}>Skip to Content</a>
        <Header/>
        <main id="main" data-route={location.pathname === '/' ? 'home' : 'interior'} ref={main} tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Home/>}/>
            <Route path="/work" element={<Work/>}/>
            <Route path="/work/:id" element={<Project key={location.pathname}/>}/>
            <Route path="/about" element={<About/>}/>
            <Route path="/contact" element={<Contact/>}/>
            <Route path="*" element={<section className="shell page-section"><h1>Page Not Found</h1><Link to="/">Back to Home</Link></section>}/>
          </Routes>
        </main>
        <Footer/>
      </div>
      {intro && <Intro onComplete={finishIntro}/>}
    </MediaViewerProvider>
  </div></PortfolioProvider>;
}
