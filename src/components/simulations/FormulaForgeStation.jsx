// src/components/simulations/FormulaForgeStation.jsx
// Station C — Abstract: fill the missing number in L × W = Area

import { useState } from 'react';
import NumberPad from '../shared/NumberPad';
import AreaGridDiagram from '../shared/AreaGridDiagram';
import Mascot from '../shared/Mascot';

const ROUNDS = [
  { length: 6, width: 4, area: 24, missingSlot: 'area',  label: '6 × 4 = ___' },
  { length: 7, width: 5, area: 35, missingSlot: 'width',  label: '7 × ___ = 35' },
  { length: 8, width: 5, area: 40, missingSlot: 'length', label: '___ × 5 = 40' },
];

export default function FormulaForgeStation({ round = 0, onComplete, onFormulaCorrectNoHint }) {
  const config = ROUNDS[Math.min(round, ROUNDS.length - 1)];

  const [inputValue, setInputValue] = useState('');
  const [showDiagram, setShowDiagram] = useState(false);
  const [feedback, setFeedback] = useState(null); // null | 'correct' | 'wrong'
  const [hintShown, setHintShown] = useState(false);

  const correctValue = config[config.missingSlot];

  function handleSubmit() {
    if (!inputValue) return;
    if (parseInt(inputValue, 10) === correctValue) {
      setFeedback('correct');
      if (!hintShown && onFormulaCorrectNoHint) onFormulaCorrectNoHint();
      setTimeout(() => onComplete(), 1400);
    } else {
      setFeedback('wrong');
      setHintShown(true);
      setTimeout(() => { setFeedback(null); setInputValue(''); }, 900);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, width: '100%' }}>
      {/* Header */}
      <div className="card" style={{
        background: 'linear-gradient(135deg, var(--color-purple-light), var(--color-primary-light))',
        border: '2px solid var(--color-purple)',
        textAlign: 'center',
        padding: '16px 24px',
        width: '100%',
      }}>
        <p style={{ fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: 8, fontSize: '0.9rem' }}>
          Now fill in the missing number. {config.label}
        </p>
        <div style={{ fontWeight: 800, color: 'var(--color-purple)', fontSize: '1rem' }}>
          📐 Area = Length × Width
        </div>
      </div>

      {/* Equation display */}
      <div className={`equation-row ${feedback === 'correct' ? 'highlight-correct' : feedback === 'wrong' ? 'highlight-wrong' : ''}`}>
        {config.missingSlot === 'length' ? (
          <span className={`eq-blank ${inputValue ? 'has-value' : ''}`}>
            {inputValue || '?'}
          </span>
        ) : (
          <span className="eq-value">{config.length}</span>
        )}
        <span className="eq-operator">×</span>
        {config.missingSlot === 'width' ? (
          <span className={`eq-blank ${inputValue ? 'has-value' : ''}`}>
            {inputValue || '?'}
          </span>
        ) : (
          <span className="eq-value">{config.width}</span>
        )}
        <span className="eq-operator">=</span>
        {config.missingSlot === 'area' ? (
          <span className={`eq-blank ${inputValue ? 'has-value' : ''}`}>
            {inputValue || '?'}
          </span>
        ) : (
          <span className="eq-value">{config.area}</span>
        )}
        <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>sq units</span>
      </div>

      {/* Hint button & diagram */}
      <button
        className="btn btn-outline"
        style={{ fontSize: '0.9rem' }}
        onClick={() => { setShowDiagram(d => !d); setHintShown(true); }}
        id="formula-hint-btn"
      >
        {showDiagram ? '▲ Hide grid' : '📐 Show me the grid'}
      </button>

      {showDiagram && (
        <div style={{ animation: 'slideInUp 300ms ease both' }}>
          <AreaGridDiagram
            length={config.length}
            width={config.width}
            missingSlot={config.missingSlot}
            tileEmoji="🟦"
            animated
            size="medium"
          />
        </div>
      )}

      {/* Hint after a wrong guess */}
      {hintShown && feedback !== 'correct' && (
        <div className="simulate-tip">
          <span className="hint-icon">💡</span>
          <span>
            {config.missingSlot === 'area'
              ? `Count the tiles: ${config.length} × ${config.width}. Multiply step by step!`
              : config.missingSlot === 'width'
              ? `Think: what times ${config.length} gives ${config.area}?`
              : `Think: what times ${config.width} gives ${config.area}?`}
          </span>
        </div>
      )}

      {/* Feedback message */}
      {feedback === 'correct' && (
        <div style={{
          background: 'var(--color-green-light)', border: '2px solid var(--color-green)',
          borderRadius: 'var(--radius-md)', padding: '12px 24px',
          fontWeight: 800, color: 'var(--color-green-dark)', animation: 'bounceIn 400ms both',
        }}>
          🎉 Correct! The answer is {correctValue}!
        </div>
      )}

      {/* Number Pad */}
      <NumberPad
        value={inputValue}
        onChange={setInputValue}
        onSubmit={handleSubmit}
        max={108}
      />

      <Mascot mood={feedback === 'correct' ? 'celebrating' : hintShown ? 'thinking' : 'idle'} size={75} />
    </div>
  );
}
