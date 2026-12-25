import { useEffect, useRef, useState } from "react";

type AmbientSound = {
  audio: HTMLAudioElement;
  fadeFrame: number | null;
  removeErrorListener: () => void;
};

export function useAmbientSound() {
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const soundRef = useRef<AmbientSound | null>(null);
  const wantsSoundRef = useRef(false);
  const requestRef = useRef(0);

  const cancelFade = (sound: AmbientSound) => {
    if (sound.fadeFrame !== null) window.cancelAnimationFrame(sound.fadeFrame);
    sound.fadeFrame = null;
  };

  const getSound = () => {
    if (soundRef.current) return soundRef.current;
    const audio = new Audio();
    audio.src = audio.canPlayType('audio/ogg; codecs="vorbis"')
      ? "/audio/garden-breeze.ogg"
      : "/audio/garden-breeze.mp3";
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    const sound: AmbientSound = {
      audio,
      fadeFrame: null,
      removeErrorListener: () => audio.removeEventListener("error", onError),
    };
    const onError = () => {
      if (soundRef.current !== sound) return;
      requestRef.current += 1;
      wantsSoundRef.current = false;
      cancelFade(sound);
      audio.volume = 0;
      audio.pause();
      setEnabled(false);
      setError("The soundscape could not load. Try the sound button again.");
    };
    audio.addEventListener("error", onError);
    soundRef.current = sound;
    return sound;
  };

  const fadeTo = (sound: AmbientSound, target: number, duration: number, onComplete?: () => void) => {
    cancelFade(sound);
    const initial = sound.audio.volume;
    const startedAt = performance.now();

    const fade = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      sound.audio.volume = Math.min(1, Math.max(0, initial + (target - initial) * eased));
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
    if (wantsSoundRef.current) return;
    const sound = getSound();
    const request = ++requestRef.current;
    wantsSoundRef.current = true;
    setEnabled(true);
    setError(null);
    // Cancel an earlier mute immediately, before awaiting the browser's play request.
    cancelFade(sound);
    try {
      if (sound.audio.error) sound.audio.load();
      await sound.audio.play();
      if (request !== requestRef.current || soundRef.current !== sound || !wantsSoundRef.current) return;
      fadeTo(sound, 0.28, 1800);
    } catch {
      if (request !== requestRef.current || soundRef.current !== sound) return;
      wantsSoundRef.current = false;
      sound.audio.pause();
      setEnabled(false);
      setError("Sound could not start. Try the sound button again.");
    }
  };

  const toggle = async () => {
    // Use intent, so a second click can mute while play() is still pending.
    if (!wantsSoundRef.current) {
      await start();
      return;
    }

    wantsSoundRef.current = false;
    requestRef.current += 1;
    setEnabled(false);
    setError(null);
    const sound = soundRef.current;
    if (!sound) return;
    if (sound.audio.volume === 0) {
      cancelFade(sound);
      sound.audio.pause();
      return;
    }
    fadeTo(sound, 0, 700, () => sound.audio.pause());
  };

  useEffect(() => {
    return () => {
      requestRef.current += 1;
      wantsSoundRef.current = false;
      const sound = soundRef.current;
      soundRef.current = null;
      if (!sound) return;
      cancelFade(sound);
      sound.removeErrorListener();
      sound.audio.pause();
      sound.audio.removeAttribute("src");
      sound.audio.load();
    };
  }, []);

  return { enabled, error, start, toggle };
}
