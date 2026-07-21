// src/utils/badgeEngine.js
// Badge unlock condition logic — TRD §10.3

export const BADGES = [
  {
    id: 'area_explorer',
    label: '🏅 Area Explorer',
    description: 'Complete Wonder and Story phases',
    condition: (s) => s.phaseComplete.wonder && s.phaseComplete.story,
  },
  {
    id: 'tile_master',
    label: '🥈 Tile Master',
    description: 'Complete all 3 Simulation stations',
    condition: (s) => s.simStationsComplete.every(Boolean),
  },
  {
    id: 'area_champion',
    label: '🥇 Area Champion',
    description: 'Score 80%+ in the Play phase',
    condition: (s) => {
      const totalCorrect = s.worldScores.reduce((sum, ws) => sum + (ws || 0), 0);
      return totalCorrect >= Math.ceil((s.worldScores.length * 5) * 0.8);
    },
  },
  {
    id: 'perfect_grid',
    label: '💎 Perfect Grid',
    description: 'Score 5/5 in any world',
    condition: (s) => s.worldScores.some((ws) => ws === 5),
  },
  {
    id: 'streak_star',
    label: '🔥 Streak Star',
    description: 'Achieve a streak of 5 consecutive correct answers',
    condition: (s) => s.maxStreak >= 5,
  },
  {
    id: 'full_journey',
    label: '🌟 Full Journey',
    description: 'Complete all 6 phases',
    condition: (s) => Object.values(s.phaseComplete).every(Boolean),
  },
  {
    id: 'sharp_eye',
    label: '🎯 Sharp Eye',
    description: 'Complete Station B without any wrong selection',
    condition: (s) => s.stationBPerfect === true,
  },
  {
    id: 'formula_whiz',
    label: '📐 Formula Whiz',
    description: 'Answer 3 Formula Forge questions correctly without a hint',
    condition: (s) => (s.formulaCorrectNoHint || 0) >= 3,
  },
];

export function checkBadges(state) {
  return BADGES
    .filter((b) => !state.badges.includes(b.id) && b.condition(state))
    .map((b) => b.id);
}
