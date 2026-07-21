// src/components/simulations/TileYardStation.jsx
// Station A — Concrete: tap unit tiles to fill a rectangle

import { useState } from 'react';
import Mascot from '../shared/Mascot';

const ROUNDS = [
  { length: 3, width: 2, tileEmoji: '🟦', theme: 'Flower Bed 🌸' },
  { length: 4, width: 3, tileEmoji: '🟩', theme: 'Veggie Patch 🥦' },
  { length: 5, width: 3, tileEmoji: '🟨', theme: 'Sandbox Area 🏖️' },
];

export default function TileYardStation({ round = 0, onComplete }) {
  const config = ROUNDS[Math.min(round, ROUNDS.length - 1)];
  const totalCells = config.length * config.width;

  const [placed, setPlaced] = useState(() => Array(totalCells).fill(false));
  const [feedback, setFeedback] = useState(null); // 'success' | 'shake'
  const [tileCount, setTileCount] = useState(totalCells);

  const filledCount = placed.filter(Boolean).length;
  const allFilled = filledCount === totalCells;

  function handleCellClick(idx) {
    if (placed[idx]) return;
    if (tileCount === 0) return;
    const next = [...placed];
    next[idx] = true;
    setPlaced(next);
    setTileCount(t => t - 1);
  }

  function handleSubmit() {
    if (!allFilled) {
      setFeedback('shake');
      setTimeout(() => setFeedback(null), 700);
      return;
    }
    setFeedback('success');
    setTimeout(() => onComplete(), 1200);
  }

  function handleReset() {
    setPlaced(Array(totalCells).fill(false));
    setTileCount(totalCells);
    setFeedback(null);
  }

  return (
    <div className="tile-yard-area">
      <div className="card" style={{ textAlign: 'center', width: '100%', padding: '16px' }}>
        <div style={{ fontWeight: 800, color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: 4 }}>
          {config.theme}
        </div>
        <div style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '1rem', marginBottom: 12 }}>
          Tap tiles to fill the rectangle! No gaps! 📐
        </div>

        {/* Progress counter */}
        <div className="stat-pill" style={{ justifyContent: 'center', margin: '0 auto 16px', width: 'fit-content' }}>
          <span className="stat-icon">🟦</span>
          Tiles placed: {filledCount} / {totalCells}
        </div>

        {/* The tile grid */}
        <div className={feedback === 'shake' ? 'highlight-wrong' : ''}>
          <div className="tile-grid-wrapper">
            <div
              className="tile-grid"
              style={{ gridTemplateColumns: `repeat(${config.length}, 52px)` }}
            >
              {placed.map((filled, idx) => (
                <div
                  key={idx}
                  className={`tile-cell ${filled ? 'filled' : ''}`}
                  onClick={() => handleCellClick(idx)}
                  role="button"
                  aria-label={`Cell ${idx + 1}${filled ? ' filled' : ''}`}
                >
                  {filled ? config.tileEmoji : ''}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Formula label */}
        <div style={{ marginTop: 12, fontWeight: 800, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
          {config.length} columns × {config.width} rows = {allFilled ? <span style={{ color: 'var(--color-green-dark)' }}>{totalCells} sq units ✓</span> : '? sq units'}
        </div>
      </div>

      {/* Mascot */}
      <Mascot mood={feedback === 'success' ? 'celebrating' : allFilled ? 'happy' : 'idle'} size={80} />

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 12 }}>
        <button className="btn btn-outline" onClick={handleReset} id="station-a-reset-btn">
          ↺ Reset
        </button>
        <button
          className={`btn ${allFilled ? 'btn-green' : 'btn-primary'}`}
          onClick={handleSubmit}
          disabled={!allFilled}
          id="station-a-submit-btn"
        >
          {allFilled ? '✓ Done!' : `Fill all ${totalCells - filledCount} cells`}
        </button>
      </div>

      {feedback === 'success' && (
        <div style={{
          background: 'var(--color-green-light)', border: '2px solid var(--color-green)',
          borderRadius: 'var(--radius-md)', padding: '12px 20px',
          fontWeight: 800, color: 'var(--color-green-dark)', fontSize: '1rem',
          animation: 'bounceIn 400ms both',
        }}>
          🎉 Perfect! You covered the whole shape — that's the area!
        </div>
      )}
    </div>
  );
}
