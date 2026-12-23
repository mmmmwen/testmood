import { useEffect, useRef, useState } from 'react';
import Footer from '../components/Footer.jsx';
import InputCard from '../components/InputCard.jsx';
import NavBar from '../components/NavBar.jsx';
import PageHeading from '../components/PageHeading.jsx';
import ResultCard from '../components/ResultCard.jsx';
import { playEntranceAnimation, playResultAnimation } from '../animations.js';
import site from '../site.js';

export default function MoodPage() {
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);

  useEffect(() => {
    playEntranceAnimation();
  }, []);

  useEffect(() => {
    if (result && resultRef.current) {
      playResultAnimation(resultRef.current);
    }
  }, [result]);

  return (
    <>
      <NavBar route="/" />
      <PageHeading
        eyebrow={site.home.eyebrow}
        title={site.home.title}
        subtitle={site.home.subtitle}
      />

      <main className="card" aria-label={site.home.cardAriaLabel}>
        <InputCard onResult={setResult} />
        {result && <ResultCard ref={resultRef} result={result} />}
      </main>
      <Footer />
    </>
  );
}
