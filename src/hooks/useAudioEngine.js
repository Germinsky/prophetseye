// ─── useAudioEngine ───────────────────────────────────────────────────────
// Web Audio API engine with low-pass filter preview, full playback, and
// amplitude analysis for visual reactions.

import { useRef, useCallback, useState } from "react";
import { LOWPASS_CUTOFF, LOWPASS_OPEN } from "../lib/constants";

export function useAudioEngine() {
  const ctxRef = useRef(null);
  const sourceRef = useRef(null);
  const audioRef = useRef(null);
  const filterRef = useRef(null);
  const gainRef = useRef(null);
  const analyserRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentUrl, setCurrentUrl] = useState(null);

  const ensureContext = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const ctx = new (window.AudioContext || window.webkitAudioContext)();

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = LOWPASS_CUTOFF;
    filter.Q.value = 1;

    const gain = ctx.createGain();
    gain.gain.value = 0.7;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;

    filter.connect(gain);
    gain.connect(analyser);
    analyser.connect(ctx.destination);

    ctxRef.current = ctx;
    filterRef.current = filter;
    gainRef.current = gain;
    analyserRef.current = analyser;

    return ctx;
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (sourceRef.current) {
      try { sourceRef.current.disconnect(); } catch {}
      sourceRef.current = null;
    }
    setIsPlaying(false);
    setCurrentUrl(null);
  }, []);

  const play = useCallback(
    (url, fullQuality = false) => {
      if (!url) return;
      if (url === currentUrl && isPlaying) return;

      const ctx = ensureContext();
      stop();

      const audio = new Audio(url);
      audio.crossOrigin = "anonymous";
      audio.loop = !fullQuality;
      audioRef.current = audio;

      const source = ctx.createMediaElementSource(audio);
      source.connect(filterRef.current);
      sourceRef.current = source;

      // Low-pass for preview, open for full play
      filterRef.current.frequency.setTargetAtTime(
        fullQuality ? LOWPASS_OPEN : LOWPASS_CUTOFF,
        ctx.currentTime,
        0.3
      );

      audio.play().catch(() => {});
      setIsPlaying(true);
      setCurrentUrl(url);
    },
    [currentUrl, isPlaying, ensureContext, stop]
  );

  const preview = useCallback((url) => play(url, false), [play]);
  const playFull = useCallback((url) => play(url, true), [play]);

  const getAmplitude = useCallback(() => {
    if (!analyserRef.current) return 0;
    const data = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(data);
    const sum = data.reduce((a, b) => a + b, 0);
    return sum / (data.length * 255);
  }, []);

  const getAudioElement = useCallback(() => audioRef.current, []);

  return {
    preview,
    playFull,
    stop,
    getAmplitude,
    getAudioElement,
    isPlaying,
    currentUrl,
  };
}
