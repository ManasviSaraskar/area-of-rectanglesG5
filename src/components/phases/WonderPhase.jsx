// src/components/phases/WonderPhase.jsx
// Phase 1 — Curiosity hook with bedroom carpet narrative + ElevenLabs narration

import { useEffect, useRef, useState, useCallback } from 'react';
import { narrate, stopNarration, think, ask, cheer } from '../../hooks/useAudio';

const WONDER_SEGMENTS = [
  think("Sarah wants to put a new carpet in her bedroom."),
  ask("How does she know how big a carpet to buy?"),
  cheer("Let us find out what area really means!"),
];

export default function WonderPhase({ audioEnabled, onNext }) {
  const [stage, setStage] = useState(0);
  const [particles, setParticles] = useState([]);
  const abortRef = useRef(null);

  useEffect(() => {
    const p = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      emoji: ['📐', '🟦', '🟩', '🛏️'][i % 4],
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 12,
      size: 1.2 + Math.random() * 1.5,
    }));
    setParticles(p);
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 300);
    const t2 = setTimeout(() => setStage(2), 1200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const narrated = useRef(false);
  useEffect(() => {
    if (stage >= 1 && audioEnabled && !narrated.current) {
      narrated.current = true;
      const controller = new AbortController();
      abortRef.current = controller;
      narrate(WONDER_SEGMENTS, { signal: controller.signal });
    }
  }, [stage, audioEnabled]);

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
      stopNarration();
    };
  }, []);

  const handleDiscover = useCallback(() => {
    if (abortRef.current) abortRef.current.abort();
    stopNarration();
    onNext();
  }, [onNext]);

  return (
    <div className="wonder-phase">
      <div className="wonder-particles">
        {particles.map(p => (
          <span key={p.id} className="wonder-particle" style={{
            left: `${p.x}%`, top: `${p.y}%`,
            animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`,
            fontSize: `${p.size}rem`,
          }}>{p.emoji}</span>
        ))}
      </div>
      <div className="wonder-content">
        <div className={`wonder-qmark ${stage >= 1 ? 'revealed' : ''}`}>
          <span className="wonder-qmark-icon">?</span>
          <div className="wonder-qmark-glow" />
        </div>
        <div className={`wonder-mascot ${stage >= 1 ? 'visible' : ''}`}>
          <div className="mascot thinking">🤖</div>
          <div className="speech-bubble wonder-bubble">Hmm... I wonder... 🤔</div>
        </div>
        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`}>
          <div className="wonder-emoji">🛏️</div>
          <h2 className="wonder-question-text">Sarah wants to put a new carpet in her bedroom. How does she know how big a carpet to buy?</h2>
          <p className="wonder-subtext">Let us find out what area really means!</p>
        </div>
        <button className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`} onClick={handleDiscover} id="discover-btn">
          <span className="wonder-btn-sparkle">✨</span>
          Let's Discover!
          <span className="wonder-btn-sparkle">✨</span>
        </button>
      </div>
    </div>
  );
}
