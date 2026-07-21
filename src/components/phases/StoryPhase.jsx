// src/components/phases/StoryPhase.jsx
// Phase 2 — Illustrated narrative panels, slide-in animation, ElevenLabs narration

import { useState, useEffect, useCallback, useRef } from 'react';
import { narrate, stopNarration, say, emphasize } from '../../hooks/useAudio';
import { STORY_PANELS } from '../../data/storyContent';

const STORY_SEGMENTS = [
  say("John and Mike want to cover a garden bed with square tiles."),
  say("Each tile is the same size — we call it a unit square."),
  emphasize("Four tiles in a row. Three rows. Count them: four, eight, twelve!"),
  say("So area equals length times width. Four times three equals twelve square units."),
  say("Sarah uses the same idea to size her bedroom carpet."),
];

export default function StoryPhase({ audioEnabled, onNext }) {
  const [slide, setSlide] = useState(0);
  const [anim, setAnim] = useState(false);
  const [textVis, setTextVis] = useState(false);
  const [hlVis, setHlVis] = useState(false);
  const narrationRef = useRef(null);

  const s = STORY_PANELS[slide];
  const isLast = slide === STORY_PANELS.length - 1;
  const pct = ((slide + 1) / STORY_PANELS.length) * 100;

  useEffect(() => {
    setTextVis(false); setHlVis(false);
    const t1 = setTimeout(() => setTextVis(true), 100);
    const t2 = setTimeout(() => setHlVis(true), 800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [slide]);

  useEffect(() => {
    if (textVis && audioEnabled) {
      const controller = new AbortController();
      narrationRef.current = controller;
      const seg = STORY_SEGMENTS[slide];
      if (seg) {
        narrate([seg], { signal: controller.signal });
      }
    }
    return () => {
      if (narrationRef.current) {
        narrationRef.current.abort();
      }
      stopNarration();
    };
  }, [textVis, slide, audioEnabled]);

  const goNext = useCallback(() => {
    if (anim) return;
    if (narrationRef.current) narrationRef.current.abort();
    stopNarration();
    setAnim(true);
    setTimeout(() => {
      if (isLast) {
        onNext();
      } else {
        setSlide(i => i + 1);
      }
      setAnim(false);
    }, 400);
  }, [anim, isLast, onNext]);

  const goPrev = useCallback(() => {
    if (anim || slide === 0) return;
    if (narrationRef.current) narrationRef.current.abort();
    stopNarration();
    setAnim(true);
    setTimeout(() => { setSlide(i => i - 1); setAnim(false); }, 400);
  }, [anim, slide]);

  return (
    <div className="story-phase">
      <div className="story-progress">
        <div className="story-progress-bar"><div className="story-progress-fill" style={{ width: `${pct}%` }} /></div>
        <span className="story-progress-label">{slide + 1} / {STORY_PANELS.length}</span>
      </div>
      <div className={`story-card ${anim ? 'flipping' : ''}`}>
        <div className="story-image-section">
          <img src={s.imagePath} alt={s.title} className="story-image" onError={(e) => { e.target.style.display = 'none'; }} />
          <div className="story-image-overlay">
            <h2 className="story-title">{s.title}</h2>
          </div>
        </div>
        <div className="story-text-section">
          <p className={`story-text ${textVis ? 'revealed' : ''}`}>{s.text}</p>
          <div className={`story-highlight ${hlVis ? 'visible' : ''}`}>
            ✨ {s.highlight} ✨
          </div>
        </div>
      </div>
      <div className="story-nav">
        <button className="btn btn-outline btn-sm" onClick={goPrev} disabled={slide === 0} style={{ opacity: slide === 0 ? 0.3 : 1 }}>← Back</button>
        <div className="story-dots">
          {STORY_PANELS.map((_, i) => (<div key={i} className={`story-dot ${i === slide ? 'active' : i < slide ? 'completed' : ''}`} />))}
        </div>
        <button className={`btn ${isLast ? 'btn-green' : 'btn-primary'} btn-sm`} onClick={goNext}>
          {isLast ? "🚀 Let's Simulate!" : 'Next →'}
        </button>
      </div>
    </div>
  );
}
