// src/components/phases/SimulatePhase.jsx
// Phase 3 — 3 STATIC simulation stations for Area (no dynamic generation)

import React, { useState, useCallback, useEffect } from 'react';

// ─── Sound helpers ─────────────────────────────────────────────
let sharedAudioCtx = null;

function playTone(freq, dur = 0.12, type = 'triangle', vol = 0.35) {
  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume();
    }
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.connect(gain); gain.connect(sharedAudioCtx.destination);
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, sharedAudioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, sharedAudioCtx.currentTime + dur);
    osc.start(); osc.stop(sharedAudioCtx.currentTime + dur);
  } catch { /* ignore */ }
}
const sounds = {
  pop:  () => playTone(700, 0.07, 'triangle', 0.3),
  bloom:() => [523, 659, 784].forEach((f, i) => setTimeout(() => playTone(f, 0.14, 'sine', 0.35), i * 70)),
  done: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 0.18, 'sine', 0.4), i * 90)),
  correct: () => [659, 784, 1047].forEach((f, i) => setTimeout(() => playTone(f, 0.14, 'sine', 0.35), i * 80)),
  wrong:() => playTone(220, 0.28, 'sawtooth', 0.2),
};

const STATIONS = [
  { id: 0, title: 'Plant the Garden', icon: '🌱' },
  { id: 1, title: 'Spot the Rectangle', icon: '👁️' },
  { id: 2, title: 'Area Formula', icon: '📝' },
];

// ─── STATIC ROUNDS ────────────────────────────────────────────
// Station 1: static garden grids (rows × cols)
const S1_ROUNDS = [
  { rows: 2, cols: 3 },  // 6 tiles total
  { rows: 3, cols: 3 },  // 9 tiles
  { rows: 2, cols: 4 },  // 8 tiles
];

// Station 2: static choices — each round has a target area + 3 options
const S2_ROUNDS = [
  { target: 8,  opts: [{ r:2, c:4, ok:true }, { r:3, c:3, ok:false }, { r:2, c:3, ok:false }] },
  { target: 9,  opts: [{ r:3, c:2, ok:false }, { r:3, c:3, ok:true  }, { r:4, c:2, ok:false }] },
  { target: 12, opts: [{ r:3, c:4, ok:true  }, { r:3, c:3, ok:false }, { r:4, c:4, ok:false }] },
];

// Station 3: static formula problems
const S3_ROUNDS = [
  { rows: 3, cols: 4 },   // 12
  { rows: 2, cols: 5 },   // 10
  { rows: 4, cols: 3 },   // 12 – different orientation
];

// ═══════════════════════════════════════════════════
// STATION 1: Plant the Garden (Concrete)
// ═══════════════════════════════════════════════════
function Station1({ onNext }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [cells, setCells] = useState(() => Array(S1_ROUNDS[0].rows * S1_ROUNDS[0].cols).fill(''));

  const { rows, cols } = S1_ROUNDS[roundIdx];
  const total = rows * cols;
  const placed = cells.filter(c => c !== '').length;
  const allBloomed = cells.every(c => c === 'bloomed');

  // Reset cells when round changes
  useEffect(() => {
    setCells(Array(S1_ROUNDS[roundIdx].rows * S1_ROUNDS[roundIdx].cols).fill(''));
  }, [roundIdx]);

  // Bloom animation once all placed
  useEffect(() => {
    const allPlaced = cells.every(c => c !== '') && cells.some(c => c === 'placed');
    if (!allPlaced) return;
    sounds.done();
    cells.forEach((_, i) => {
      setTimeout(() => {
        setCells(prev => {
          const next = [...prev];
          if (next[i] === 'placed') next[i] = 'bloomed';
          return next;
        });
        sounds.bloom();
      }, i * 100 + 150);
    });
  }, [cells.filter(c => c !== '').length === total && cells.some(c => c === 'placed')]);

  const handleClick = (i) => {
    if (cells[i] !== '') return;
    sounds.pop();
    setCells(prev => { const n = [...prev]; n[i] = 'placed'; return n; });
  };

  const handleNext = () => {
    if (roundIdx < S1_ROUNDS.length - 1) {
      setRoundIdx(r => r + 1);
    } else {
      onNext();
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div className="station-header"><h2>🌱 Plant the Garden</h2></div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
        Tap each square to plant a unit — fill the <strong style={{ color: 'var(--gold)' }}>{rows}×{cols}</strong> garden!
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 44px)`,
        gap: 6,
        justifyContent: 'center',
        margin: '16px 0',
      }}>
        {cells.map((state, i) => (
          <div key={i} onClick={() => handleClick(i)} style={{
            width: 44, height: 44,
            border: `2px ${state !== '' ? 'solid' : 'dashed'} ${state !== '' ? 'var(--green)' : 'rgba(255,255,255,0.2)'}`,
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: state === '' ? 'pointer' : 'default',
            background: state === 'bloomed' ? 'rgba(76,175,80,0.3)' : state === 'placed' ? 'rgba(76,175,80,0.1)' : 'rgba(255,255,255,0.03)',
            fontSize: '1.5rem',
            transition: 'all 0.18s ease',
            transform: state === 'bloomed' ? 'scale(1.1)' : 'scale(1)',
          }}>
            {state === 'bloomed' ? '🌸' : state === 'placed' ? '🌱' : ''}
          </div>
        ))}
      </div>

      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 8 }}>
        {placed} / {total} planted
      </p>

      {allBloomed && (
        <div style={{ animation: 'bounceIn 0.5s', marginTop: 8 }}>
          <div className="group-diagram-label" style={{ marginBottom: 14 }}>
            🌸 Area = {rows} × {cols} = <strong style={{ color: 'var(--gold)' }}>{total}</strong> square units!
          </div>
          <button className={`btn ${roundIdx < S1_ROUNDS.length - 1 ? 'btn-outline' : 'btn-primary'}`} onClick={handleNext}>
            {roundIdx < S1_ROUNDS.length - 1 ? 'Try Another →' : 'Next Station →'}
          </button>
        </div>
      )}
      <div style={{ marginTop: 12, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Round {roundIdx + 1} / {S1_ROUNDS.length}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
// STATION 2: Spot the Rectangle (Pictorial)
// ═══════════════════════════════════════════════════
function MiniGrid({ rows, cols, highlight }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, 20px)`,
      gap: 3,
      justifyContent: 'center',
      margin: '8px auto',
    }}>
      {Array.from({ length: rows * cols }).map((_, i) => (
        <div key={i} style={{
          width: 20, height: 20,
          background: highlight ? 'rgba(76,175,80,0.6)' : 'rgba(99,102,241,0.55)',
          border: `2px solid ${highlight ? 'var(--green)' : '#6366f1'}`,
          borderRadius: 3,
        }} />
      ))}
    </div>
  );
}

function Station2({ onNext }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const answered = selectedIdx !== null;

  const { target, opts } = S2_ROUNDS[roundIdx];

  const handleSelect = (idx) => {
    if (answered) return;
    setSelectedIdx(idx);
    if (opts[idx].ok) sounds.correct(); else sounds.wrong();
  };

  const handleNext = () => {
    setSelectedIdx(null);
    if (roundIdx < S2_ROUNDS.length - 1) setRoundIdx(r => r + 1); else onNext();
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div className="station-header"><h2>👁️ Spot the Rectangle</h2></div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
        Which rectangle has an area of <strong style={{ color: 'var(--gold)' }}>{target}</strong> square units?
      </p>

      <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
        {opts.map((opt, idx) => {
          const isSelected = selectedIdx === idx;
          const isCorrect = answered && opt.ok;
          const isWrong = answered && isSelected && !opt.ok;
          return (
            <div key={idx} onClick={() => handleSelect(idx)} style={{
              padding: '14px 16px',
              border: `2px solid ${isCorrect ? 'var(--green)' : isWrong ? 'var(--red)' : 'rgba(255,255,255,0.15)'}`,
              borderRadius: 16,
              background: isCorrect ? 'rgba(76,175,80,0.15)' : isWrong ? 'rgba(239,83,80,0.12)' : isSelected ? 'rgba(255,193,7,0.1)' : 'rgba(255,255,255,0.04)',
              cursor: answered ? 'default' : 'pointer',
              transition: 'all 0.2s',
              transform: isCorrect ? 'scale(1.06)' : 'scale(1)',
              minWidth: 100,
            }}>
              <MiniGrid rows={opt.r} cols={opt.c} highlight={isCorrect} />
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 700, marginTop: 6 }}>
                {opt.r} × {opt.c} = {opt.r * opt.c}
              </div>
              {isCorrect && <div style={{ color: 'var(--green)', fontSize: '0.8rem', fontWeight: 700 }}>✅ Correct!</div>}
              {isWrong && <div style={{ color: 'var(--red)', fontSize: '0.8rem', fontWeight: 700 }}>❌ Not {target}</div>}
            </div>
          );
        })}
      </div>

      {answered && (
        <div style={{ marginTop: 20, animation: 'bounceIn 0.5s' }}>
          <button className={`btn ${roundIdx < S2_ROUNDS.length - 1 ? 'btn-outline' : 'btn-primary'}`} onClick={handleNext}>
            {roundIdx < S2_ROUNDS.length - 1 ? 'Try Another →' : 'Next Station →'}
          </button>
        </div>
      )}
      <div style={{ marginTop: 14, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Round {roundIdx + 1} / {S2_ROUNDS.length}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
// STATION 3: Area Formula — static, small garden grid
// ═══════════════════════════════════════════════════
function GardenGrid({ rows, cols }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, 34px)`,
      gap: 4,
      justifyContent: 'center',
      margin: '8px auto 16px',
    }}>
      {Array.from({ length: rows * cols }).map((_, i) => (
        <div key={i} style={{
          width: 34, height: 34,
          background: 'rgba(76,175,80,0.18)',
          border: '2px solid rgba(76,175,80,0.5)',
          borderRadius: 6,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.1rem',
        }}>
          🌼
        </div>
      ))}
    </div>
  );
}

function Station3({ onComplete }) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [done, setDone] = useState(false);
  const [shake, setShake] = useState(false);

  const { rows, cols } = S3_ROUNDS[roundIdx];
  const total = rows * cols;

  const handleNumClick = (n) => {
    if (done) return;
    const newVal = inputVal + n;
    setInputVal(newVal);

    if (parseInt(newVal) === total) {
      setDone(true);
      sounds.done();
    } else if (newVal.length >= String(total).length) {
      sounds.wrong();
      setShake(true);
      setTimeout(() => { setInputVal(''); setShake(false); }, 450);
    }
  };

  const handleNext = () => {
    if (roundIdx < S3_ROUNDS.length - 1) {
      setRoundIdx(r => r + 1);
      setInputVal('');
      setDone(false);
    } else {
      onComplete();
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div className="station-header"><h2>📝 Area Formula</h2></div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>
        How many flowers fill this garden? Use <strong style={{ color: 'var(--gold)' }}>Length × Width</strong>!
      </p>

      <GardenGrid rows={rows} cols={cols} />

      {/* Dimension labels */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 16, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
        <span>↕ {rows} rows</span><span>|</span><span>↔ {cols} columns</span>
      </div>

      <div className="sentence-row" style={{ fontSize: '1.8rem' }}>
        <span className="sentence-label" style={{ fontSize: '1.1rem' }}>Area =</span>
        <span className="given-value">{rows}</span>
        <span className="sentence-equals">×</span>
        <span className="given-value">{cols}</span>
        <span className="sentence-equals">=</span>
        <div
          className={`blank-input ${done ? 'correct' : inputVal ? 'filled' : ''}`}
          style={{ animation: shake ? 'shake 0.4s ease' : 'none', width: 60, height: 60, fontSize: '1.8rem' }}
        >
          {inputVal || (done ? total : '?')}
        </div>
      </div>

      {!done && (
        <div className="number-pad" style={{ marginTop: 16 }}>
          {[1,2,3,4,5,6,7,8,9,0].map(n => (
            <button key={n} className="num-pad-btn" onClick={() => handleNumClick(String(n))}>{n}</button>
          ))}
          <button className="num-pad-btn" onClick={() => setInputVal('')} style={{ gridColumn: 'span 2' }}>Clear</button>
        </div>
      )}

      {done && (
        <div style={{ marginTop: 20, animation: 'bounceIn 0.5s' }}>
          <div style={{ color: 'var(--green)', fontWeight: 700, fontSize: '1.05rem', marginBottom: 14 }}>
            🌼 {rows} × {cols} = {total} flowers!
          </div>
          <button
            className={`btn ${roundIdx < S3_ROUNDS.length - 1 ? 'btn-outline' : 'btn-primary btn-lg'}`}
            onClick={handleNext}
          >
            {roundIdx < S3_ROUNDS.length - 1 ? 'Try Another →' : '🎉 Complete Simulation!'}
          </button>
        </div>
      )}

      <div style={{ marginTop: 20, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Round {roundIdx + 1} / {S3_ROUNDS.length}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════
// Main SimulatePhase
// ═══════════════════════════════════════════════════
export default function SimulatePhase({ dispatch, onNext }) {
  const [station, setStation] = useState(0);
  const [stationsComplete, setStationsComplete] = useState([false, false, false]);

  const nextStation = useCallback(() => {
    setStationsComplete(prev => { const n = [...prev]; n[station] = true; return n; });
    setStation(s => s + 1);
  }, [station]);

  const completePhase = useCallback(() => {
    dispatch({ type: 'COMPLETE_SIM_STATION', payload: { stationsComplete: [true, true, true] } });
    onNext();
  }, [dispatch, onNext]);

  return (
    <div className="simulate-phase">
      <div className="simulate-header">
        <h3 className="simulate-label">🧪 Simulate</h3>
        <p className="simulate-sublabel">Explore and discover — no wrong answers!</p>
      </div>
      <div className="progress-dots">
        {STATIONS.map((s, i) => (
          <div key={i} className="simulate-dot-wrapper">
            <div className={`progress-dot ${i === station ? 'active' : stationsComplete[i] ? 'completed' : ''}`} />
            <span className="simulate-dot-label">{s.icon}</span>
          </div>
        ))}
      </div>
      <div className="glass-card" style={{ maxWidth: 680, width: '100%', animation: 'slideUp 0.4s ease' }}>
        {station === 0 && <Station1 onNext={nextStation} />}
        {station === 1 && <Station2 onNext={nextStation} />}
        {station === 2 && <Station3 onComplete={completePhase} />}
      </div>
    </div>
  );
}
