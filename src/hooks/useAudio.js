// src/hooks/useAudio.js
// ElevenLabs audio playback — pre-generated .mp3 only (Wonder + Story phases)
// Matches the audio pipeline in audio_generation_pipeline.md

import audioMap from '../utils/audioMap';

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';

// Per-style ElevenLabs voice settings
const STYLE_SETTINGS = {
  statement:    { stability: 0.75, similarity_boost: 0.75, style: 0.0,  use_speaker_boost: true },
  instruction:  { stability: 0.80, similarity_boost: 0.75, style: 0.0,  use_speaker_boost: true },
  question:     { stability: 0.60, similarity_boost: 0.80, style: 0.3,  use_speaker_boost: true },
  encouragement:{ stability: 0.55, similarity_boost: 0.85, style: 0.6,  use_speaker_boost: true },
  emphasis:     { stability: 0.85, similarity_boost: 0.70, style: 0.1,  use_speaker_boost: true },
  thinking:     { stability: 0.65, similarity_boost: 0.80, style: 0.2,  use_speaker_boost: true },
  celebration:  { stability: 0.45, similarity_boost: 0.90, style: 0.8,  use_speaker_boost: true },
};

// In-memory cache for dynamic generations
const elevenLabsCache = new Map();

// Current queue token — changing it cancels the previous queue
let currentQueueId = null;

export async function getAudioUrl(text, style = 'statement') {
  // 1. Static map check (fastest, zero latency)
  if (audioMap[text]) return audioMap[text];

  // 2. Memory cache check
  const cacheKey = `${text}::${style}`;
  if (elevenLabsCache.has(cacheKey)) return elevenLabsCache.get(cacheKey);

  // 3. Dynamic — only works if API key is present (no browser TTS fallback)
  const apiKey = import.meta.env.VITE_ELEVENLABS_API_KEY;
  if (!apiKey) return null;

  try {
    const styleSettings = STYLE_SETTINGS[style] ?? STYLE_SETTINGS.statement;
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          model_id: MODEL_ID,
          voice_settings: styleSettings,
        }),
      }
    );
    if (!response.ok) return null;
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    elevenLabsCache.set(cacheKey, url);
    return url;
  } catch {
    return null; // Silent fail
  }
}

export async function narrate(segments, { onSegmentStart, signal } = {}) {
  const queueId = Symbol();
  currentQueueId = queueId;

  for (let i = 0; i < segments.length; i++) {
    // Check if this narration run was cancelled
    if (currentQueueId !== queueId) return;
    if (signal?.aborted) return;

    const { text, style } = segments[i];
    const url = await getAudioUrl(text, style);
    if (!url) continue;

    // Eager preload next segment
    if (i + 1 < segments.length) {
      getAudioUrl(segments[i + 1].text, segments[i + 1].style);
    }

    if (onSegmentStart) onSegmentStart(i);
    await playAudio(url, queueId);
  }
}

export function stopNarration() {
  currentQueueId = null; // Invalidates any in-progress queue
}

function playAudio(url, queueId) {
  return new Promise((resolve) => {
    const audio = new Audio(url);
    audio.onended = resolve;
    audio.onerror = resolve; // Silent fail — never block UX

    // Check if cancelled before playing
    if (currentQueueId !== queueId) { resolve(); return; }

    audio.play().catch(resolve);

    // Poll cancellation
    const check = setInterval(() => {
      if (currentQueueId !== queueId) {
        audio.pause();
        clearInterval(check);
        resolve();
      }
    }, 100);
    audio.onended = () => { clearInterval(check); resolve(); };
  });
}

// Segment helpers — matches audio_generation_pipeline.md helpers
export const say     = (text) => ({ text, style: 'statement' });
export const ask     = (text) => ({ text, style: 'question' });
export const cheer   = (text) => ({ text, style: 'encouragement' });
export const think   = (text) => ({ text, style: 'thinking' });
export const instruct= (text) => ({ text, style: 'instruction' });
export const celebrate = (text) => ({ text, style: 'celebration' });
export const emphasize = (text) => ({ text, style: 'emphasis' });
