// src/components/phases/ReflectPhase.jsx
// Phase 5 — Reflection, Confidence check, and final Certificate

import { useState, useCallback, useEffect, useRef } from 'react';
import { BADGES } from '../../utils/badgeEngine';

const REFLECT_QUESTIONS = [
  { q: "A garden bed has 4 rows and 3 columns of unit squares. What is its area?", options: [
    { text: "12 sq units", correct: true, emoji: "🌱" },
    { text: "7 sq units", correct: false, emoji: "❌" },
    { text: "We can't tell", correct: false, emoji: "❓" },
  ]},
  { q: "What is the formula for the area of a rectangle?", options: [
    { text: "Area = Length × Width", correct: true, emoji: "✅" },
    { text: "Area = Length + Width", correct: false, emoji: "❌" },
    { text: "Area = Length ÷ Width", correct: false, emoji: "❓" },
  ]},
  { q: "Sarah's carpet is 5 feet long and 4 feet wide. What is its area?", options: [
    { text: "20 sq feet", correct: true, emoji: "🛏️" },
    { text: "9 sq feet", correct: false, emoji: "❌" },
    { text: "10 sq feet", correct: false, emoji: "❓" },
  ]},
];

const CONFIDENCE_LEVELS = [
  { emoji: '😊', label: "I'm great at finding area!", color: '#4caf50' },
  { emoji: '🙂', label: 'I can find most areas!', color: '#ff9800' },
  { emoji: '😐', label: "I'm still learning", color: '#42a5f5' },
];

export default function ReflectPhase({ gameState }) {
  const [step, setStep] = useState(0);
  const [teachIdx, setTeachIdx] = useState(0);
  const [teachAnswered, setTeachAnswered] = useState(false);
  const [teachCorrect, setTeachCorrect] = useState(0);
  const [confidence, setConfidence] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiPieces, setConfettiPieces] = useState([]);

  const { xp = 0, maxStreak = 0, worldScores = [], badges = [] } = gameState || {};
  
  // Just compute some safe metrics
  const totalAnswered = worldScores.filter(s => s !== null).length * 5;
  const score = worldScores.reduce((a, b) => a + (b || 0), 0);
  const pct = totalAnswered > 0 ? Math.round((score / totalAnswered) * 100) : 100;

  useEffect(() => {
    if (showConfetti) {
      const pieces = Array.from({ length: 40 }, (_, i) => ({
        id: i, x: Math.random() * 100, delay: Math.random() * 2,
        color: ['#ffc107', '#e91e63', '#4caf50', '#2196f3', '#ff5722', '#9c27b0'][i % 6],
        size: 6 + Math.random() * 10, duration: 2 + Math.random() * 3,
      }));
      setConfettiPieces(pieces);
    }
  }, [showConfetti]);

  const handleTeachAnswer = useCallback((option) => {
    if (teachAnswered) return;
    setTeachAnswered(true);
    if (option.correct) setTeachCorrect(c => c + 1);
    
    setTimeout(() => {
      setTeachAnswered(false);
      if (teachIdx + 1 < REFLECT_QUESTIONS.length) {
        setTeachIdx(i => i + 1);
      } else {
        setStep(1);
      }
    }, 1500);
  }, [teachAnswered, teachIdx]);

  const handleConfidenceSelect = useCallback((idx) => {
    setConfidence(idx);
    setShowConfetti(true);
    setTimeout(() => setStep(2), 1000);
  }, []);

  // Step 0: Teach the Mascot
  if (step === 0) {
    const rq = REFLECT_QUESTIONS[teachIdx];
    return (
      <div className="reflect-phase">
        <div className="reflect-header">
          <h3 className="reflect-label">📓 Reflect</h3>
          <p className="reflect-sublabel">Teach the mascot what you learned!</p>
        </div>
        <div className="reflect-card">
          <div className="reflect-mascot-row">
            <div className="mascot thinking" style={{ width: 70, height: 70, fontSize: '2rem' }}>🤖</div>
            <div className="speech-bubble" style={{ maxWidth: 280 }}>Can you help me? {rq.q}</div>
          </div>
          <div className="reflect-options">
            {rq.options.map((opt, i) => (
              <button key={i}
                className={`reflect-option ${teachAnswered ? (opt.correct ? 'correct' : 'wrong') : ''}`}
                onClick={() => handleTeachAnswer(opt)} disabled={teachAnswered}>
                <span className="reflect-option-emoji">{opt.emoji}</span>
                <span>{opt.text}</span>
              </button>
            ))}
          </div>
          <div className="reflect-progress">
            {REFLECT_QUESTIONS.map((_, i) => (
              <div key={i} className={`reflect-dot ${i === teachIdx ? 'active' : i < teachIdx ? 'done' : ''}`} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Step 1: Confidence
  if (step === 1) {
    return (
      <div className="reflect-phase">
        <div className="reflect-card">
          <h3 className="reflect-card-title">How do you feel about Area?</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>Be honest — every answer is great!</p>
          <div className="confidence-grid">
            {CONFIDENCE_LEVELS.map((c, i) => (
              <button key={i} className={`confidence-btn ${confidence === i ? 'selected' : ''}`}
                onClick={() => handleConfidenceSelect(i)} style={{ '--conf-color': c.color }}>
                <span className="confidence-emoji">{c.emoji}</span>
                <span className="confidence-label">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Certificate
  return (
    <div className="reflect-phase">
      {showConfetti && (
        <div className="confetti-container">
          {confettiPieces.map(p => (
            <div key={p.id} className="confetti-piece" style={{
              left: `${p.x}%`, animationDelay: `${p.delay}s`,
              backgroundColor: p.color, width: p.size, height: p.size,
              animationDuration: `${p.duration}s`,
            }} />
          ))}
        </div>
      )}
      <div className="certificate-card">
        <div className="cert-badge">🏆</div>
        <h2 className="cert-title">Journey Complete!</h2>
        <p className="cert-subtitle">You finished all 5 phases for Grade 5!</p>
        
        <div className="score-circle">
          <span className="score-number">{pct}%</span>
          <span className="score-label">{score}/{totalAnswered}</span>
        </div>
        
        <div className="cert-stats">
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--gold)' }}>{xp}</div>
            <div className="cert-stat-label">XP Earned</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--coral)' }}>🔥 {maxStreak}</div>
            <div className="cert-stat-label">Max Streak</div>
          </div>
          <div className="cert-stat">
            <div className="cert-stat-value" style={{ color: 'var(--green-light)' }}>{teachCorrect}/{REFLECT_QUESTIONS.length}</div>
            <div className="cert-stat-label">Teaching</div>
          </div>
        </div>

        {/* Earned Badges */}
        {badges.length > 0 && (
           <div style={{ marginTop: 24, textAlign: 'left' }}>
             <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8 }}>
                Badges Earned:
             </div>
             <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {badges.map(bId => {
                   const bdg = BADGES.find(b => b.id === bId);
                   if (!bdg) return null;
                   return (
                     <div key={bId} style={{ background: 'rgba(255,255,255,0.1)', padding: '4px 12px', borderRadius: 16, fontSize: '0.8rem', display: 'flex', gap: 6 }}>
                        <span>{bdg.icon}</span> <span>{bdg.label}</span>
                     </div>
                   );
                })}
             </div>
           </div>
        )}

        <div className="mascot-container" style={{ marginTop: 24 }}>
          <div className="mascot happy" style={{ width: 80, height: 80, fontSize: '2rem' }}>🤖</div>
          <div className="speech-bubble">
            {pct >= 80 ? 'Incredible! You are an Area Master! 🏆' : pct >= 50 ? 'Great effort! Keep practicing! 💪' : 'Good start! Try again to improve! 📚'}
          </div>
        </div>
      </div>
    </div>
  );
}
