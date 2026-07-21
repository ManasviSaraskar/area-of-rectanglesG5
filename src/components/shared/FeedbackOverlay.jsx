// src/components/shared/FeedbackOverlay.jsx
// Correct/incorrect modal overlay with XP animation

import { useEffect, useState } from 'react';
import Mascot from './Mascot';

export default function FeedbackOverlay({ isCorrect, xpEarned, explanation, onContinue }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 50);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <div className="overlay" onClick={onContinue}>
      <div
        className={`overlay-card ${isCorrect ? 'card-glow-green' : 'card-glow-red'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mascot-container" style={{ marginBottom: 12 }}>
          <Mascot mood={isCorrect ? 'celebrating' : 'encouraging'} size={90} />
        </div>

        <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>
          {isCorrect ? '🎉' : '🔢'}
        </div>

        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.6rem',
          color: isCorrect ? 'var(--color-green-dark)' : 'var(--color-red-dark)',
          marginBottom: 8,
        }}>
          {isCorrect ? 'Fantastic!' : 'Not quite!'}
        </h2>

        {isCorrect && (
          <div className="stat-pill xp-badge" style={{ justifyContent: 'center', fontSize: '1.1rem', margin: '0 auto 12px' }}>
            <span className="stat-icon">✨</span>
            +{xpEarned} XP earned!
          </div>
        )}

        {explanation && !isCorrect && (
          <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: 12, fontWeight: 600 }}>
            {explanation}
          </p>
        )}

        <button className={`btn ${isCorrect ? 'btn-green' : 'btn-primary'}`} onClick={onContinue}>
          {isCorrect ? 'Keep Going! →' : 'Try Again →'}
        </button>
      </div>
    </div>
  );
}
