import { useEffect, useState } from 'react';
import AboutPage from './pages/AboutPage.jsx';
import MoodPage from './pages/MoodPage.jsx';
import site from './site.js';

function getRoute() {
  return window.location.hash === '#/about' ? '/about' : '/';
}

export default function App() {
  const [route, setRoute] = useState(getRoute);

  useEffect(() => {
    function handleHashChange() {
      setRoute(getRoute());
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <>
      <title>{site.meta.title}</title>
      <meta name="viewport" content={site.meta.viewport} />
      <meta name="description" content={site.meta.description} />
      <div className="page">
        {route === '/about' ? <AboutPage /> : <MoodPage />}
      </div>
    </>
  );
}
