// src/components/phases/StoryPhase.jsx
// Phase 2 — Illustrated narrative panels matching reference app structure

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { narrate, stopNarration, say, emphasize } from '../../hooks/useAudio';
import { STORY_PANELS } from '../../data/storyContent';

const STORY_SEGMENTS = [
  say("John and Mike want to cover a garden bed with square tiles."),
  say("Each tile is the same size — we call it a unit square."),
  emphasize("Four tiles in a row. Three rows. Count them: four, eight, twelve!"),
  say("So area equals length times width. Four times three equals twelve square units."),
  say("Sarah uses the same idea to size her bedroom carpet."),
];

export default function StoryPhase({ audioEnabled, onNext, onBack }) {
  const [slide, setSlide] = useState(0);
  const narrationRef = useRef(null);

  const s = STORY_PANELS[slide];

  useEffect(() => {
    if (audioEnabled) {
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
  }, [slide, audioEnabled]);

  const handleNext = useCallback(() => {
    if (narrationRef.current) narrationRef.current.abort();
    stopNarration();
    if (slide < STORY_PANELS.length - 1) {
      setSlide(s => s + 1);
    } else {
      onNext();
    }
  }, [slide, onNext]);

  const handleBack = useCallback(() => {
    if (narrationRef.current) narrationRef.current.abort();
    stopNarration();
    if (slide > 0) {
      setSlide(s => s - 1);
    } else if (onBack) {
      onBack();
    }
  }, [slide, onBack]);

  return (
    <div className="story-phase" style={{ paddingTop: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      <div
        className="story-card"
        style={{
          width: '100%',
          maxWidth: '1000px',
          minHeight: '500px',
          background: '#1d1f3b',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '24px',
          display: 'flex',
          overflow: 'hidden',
          flexDirection: 'row',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
        }}
      >
        {/* Left Side: Image area */}
        <div
          style={{
            flex: 1,
            position: 'relative',
            background: '#090a15',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '300px',
          }}
        >
          <img
            src={s.imagePath}
            alt={s.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              right: 0,
              width: '80px',
              background: 'linear-gradient(to left, #1d1f3b, transparent)',
            }}
          />
        </div>

        {/* Right Side: Content area */}
        <div
          style={{
            flex: 1,
            padding: '40px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            textAlign: 'left',
            zIndex: 10,
            fontSize: '1.5rem',
          }}
        >
          <motion.h2
            key={`title-${slide}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            style={{ fontSize: '2.5rem', color: '#ffb703', fontWeight: 900, marginBottom: '20px' }}
          >
            {s.title}
          </motion.h2>

          <motion.p
            key={`text-${slide}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ fontSize: '1.5rem', lineHeight: '1.6', color: 'rgba(255,255,255,0.9)', fontWeight: 500 }}
          >
            {s.text}
          </motion.p>

          {s.highlight && (
            <motion.div
              key={`hl-${slide}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                marginTop: '24px',
                padding: '12px 24px',
                background: 'rgba(255, 183, 3, 0.1)',
                border: '1px solid rgba(255, 183, 3, 0.3)',
                borderRadius: '9999px',
                color: '#ffb703',
                fontSize: '1.15rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                width: 'fit-content',
              }}
            >
              ✨ {s.highlight} ✨
            </motion.div>
          )}
        </div>
      </div>

      {/* Nav */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          width: '100%',
          maxWidth: '1152px',
          marginTop: '32px',
          padding: '0 16px',
          alignItems: 'center',
        }}
      >
        <button onClick={handleBack} className="btn btn-outline" style={{ fontSize: '1.1rem' }}>
          ← Back
        </button>
        <div style={{ display: 'flex', gap: '8px' }}>
          {STORY_PANELS.map((_, i) => (
            <div
              key={i}
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                background: i === slide ? '#ffb703' : 'rgba(255,255,255,0.2)',
                transform: i === slide ? 'scale(1.25)' : 'scale(1)',
                transition: 'all 0.3s ease',
                boxShadow: i === slide ? '0 0 8px rgba(255,183,3,0.4)' : 'none',
              }}
            />
          ))}
        </div>
        <button onClick={handleNext} className="btn btn-primary" style={{ fontSize: '1.1rem' }}>
          {slide < STORY_PANELS.length - 1 ? 'Next →' : 'To Sandbox →'}
        </button>
      </div>
    </div>
  );
}
