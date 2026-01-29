import { useRef, useCallback, useEffect } from 'react';
import { useStore } from '@/store';

export function useAudio() {
  const contextRef = useRef<AudioContext | null>(null);
  const volume = useStore((state) => state.preferences.volume);

  // Initialize audio context on first user interaction
  const initContext = useCallback(() => {
    if (!contextRef.current) {
      contextRef.current = new AudioContext();
    }
    // Resume if suspended (needed for mobile browsers)
    if (contextRef.current.state === 'suspended') {
      contextRef.current.resume();
    }
    return contextRef.current;
  }, []);

  // Generate a simple beep using oscillator
  const playBeep = useCallback((frequency = 880, duration = 0.15) => {
    try {
      const context = initContext();
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, context.currentTime);

      // Smooth attack and decay to prevent clicks and distortion
      const attackTime = 0.01;
      const releaseTime = 0.05;
      
      gainNode.gain.setValueAtTime(0, context.currentTime);
      gainNode.gain.linearRampToValueAtTime(volume * 0.4, context.currentTime + attackTime);
      gainNode.gain.setValueAtTime(volume * 0.4, context.currentTime + duration - releaseTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);

      oscillator.start(context.currentTime);
      oscillator.stop(context.currentTime + duration + 0.01);
    } catch (error) {
      console.warn('Audio playback failed:', error);
    }
  }, [initContext, volume]);

  // Play completion sound (higher pitched, longer)
  const playComplete = useCallback(() => {
    try {
      const context = initContext();

      // Play a pleasant completion chord
      const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5 (C major chord)
      const duration = 0.5;

      frequencies.forEach((freq, index) => {
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(context.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, context.currentTime);

        // Stagger the notes slightly for arpeggio effect
        const startTime = context.currentTime + index * 0.05;
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.3, startTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
      });
    } catch (error) {
      console.warn('Audio playback failed:', error);
    }
  }, [initContext, volume]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (contextRef.current && contextRef.current.state !== 'closed') {
        contextRef.current.close();
      }
    };
  }, []);

  return { playBeep, playComplete, initContext };
}
