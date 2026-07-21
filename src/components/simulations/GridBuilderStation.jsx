// src/components/simulations/GridBuilderStation.jsx
// Station B — Pictorial: pick the card that matches the target area

import { useState } from 'react';
import AreaGridDiagram from '../shared/AreaGridDiagram';
import Mascot from '../shared/Mascot';

const ROUNDS = [
  {
    targetArea: 6,
    cards: [
      { length: 3, width: 2, area: 6, emoji: '🟦', correct: true },
      { length: 4, width: 2, area: 8, emoji: '🟩', correct: false },
      { length: 2, width: 2, area: 4, emoji: '🟨', correct: false },
      { length: 3, width: 3, area: 9, emoji: '🟧', correct: false },
    ],
  },
  {
    targetArea: 20,
    cards: [
      { length: 5, width: 4, area: 20, emoji: '🟩', correct: true },
      { length: 6, width: 4, area: 24, emoji: '🟦', correct: false },
      { length: 4, width: 4, area: 16, emoji: '🟨', correct: false },
      { length: 5, width: 5, area: 25, emoji: '🟧', correct: false },
    ],
  },
  {
    targetArea: 30,
    cards: [
      { length: 6, width: 5, area: 30, emoji: '🟨', correct: true },
      { length: 7, width: 5, area: 35, emoji: '🟦', correct: false },
      { length: 5, width: 5, area: 25, emoji: '🟩', correct: false },
      { length: 6, width: 6, area: 36, emoji: '🟧', correct: false },
    ],
  },
];

export default function GridBuilderStation({ round = 0, onComplete }) {
  const config = ROUNDS[Math.min(round, ROUNDS.length - 1)];
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [stationBPerfect, setStationBPerfect] = useState(true);

  function handleSelect(idx) {
    if (submitted) return;
    setSelected(idx);
  }

  function handleCheck() {
    if (selected === null) return;
    const isCorrect = config.cards[selected].correct;
    if (!isCorrect) setStationBPerfect(false);
    setSubmitted(true);
    if (isCorrect) {
      setTimeout(() => onComplete({ stationBPerfect }), 1300);
    }
  }

  function handleRetry() {
    setSelected(null);
    setSubmitted(false);
  }

  const selectedCard = selected !== null ? config.cards[selected] : null;
  const isCorrect = submitted && selectedCard?.correct;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, width: '100%' }}>
      {/* Target */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, var(--color-primary-light), var(--color-purple-light))',
        border: '2px solid var(--color-primary)',
        textAlign: 'center',
        padding: '16px 24px',
        width: '100%',
      }}>
        <p style={{ fontWeight: 700, color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: 4 }}>
          Look at these grids. Which one matches the area we are looking for?
        </p>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--color-primary)' }}>
          🎯 {config.targetArea} <span style={{ fontSize: '1rem' }}>square units</span>
        </div>
      </div>

      {/* Grid cards */}
      <div className="grid-cards-grid">
        {config.cards.map((card, idx) => (
          <div
            key={idx}
            className={`grid-card
              ${selected === idx && !submitted ? 'selected' : ''}
              ${submitted && card.correct ? 'correct' : ''}
              ${submitted && selected === idx && !card.correct ? 'wrong' : ''}
            `}
            onClick={() => handleSelect(idx)}
            role="button"
            aria-label={`Grid ${card.length} by ${card.width}`}
            id={`grid-card-${idx}`}
          >
            <AreaGridDiagram
              length={card.length}
              width={card.width}
              tileEmoji={card.emoji}
              size="small"
              showLabel={false}
              animated={submitted && card.correct}
            />
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--color-text-muted)' }}>
              {card.length} × {card.width} = {submitted ? card.area : '?'}
            </div>
            {submitted && card.correct && (
              <span style={{ position: 'absolute', top: 6, right: 8, fontSize: '1.2rem' }}>✅</span>
            )}
            {submitted && selected === idx && !card.correct && (
              <span style={{ position: 'absolute', top: 6, right: 8, fontSize: '1.2rem' }}>❌</span>
            )}
          </div>
        ))}
      </div>

      <Mascot mood={isCorrect ? 'celebrating' : submitted && !isCorrect ? 'encouraging' : 'idle'} size={75} />

      {!submitted ? (
        <button
          className="btn btn-primary"
          onClick={handleCheck}
          disabled={selected === null}
          id="station-b-check-btn"
        >
          Check My Answer ✓
        </button>
      ) : isCorrect ? (
        <div style={{
          background: 'var(--color-green-light)', border: '2px solid var(--color-green)',
          borderRadius: 'var(--radius-md)', padding: '12px 24px',
          fontWeight: 800, color: 'var(--color-green-dark)',
          animation: 'bounceIn 400ms both',
        }}>
          🎉 Correct! {config.cards.find(c => c.correct)?.length} × {config.cards.find(c => c.correct)?.width} = {config.targetArea}!
        </div>
      ) : (
        <div style={{ marginTop: 16 }}>
          <div className="simulate-tip">
            <span className="hint-icon">💡</span>
            <span>Count the squares carefully! Multiply columns × rows.</span>
          </div>
          <button className="btn btn-outline" onClick={handleRetry} id="station-b-retry-btn">
            ↺ Try Again
          </button>
        </div>
      )}
    </div>
  );
}
