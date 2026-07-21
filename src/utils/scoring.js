// src/utils/scoring.js
// XP + star calculation — TRD §10.1 & §10.2

export function calcXP(attemptNumber, hintsUsed, streak) {
  const base = attemptNumber === 1 ? 10 : hintsUsed > 0 ? 5 : 7;
  const streakBonus = streak >= 5 ? 5 : 0;
  return base + streakBonus;
}

// Per world: max 5 questions
export function calcStars(correct, total = 5) {
  if (correct >= 5) return 3; // Gold: 100%
  if (correct >= 4) return 2; // Silver: 80%
  if (correct >= 3) return 1; // Bronze: 60% (unlock gate)
  return 0;
}

export function canUnlockWorld(worldScore) {
  return worldScore !== null && worldScore >= 3; // 3/5 needed to unlock next world
}

export function calcTotalStars(worldScores) {
  return worldScores.reduce((sum, ws) => sum + (ws !== null ? calcStars(ws) : 0), 0);
}
