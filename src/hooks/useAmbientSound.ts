import { useEffect, useRef, useState } from "react";

type AmbientSound = {
  audio: HTMLAudioElement;
  fadeFrame: number | null;
};

export function useAmbientSound() {
  const [enabled, setEnabled] = useState(false);
  const soundRef = useRef<AmbientSound | null>(null);

  const getSound = () => {
    if (soundRef.current) return soundRef.current;
    const audio = new Audio("/audio/garden-breeze.ogg");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    soundRef.current = { audio, fadeFrame: null };
    return soundRef.current;
  };

  const fadeTo = (target: number, duration: number, onComplete?: () => void) => {
    const sound = getSound();
    if (sound.fadeFrame) window.cancelAnimationFrame(sound.fadeFrame);
    const initial = sound.audio.volume;
    const startedAt = performance.now();

    const fade = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      const volume = initial + (target - initial) * eased;
      sound.audio.volume = Math.min(1, Math.max(0, volume));
      if (progress < 1) {
        sound.fadeFrame = window.requestAnimationFrame(fade);
      } else {
        sound.fadeFrame = null;
        onComplete?.();
      }
    };

    sound.fadeFrame = window.requestAnimationFrame(fade);
  };

  const start = async () => {
    const sound = getSound();
    try {
      await sound.audio.play();
      setEnabled(true);
      fadeTo(0.28, 1800);
    } catch {
      setEnabled(false);
    }
  };

  const toggle = async () => {
    if (!enabled) {
      await start();
      return;
    }

    setEnabled(false);
    const sound = getSound();
    fadeTo(0, 700, () => sound.audio.pause());
  };

  useEffect(() => {
    return () => {
      const sound = soundRef.current;
      if (!sound) return;
      if (sound.fadeFrame) window.cancelAnimationFrame(sound.fadeFrame);
      sound.audio.pause();
      sound.audio.removeAttribute("src");
      sound.audio.load();
    };
  }, []);

  return { enabled, start, toggle };
}
