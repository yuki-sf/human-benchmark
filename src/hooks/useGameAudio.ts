import { useCallback, useEffect, useRef } from 'react';

export type GameSound = 'tap' | 'success' | 'error' | 'signal' | 'reveal';

const tones: Record<GameSound, number[]> = {
  tap: [560],
  success: [523, 659, 784],
  error: [260, 190],
  signal: [880],
  reveal: [660],
};

/** Short, synthesized sound cues that work without downloaded audio assets. */
export const useGameAudio = () => {
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => () => {
    if (contextRef.current && contextRef.current.state !== 'closed') void contextRef.current.close();
  }, []);

  return useCallback((sound: GameSound, variation = 0) => {
    if (typeof window === 'undefined') return;
    try {
      if (window.localStorage.getItem('soundEnabled') === 'false') return;
    } catch {
      // Continue with the default enabled setting when storage is unavailable.
    }

    const AudioContextConstructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return;

    try {
      const context = contextRef.current ?? new AudioContextConstructor();
      contextRef.current = context;
      if (context.state === 'suspended') void context.resume();

      const now = context.currentTime;
      tones[sound].forEach((baseFrequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const frequency = sound === 'reveal' ? baseFrequency + (variation % 8) * 34 : baseFrequency;
        const start = now + index * 0.075;
        oscillator.type = sound === 'error' ? 'triangle' : 'sine';
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(sound === 'tap' ? 0.035 : 0.055, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + (sound === 'tap' ? 0.075 : 0.18));
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + (sound === 'tap' ? 0.08 : 0.19));
      });
    } catch {
      // Audio is optional; keep the game usable if the browser blocks Web Audio.
    }
  }, []);
};
