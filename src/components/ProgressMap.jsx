// src/components/ProgressMap.jsx
// 6-phase dot progress tracker for the top bar

const PHASES = [
  { id: 'intro',    label: 'I', emoji: '🏠', name: 'Intro' },
  { id: 'wonder',   label: '1', emoji: '🤔', name: 'Wonder' },
  { id: 'story',    label: '2', emoji: '📖', name: 'Story' },
  { id: 'simulate', label: '3', emoji: '🎮', name: 'Simulate' },
  { id: 'play',     label: '4', emoji: '⭐', name: 'Play' },
  { id: 'reflect',  label: '5', emoji: '💡', name: 'Reflect' },
];

export default function ProgressMap({ currentPhase, phaseComplete }) {
  const currentIdx = PHASES.findIndex(p => p.id === currentPhase);

  return (
    <div className="progress-map" role="navigation" aria-label="Lesson phases">
      {PHASES.map((phase, i) => {
        const isDone   = phaseComplete?.[phase.id] || i < currentIdx;
        const isActive = phase.id === currentPhase;

        return (
          <div key={phase.id} style={{ display: 'flex', alignItems: 'center' }}>
            <div
              className={`progress-dot ${isActive ? 'active' : ''} ${isDone ? 'complete' : ''}`}
              title={phase.name}
              aria-current={isActive ? 'step' : undefined}
            >
              {isDone ? '✓' : phase.label}
            </div>
            {i < PHASES.length - 1 && (
              <div className={`progress-connector ${isDone ? 'done' : ''}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
