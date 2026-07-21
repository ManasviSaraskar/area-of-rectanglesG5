// src/components/shared/Mascot.jsx
// LearnFlow robot mascot with SVG mood states

export default function Mascot({ mood = 'idle', size = 100 }) {
  const moodConfig = {
    idle: { eye: '⊙', eyeColor: '#4A90D9', bodyColor: '#4A90D9', anim: 'mascot-float', extra: null },
    happy: { eye: '◕', eyeColor: '#52C77A', bodyColor: '#52C77A', anim: 'mascot-float', extra: '🌟' },
    thinking: { eye: '◔', eyeColor: '#9B59B6', bodyColor: '#9B59B6', anim: 'mascot-thinking-anim', extra: '💭' },
    celebrating: { eye: '★', eyeColor: '#F5C542', bodyColor: '#F5C542', anim: 'mascot-celebrate-anim', extra: '🎉' },
    encouraging: { eye: '◕', eyeColor: '#FF9852', bodyColor: '#FF9852', anim: 'mascot-float', extra: '💪' },
  };

  const cfg = moodConfig[mood] || moodConfig.idle;

  return (
    <div className={`mascot-container`} style={{ position: 'relative', width: size, height: size + 20 }}>
      <svg
        viewBox="0 0 80 90"
        width={size}
        height={size}
        className={cfg.anim}
        style={{ filter: `drop-shadow(0 6px 20px ${cfg.bodyColor}55)` }}
      >
        {/* Antenna */}
        <line x1="40" y1="8" x2="40" y2="18" stroke={cfg.bodyColor} strokeWidth="3" strokeLinecap="round" />
        <circle cx="40" cy="6" r="4" fill={cfg.bodyColor} />
        {/* Head */}
        <rect x="12" y="18" width="56" height="42" rx="14" fill={cfg.bodyColor} />
        {/* Screen face */}
        <rect x="18" y="24" width="44" height="30" rx="8" fill="white" opacity="0.92" />
        {/* Eyes */}
        <text x="28" y="45" textAnchor="middle" fontSize="14" fill={cfg.bodyColor} fontWeight="bold">{cfg.eye}</text>
        <text x="52" y="45" textAnchor="middle" fontSize="14" fill={cfg.bodyColor} fontWeight="bold">{cfg.eye}</text>
        {/* Mouth */}
        {mood === 'celebrating' || mood === 'happy' ? (
          <path d="M 29 52 Q 40 60 51 52" stroke={cfg.bodyColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        ) : mood === 'thinking' ? (
          <line x1="30" y1="54" x2="50" y2="54" stroke={cfg.bodyColor} strokeWidth="2.5" strokeLinecap="round" />
        ) : (
          <path d="M 29 56 Q 40 50 51 56" stroke={cfg.bodyColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        )}
        {/* Body */}
        <rect x="22" y="62" width="36" height="22" rx="8" fill={cfg.bodyColor} opacity="0.85" />
        {/* Legs */}
        <rect x="24" y="80" width="10" height="8" rx="4" fill={cfg.bodyColor} opacity="0.7" />
        <rect x="46" y="80" width="10" height="8" rx="4" fill={cfg.bodyColor} opacity="0.7" />
        {/* Arms */}
        <rect x="5" y="64" width="16" height="8" rx="4" fill={cfg.bodyColor} opacity="0.75" />
        <rect x="59" y="64" width="16" height="8" rx="4" fill={cfg.bodyColor} opacity="0.75" />
        {/* Shine on head */}
        <ellipse cx="27" cy="27" rx="5" ry="3" fill="white" opacity="0.35" />
      </svg>
      {cfg.extra && (
        <span style={{
          position: 'absolute', top: -10, right: -10,
          fontSize: '1.6rem',
          animation: 'twinkle 1.5s ease-in-out infinite',
        }}>
          {cfg.extra}
        </span>
      )}
    </div>
  );
}
