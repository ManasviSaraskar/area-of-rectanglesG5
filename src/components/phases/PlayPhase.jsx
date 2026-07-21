// src/components/phases/PlayPhase.jsx
// Phase 4 — IntelliPlay™: 3 worlds × 5 questions with XP, Hearts, Streak, Stars

import { useState, useCallback } from 'react';
import { QUESTION_BANK, WORLDS } from '../../data/questionBank';
import QuestionRenderer from '../quiz/QuestionRenderer';
import { calcXP, calcStars, canUnlockWorld } from '../../utils/scoring';

const MAX_HEARTS = 3;

export default function PlayPhase({ gameState, dispatch, onNext }) {
  const [currentWorld, setCurrentWorld] = useState(-1);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [streak, setStreak] = useState(gameState?.streak || 0);
  const [worldScores, setWorldScores] = useState(Array(3).fill(null));
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [xpFloat, setXpFloat] = useState(null);
  const [worldComplete, setWorldComplete] = useState(false);
  const [worldCorrect, setWorldCorrect] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const worldQuestions = QUESTION_BANK.filter(q => q.world === currentWorld);
  const currentQ = worldQuestions[questionIndex];
  const isLastQuestion = questionIndex >= worldQuestions.length - 1;

  const startWorld = useCallback((worldId) => {
    setCurrentWorld(worldId);
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setSubmitted(false);
    setAttempts(0);
    setHintsUsed(0);
    setWorldComplete(false);
    setWorldCorrect(0);
    setHearts(MAX_HEARTS);
    setFeedback(null);
  }, []);

  const handleAnswer = useCallback((ans) => {
    if (submitted) return;
    setSelectedAnswer(ans);
  }, [submitted]);

  function handleSubmit() {
    if (!selectedAnswer || submitted) return;

    const correct = selectedAnswer === currentQ.correctAnswer;
    setSubmitted(true);

    if (correct) {
      const xp = calcXP(attempts + 1, hintsUsed, streak);
      const newStreak = streak + 1;
      setStreak(newStreak);
      setWorldCorrect(n => n + 1);
      dispatch({ type: 'ANSWER_CORRECT', payload: { xp, streak: newStreak, world: currentWorld } });
      
      setXpFloat(`+${xp} XP`);
      setTimeout(() => setXpFloat(null), 1200);
      setFeedback({ type: 'correct', message: newStreak >= 5 ? `🔥 ${newStreak} Streak!` : 'Correct! 🎉', sub: currentQ.explanation });
      setTimeout(handleNext, 1800);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= 2) {
        // Revealed — lose a heart
        const newHearts = Math.max(0, hearts - 1);
        setHearts(newHearts);
        setStreak(0);
        dispatch({ type: 'ANSWER_INCORRECT', payload: { world: currentWorld } });
        setFeedback({ type: 'wrong', message: 'Not quite!', sub: `Answer: ${currentQ.correctAnswer}. ${currentQ.explanation}` });
        
        if (newHearts <= 0) {
          setTimeout(() => {
             // Failed world
             const scores = [...worldScores];
             scores[currentWorld] = worldCorrect;
             setWorldScores(scores);
             setWorldComplete(true);
          }, 2000);
        } else {
          setTimeout(handleNext, 2500);
        }
      } else {
        // First wrong attempt — show hint and let them try again
        setFeedback({ type: 'wrong', message: 'Try again!', sub: currentQ.hint1 });
        setTimeout(() => {
          setFeedback(null);
          setSubmitted(false);
          setSelectedAnswer(null);
        }, 1800);
      }
    }
  }

  function handleNext() {
    if (isLastQuestion || hearts <= 0) {
      // World complete
      const scores = [...worldScores];
      scores[currentWorld] = worldCorrect + (selectedAnswer === currentQ.correctAnswer ? 1 : 0);
      setWorldScores(scores);
      dispatch({ type: 'WORLD_COMPLETE', payload: { world: currentWorld, score: scores[currentWorld] } });
      setWorldComplete(true);
      return;
    }

    // Next question
    setQuestionIndex(i => i + 1);
    setSelectedAnswer(null);
    setSubmitted(false);
    setAttempts(0);
    setHintsUsed(0);
    setFeedback(null);
  }

  // ──────────────────────────────────────────────────────────
  // VIEW: World Map
  // ──────────────────────────────────────────────────────────
  if (currentWorld < 0) {
    const allDone = worldScores.every(s => s !== null && s >= 3);
    return (
      <div className="play-phase">
        <div className="play-header">
          <h2 className="play-title">🎮 Play — Choose Your World!</h2>
          <p className="play-subtitle">Beat each world to unlock the next one. Earn stars and XP!</p>
          {gameState.xp > 0 && <div className="play-xp-badge">⭐ {gameState.xp} XP</div>}
        </div>
        <div className="world-map">
          {WORLDS.map((w, i) => {
            const score = worldScores[i];
            const stars = score !== null ? calcStars(score) : 0;
            const unlocked = i === 0 || canUnlockWorld(worldScores[i - 1]);
            const completed = score !== null;

            return (
              <div key={w.id} className={`world-card ${unlocked ? 'unlocked' : 'locked'} ${completed ? 'completed' : ''}`}
                onClick={() => unlocked && startWorld(i)} style={{ '--world-color': w.color }}>
                {!unlocked && <div className="world-lock">🔒</div>}
                <div className="world-icon">{w.emoji}</div>
                <div className="world-name">{w.name}</div>
                <div className="world-desc">{i * 5 + 1} - {(i + 1) * 5} Questions</div>
                {completed && (
                  <div className="world-stars">
                    {[1, 2, 3].map(s => (<span key={s} style={{ opacity: s <= stars ? 1 : 0.2 }}>⭐</span>))}
                    <span className="world-score">{score}/5</span>
                  </div>
                )}
                {unlocked && !completed && <div className="world-play-btn" style={{ background: w.color, color: '#fff', padding: '8px 24px', borderRadius: '100px', fontWeight: 'bold' }}>▶ PLAY</div>}
              </div>
            );
          })}
        </div>
        {allDone && (
          <button className="btn btn-green btn-lg" onClick={onNext} style={{ marginTop: 24, animation: 'bounceIn 0.5s ease' }}>
            🏆 Finish Challenges!
          </button>
        )}
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────
  // VIEW: World Complete
  // ──────────────────────────────────────────────────────────
  if (worldComplete) {
    const w = WORLDS[currentWorld];
    const score = worldScores[currentWorld] ?? worldCorrect;
    const stars = calcStars(score);
    const canAdvance = currentWorld < 2 && canUnlockWorld(score);

    return (
      <div className="play-phase">
        <div className="world-complete-card">
          <div className="world-complete-icon">{w.emoji}</div>
          <h2 className="world-complete-title">{w.name} Complete!</h2>
          <div className="world-complete-score">{score}/5</div>
          <div className="world-complete-stars">
            {[1, 2, 3].map(s => (
              <span key={s} className={`world-star ${s <= stars ? 'earned' : ''}`} style={{ animationDelay: `${s * 0.2}s` }}>⭐</span>
            ))}
          </div>
          {stars === 0 && (
             <div style={{ color: 'var(--gold)', margin: '12px 0', fontSize: '0.9rem' }}>
               Score at least 3/5 to unlock the next world!
             </div>
          )}
          <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-outline btn-sm" onClick={() => setCurrentWorld(-1)}>← World Map</button>
            <button className="btn btn-primary btn-sm" onClick={() => startWorld(currentWorld)}>↺ Retry World</button>
            {canAdvance && (
              <button className="btn btn-green" onClick={() => startWorld(currentWorld + 1)}>Next World →</button>
            )}
            {currentWorld === 2 && canUnlockWorld(score) && (
              <button className="btn btn-green" onClick={onNext}>🏆 Finish!</button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────
  // VIEW: Question
  // ──────────────────────────────────────────────────────────
  if (!currentQ) return null;
  const w = WORLDS[currentWorld];
  const pct = Math.round((questionIndex / worldQuestions.length) * 100);

  return (
    <div className="play-phase">
      <div className="play-world-badge" style={{ background: w.color }}>{w.emoji} {w.name}</div>
      <div className="hud">
        <div className="hud-item">⭐ {gameState.xp}</div>
        <div className="hearts">
          {Array.from({ length: 3 }, (_, i) => (<span key={i} style={{ opacity: i < hearts ? 1 : 0.2 }}>❤️</span>))}
        </div>
        <div className={`hud-item ${streak >= 5 ? 'streak-fire' : ''}`}>🔥 {streak}x</div>
      </div>
      <div style={{ width: '100%', maxWidth: 700, marginBottom: 16 }}>
        <div className="progress-bar-container">
          <div className="progress-bar-label">
            <span>Question {questionIndex + 1}/{worldQuestions.length}</span>
            <span>{pct}%</span>
          </div>
          <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: `${pct}%` }} /></div>
        </div>
      </div>
      
      <div className="question-card" style={{ animation: 'slideUp 0.3s ease' }}>
        <QuestionRenderer
          question={currentQ}
          selectedAnswer={selectedAnswer}
          submitted={submitted}
          attempts={attempts}
          onSelect={handleAnswer}
        />
        
        {!submitted && (
           <div style={{ marginTop: 24, textAlign: 'center' }}>
              <button className="btn btn-primary" disabled={!selectedAnswer} onClick={handleSubmit}>Submit ✓</button>
           </div>
        )}
      </div>

      {xpFloat && <div className="xp-popup">{xpFloat}</div>}
      
      {feedback && (
        <div className="feedback-overlay">
          <div className={`feedback-content ${feedback.type}`}>
            <div className="feedback-emoji">{feedback.type === 'correct' ? '🎉' : '😢'}</div>
            <div className="feedback-message">{feedback.message}</div>
            <div className="feedback-sub">{feedback.sub}</div>
          </div>
        </div>
      )}
    </div>
  );
}
