// src/App.jsx
// Root component — global state machine + phase routing

import { useReducer, useEffect, useState, useCallback } from 'react';
import './App.css';

import IntroScreen from './components/IntroScreen';
import WonderPhase from './components/phases/WonderPhase';
import StoryPhase from './components/phases/StoryPhase';
import SimulatePhase from './components/phases/SimulatePhase';
import PlayPhase from './components/phases/PlayPhase';
import ReflectPhase from './components/phases/ReflectPhase';

import { calcXP, calcTotalStars } from './utils/scoring';
import { checkBadges, BADGES } from './utils/badgeEngine';
import { stopNarration } from './hooks/useAudio';

const PHASES = ['intro', 'wonder', 'story', 'simulate', 'play', 'reflect'];
const JOURNEY_ITEMS = [
  { icon: '🔍', label: 'Wonder' },
  { icon: '📖', label: 'Story' },
  { icon: '🧪', label: 'Simulate' },
  { icon: '🎮', label: 'Play' },
  { icon: '📓', label: 'Reflect' },
];

// ─── Global State ────────────────────────────────────────────
const SESSION_KEY = 'intellia_area_rect_v1';

const initialState = {
  phase: 'intro',
  phaseComplete: { wonder: false, story: false, simulate: false, play: false, reflect: false },
  simStationsComplete: [false, false, false],
  stationBPerfect: false,
  formulaCorrectNoHint: 0,

  // Gamification
  xp: 0,
  totalStars: 0,
  streak: 0,
  maxStreak: 0,
  badges: [],
  worldScores: [null, null, null],

  // Settings
  audioEnabled: true,
};

// ─── Reducer ─────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.payload };
    case 'COMPLETE_PHASE': {
      const phaseComplete = { ...state.phaseComplete, [action.payload]: true };
      return { ...state, phaseComplete };
    }
    case 'COMPLETE_SIM_STATION': {
      const { stationsComplete, stationBPerfect } = action.payload;
      return {
        ...state,
        simStationsComplete: stationsComplete,
        stationBPerfect: stationBPerfect ?? state.stationBPerfect,
      };
    }
    case 'ANSWER_CORRECT': {
      const { xp, streak, world } = action.payload;
      const newWorldScores = [...state.worldScores];
      newWorldScores[world] = (newWorldScores[world] || 0) + 1;
      const newState = {
        ...state,
        xp: state.xp + xp,
        streak,
        maxStreak: Math.max(state.maxStreak, streak),
        worldScores: newWorldScores,
        totalStars: calcTotalStars(newWorldScores),
      };
      const newBadges = checkBadges(newState);
      if (newBadges.length) {
        return { ...newState, badges: [...newState.badges, ...newBadges] };
      }
      return newState;
    }
    case 'ANSWER_INCORRECT':
      return { ...state, streak: 0 };
    case 'WORLD_COMPLETE': {
      const { world, score } = action.payload;
      const newWorldScores = [...state.worldScores];
      newWorldScores[world] = score;
      return {
        ...state,
        worldScores: newWorldScores,
        totalStars: calcTotalStars(newWorldScores),
      };
    }
    case 'TOGGLE_AUDIO':
      return { ...state, audioEnabled: !state.audioEnabled };
    case 'RESTORE_SESSION':
      return { ...state, ...action.payload };
    case 'RESET_SESSION':
      return { ...initialState, sessionId: crypto.randomUUID() };
    default:
      return state;
  }
}

// ─── Root App ─────────────────────────────────────────────────
export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [newBadgeToast, setNewBadgeToast] = useState(null);

  // Persistence
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      if (saved && Date.now() - saved.timestamp < 86400000) {
        dispatch({ type: 'RESTORE_SESSION', payload: saved });
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ ...state, timestamp: Date.now() }));
    } catch { /* ignore */ }
  }, [state]);

  // Badge toast
  useEffect(() => {
    if (state.badges.length > 0) {
      const latest = state.badges[state.badges.length - 1];
      setNewBadgeToast(latest);
      const t = setTimeout(() => setNewBadgeToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [state.badges.length]);

  const toggleAudio = useCallback(() => {
    if (state.audioEnabled) stopNarration();
    dispatch({ type: 'TOGGLE_AUDIO' });
  }, [state.audioEnabled]);

  const goHome = useCallback(() => {
    stopNarration();
    dispatch({ type: 'SET_PHASE', payload: 'intro' });
  }, []);

  const completeAndAdvance = (current, next) => {
    dispatch({ type: 'COMPLETE_PHASE', payload: current });
    dispatch({ type: 'SET_PHASE', payload: next });
  };

  const phaseIndex = PHASES.indexOf(state.phase);
  const showJourney = state.phase !== 'intro';

  return (
    <>
      <div className="floating-numbers">
        {/* Simplified floating numbers for ambient effect */}
        <span className="floating-number" style={{ left: '10%', animationDuration: '25s' }}>12</span>
        <span className="floating-number" style={{ left: '80%', top: '20%', animationDuration: '20s' }}>4×3</span>
        <span className="floating-number" style={{ left: '50%', top: '70%', animationDuration: '30s' }}>20</span>
      </div>
      <div className="app-container">
        {/* Audio Toggle */}
        <button className="audio-toggle-btn" onClick={toggleAudio} title={state.audioEnabled ? 'Mute' : 'Unmute'}>
          {state.audioEnabled ? '🔊' : '🔇'}
        </button>

        {/* Home Button */}
        {showJourney && (
          <button className="home-btn" onClick={goHome}>
            🏠 Home
          </button>
        )}

        {/* Journey Progress Bar */}
        {showJourney && (
          <div className="journey-bar">
            {JOURNEY_ITEMS.map((item, i) => {
              const stepPhaseIndex = i + 1; // wonder=1, story=2, etc.
              const isActive = phaseIndex === stepPhaseIndex;
              const isCompleted = phaseIndex > stepPhaseIndex || state.phaseComplete[PHASES[stepPhaseIndex]];
              return (
                <div key={i} className="journey-step-wrapper" style={{ display: 'flex', alignItems: 'center' }}>
                  <div className={`journey-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                    <div className="journey-step-dot">{isCompleted ? '✓' : item.icon}</div>
                    <div className="journey-step-label">{item.label}</div>
                  </div>
                  {i < JOURNEY_ITEMS.length - 1 && (
                    <div className={`journey-connector ${isCompleted ? 'filled' : ''}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Phase Content */}
        {state.phase === 'intro' && (
          <IntroScreen onStart={() => dispatch({ type: 'SET_PHASE', payload: 'wonder' })} />
        )}
        {state.phase === 'wonder' && (
          <WonderPhase audioEnabled={state.audioEnabled} onNext={() => completeAndAdvance('wonder', 'story')} />
        )}
        {state.phase === 'story' && (
          <StoryPhase
            audioEnabled={state.audioEnabled}
            onNext={() => completeAndAdvance('story', 'simulate')}
            onBack={() => dispatch({ type: 'SET_PHASE', payload: 'wonder' })}
          />
        )}
        {state.phase === 'simulate' && (
          <SimulatePhase dispatch={dispatch} onNext={() => completeAndAdvance('simulate', 'play')} />
        )}
        {state.phase === 'play' && (
          <PlayPhase gameState={state} dispatch={dispatch} onNext={() => completeAndAdvance('play', 'reflect')} />
        )}
        {state.phase === 'reflect' && (
          <ReflectPhase gameState={state} />
        )}

        {/* BADGE TOAST OVERLAY */}
        {newBadgeToast && (() => {
          const badge = BADGES.find(b => b.id === newBadgeToast);
          return badge ? (
            <div style={{
              position: 'fixed', bottom: 80, left: '50%', transform: 'translateX(-50%)',
              zIndex: 600, animation: 'slideUp 400ms both',
            }}>
              <div className="badge-chip" style={{
                background: 'var(--bg-card-solid)', border: '2px solid var(--gold)',
                borderRadius: 'var(--radius-full)', padding: '12px 24px', color: 'var(--gold)',
                boxShadow: 'var(--shadow-glow)', fontWeight: 'bold'
              }}>
                🎉 Badge Unlocked: {badge.label}
              </div>
            </div>
          ) : null;
        })()}
      </div>
    </>
  );
}
