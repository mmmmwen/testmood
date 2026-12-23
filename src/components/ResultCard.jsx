import { forwardRef } from 'react';
import { MOOD_INFO, MOOD_ORDER } from '../mood.js';
import site from '../site.js';

const ResultCard = forwardRef(function ResultCard({ result }, ref) {
  return (
    <section
      id="result"
      ref={ref}
      className={`result mood-${result.mood}`}
      aria-live="polite"
    >
      <div className="result-head">
        <div className="mood-title">
          <span className="mood-emoji" aria-hidden="true">
            {result.info.emoji}
          </span>
          <div>
            <p className="result-kicker">{site.result.kicker}</p>
            <h2>{result.info.label}</h2>
          </div>
        </div>
        <div className="strength">
          <span className="strength-num">{result.strength}%</span>
          <span className="strength-label">{site.result.strengthLabel}</span>
        </div>
      </div>

      <p className="mood-summary">{result.summary}</p>

      <div className="breakdown">
        <h3>{site.result.breakdownTitle}</h3>
        <ul className="bars">
          {MOOD_ORDER.map((key) => {
            const pct = result.shares[key];
            return (
              <li key={key} className={`bar-row mood-${key}`}>
                <span className="bar-label">{MOOD_INFO[key].label}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="bar-value">{pct}%</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="clues">
        <h3>{site.result.cluesTitle}</h3>
        <ul className="clue-list">
          {result.clues.length === 0 ? (
            <li className="clue clue-empty">{site.result.emptyClues}</li>
          ) : (
            <>
              {result.clues.slice(0, 12).map((clue, index) => (
                <li
                  key={`${clue.index}-${clue.word}-${index}`}
                  className={`clue mood-${clue.mood}`}
                  title={`${site.result.clueTitlePrefix}${MOOD_INFO[clue.mood].label}${site.result.clueTitleMiddle}${clue.weight.toFixed(2)}`}
                >
                  {clue.negated
                    ? `${clue.negWord} + ${clue.word} → ${MOOD_INFO[clue.mood].label}`
                    : clue.word}
                </li>
              ))}
              {result.clues.length > 12 && (
                <li className="clue clue-empty">
                  {`${site.result.moreCluesPrefix} ${result.clues.length - 12}${site.result.moreCluesSuffix}`}
                </li>
              )}
            </>
          )}
        </ul>
      </div>

      <p className="disclaimer">
        {site.result.disclaimer}
      </p>
    </section>
  );
});

export default ResultCard;
