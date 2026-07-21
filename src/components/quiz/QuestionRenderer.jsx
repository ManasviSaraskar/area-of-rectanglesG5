// src/components/quiz/QuestionRenderer.jsx
// Polymorphic dispatcher for all question types

import AreaGridDiagram from '../shared/AreaGridDiagram';

// ─── Shared MCQ Options ────────────────────────────────────────
function MCQOptions({ options, selectedAnswer, submitted, correctAnswer, onSelect }) {
  return (
    <div className="mcq-grid">
      {options.map((opt, i) => {
        const isSelected = opt === selectedAnswer;
        const isCorrect  = submitted && opt === correctAnswer;
        const isWrong    = submitted && isSelected && opt !== correctAnswer;
        const isRevealed = submitted && opt === correctAnswer && !isSelected;
        return (
          <button
            key={i}
            className={`mcq-option ${isSelected && !submitted ? 'selected' : ''} ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''} ${isRevealed ? 'revealed' : ''}`}
            onClick={() => !submitted && onSelect(opt)}
            disabled={submitted}
            id={`mcq-opt-${i}`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

// ─── Shared True/False Options ─────────────────────────────────────
function TrueFalseOptions({ selectedAnswer, submitted, correctAnswer, onSelect }) {
  return (
    <div className="tf-row">
      <button 
        className={`tf-btn tf-btn-true ${selectedAnswer === 'true' ? 'selected' : ''} ${submitted && selectedAnswer === 'true' ? (correctAnswer === 'true' ? 'correct' : 'wrong') : ''} ${submitted && correctAnswer === 'true' && selectedAnswer !== 'true' ? 'revealed' : ''}`}
        disabled={submitted}
        onClick={() => onSelect('true')}
        id="tf-true"
      >
        ✅ True
      </button>
      <button 
        className={`tf-btn tf-btn-false ${selectedAnswer === 'false' ? 'selected' : ''} ${submitted && selectedAnswer === 'false' ? (correctAnswer === 'false' ? 'correct' : 'wrong') : ''} ${submitted && correctAnswer === 'false' && selectedAnswer !== 'false' ? 'revealed' : ''}`}
        disabled={submitted}
        onClick={() => onSelect('false')}
        id="tf-false"
      >
        ❌ False
      </button>
    </div>
  );
}

// ─── Hint Display ─────────────────────────────────────────────
function HintBox({ attempts, hint1, hint2, explanation, submitted }) {
  if (submitted) return null;
  if (attempts === 1) return (
    <div className="hint-text"><span className="hint-icon">💡</span><span>{hint1}</span></div>
  );
  if (attempts >= 2) return (
    <div className="hint-text"><span className="hint-icon">🔢</span><span>{hint2}</span></div>
  );
  return null;
}

// ─── MAIN DISPATCHER ─────────────────────────────────────────
export default function QuestionRenderer({ question: q, selectedAnswer, submitted, attempts, onSelect }) {

  // True/False
  if (q.type === 'true_false_area') {
    const correctStr = q.isTrue ? 'true' : 'false';
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', width: '100%' }}>
        <div className="word-problem-card">{q.questionText}</div>
        {q.visual === 'gridDiagram' && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <AreaGridDiagram length={q.length} width={q.width} tileEmoji={q.tileEmoji} size="small" />
          </div>
        )}
        <TrueFalseOptions
          selectedAnswer={selectedAnswer}
          submitted={submitted}
          correctAnswer={correctStr}
          onSelect={onSelect}
        />
        <HintBox attempts={attempts} hint1={q.hint1} hint2={q.hint2} submitted={submitted} />
      </div>
    );
  }

  // Compare area
  if (q.type === 'compare_area') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', width: '100%' }}>
        <div className="word-problem-card">{q.questionText}</div>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center' }}>
            <AreaGridDiagram length={q.length} width={q.width} tileEmoji="🟦" size="small" showLabel />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--color-text-muted)' }}>
            vs
          </div>
          {q.compareTo && (
            <div style={{ textAlign: 'center' }}>
              <AreaGridDiagram length={q.compareTo.length} width={q.compareTo.width} tileEmoji="🟩" size="small" showLabel />
            </div>
          )}
        </div>
        <MCQOptions
          options={q.options}
          selectedAnswer={selectedAnswer}
          submitted={submitted}
          correctAnswer={q.correctAnswer}
          onSelect={onSelect}
        />
        <HintBox attempts={attempts} hint1={q.hint1} hint2={q.hint2} submitted={submitted} />
      </div>
    );
  }

  // Equation fill (fill_area / fill_width / fill_length)
  if (['fill_area', 'fill_width', 'fill_length'].includes(q.type)) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', width: '100%' }}>
        <div className="word-problem-card" style={{ fontSize: '1.4rem', fontFamily: 'var(--font-display)' }}>
          {q.questionText}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <AreaGridDiagram
            length={q.length} width={q.width}
            missingSlot={q.missingSlot}
            tileEmoji={q.tileEmoji || '🟦'}
            size="small" showLabel
          />
        </div>
        <MCQOptions
          options={q.options}
          selectedAnswer={selectedAnswer}
          submitted={submitted}
          correctAnswer={q.correctAnswer}
          onSelect={onSelect}
        />
        <HintBox attempts={attempts} hint1={q.hint1} hint2={q.hint2} submitted={submitted} />
      </div>
    );
  }

  // Word problems
  if (['word_problem_area', 'word_problem_side'].includes(q.type)) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', width: '100%' }}>
        <div className="word-problem-card">{q.questionText}</div>
        {q.visual === 'gridDiagram' && (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <AreaGridDiagram
              length={q.length} width={q.width}
              missingSlot={q.missingSlot}
              tileEmoji={q.tileEmoji || '🟩'}
              size="small" showLabel
            />
          </div>
        )}
        <MCQOptions
          options={q.options}
          selectedAnswer={selectedAnswer}
          submitted={submitted}
          correctAnswer={q.correctAnswer}
          onSelect={onSelect}
        />
        <HintBox attempts={attempts} hint1={q.hint1} hint2={q.hint2} submitted={submitted} />
      </div>
    );
  }

  // Default: count_grid_area
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center', width: '100%' }}>
      <div className="word-problem-card">{q.questionText}</div>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <AreaGridDiagram
          length={q.length} width={q.width}
          missingSlot={q.missingSlot}
          tileEmoji={q.tileEmoji || '🟦'}
          animated size="medium" showLabel
        />
      </div>
      <MCQOptions
        options={q.options}
        selectedAnswer={selectedAnswer}
        submitted={submitted}
        correctAnswer={q.correctAnswer}
        onSelect={onSelect}
      />
      <HintBox attempts={attempts} hint1={q.hint1} hint2={q.hint2} submitted={submitted} />
    </div>
  );
}
