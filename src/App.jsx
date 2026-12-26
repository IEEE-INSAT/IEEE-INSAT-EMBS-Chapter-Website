import { lazy, memo, Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import { PLACE, nameOf, tidy } from './lib/places.js';
import { createScope } from './lib/scope.js';
import { startShell } from './lib/shell.js';

// Each page is its own file, downloaded when it is opened. Three.js comes only with Home and About us.
const Home = lazy(() => import('./pages/Home.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Events = lazy(() => import('./pages/Events.jsx'));
const Activities = lazy(() => import('./pages/Activities.jsx'));
const PAGES = { home: Home, about: About, events: Events, activities: Activities };

export default function App() {
  const location = useLocation(), navigate = useNavigate();
  const shell = useRef(null);
  const name = nameOf(location.pathname, location.hash);
  const better = name && tidy(location.pathname, location.hash, name);

  useLayoutEffect(() => {
    const s = createScope(); shell.current = startShell(s, navigate);
    return () => s.stop();
  }, [navigate]);

  if (!name) return <Shell><Navigate to="/" replace /></Shell>;          // unknown address: Home
  if (better) return <Shell><Navigate to={better} replace /></Shell>;    // old link such as /#about: its new address

  const Page = PAGES[PLACE[name]];
  return (
    <Shell>
      <Suspense fallback={<div className="page-loading" aria-hidden="true" />}>
        <Page key={PLACE[name]} />
        <Arrive go={shell} name={name} at={location.key} />
      </Suspense>
    </Shell>
  );
}

// The menu and the footer are drawn once: the page scripts add classes to them, which a new render must not undo.
const FixedHeader = memo(Header), FixedFooter = memo(Footer);
function Shell({ children }) {
  return <><FixedHeader />{children}<FixedFooter /></>;
}

// Rendered after the page, so its effect runs once the page has started: then the shell moves to the right place.
function Arrive({ go, name, at }) {
  useEffect(() => { go.current?.go(name); }, [go, name, at]);
  return null;
}
