// ─── App.jsx ──────────────────────────────────────────────────────────────
// Root application component. Wires together:
//   - WordPress data fetching
//   - R3F 3D Scene (Orb + Dust + PostFX)
//   - Web3 hooks (Prophet Mode, Token Gate, Mint)
//   - HUD overlay (UI)
//   - Audio engine

import { useState, useCallback, useRef, useEffect } from "react";
import { Scene } from "./canvas/Scene";
import { HUD } from "./ui/HUD";
import { useWordPress } from "./hooks/useWordPress";
import { useProphetMode } from "./hooks/useProphetMode";
import { useTokenGate } from "./hooks/useTokenGate";
import { useMintSong } from "./hooks/useMintSong";
import { useAudioEngine } from "./hooks/useAudioEngine";

export function App() {
  // ── Data ──────────────────────────────────────────────────────────
  const { tracks, loading, error } = useWordPress();

  // ── Web3 ──────────────────────────────────────────────────────────
  const { prophetMode } = useProphetMode();
  const { hasToken: tokenGatePass } = useTokenGate();
  const {
    eligible: mintEligible,
    mint,
    startListening,
    updateListenProgress,
    isPending: mintPending,
    isSuccess: mintSuccess,
  } = useMintSong();

  // ── Audio ─────────────────────────────────────────────────────────
  const audio = useAudioEngine();
  const listenIntervalRef = useRef(null);

  // ── UI State ──────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTrack, setActiveTrack] = useState(null);
  const [pinnedTrack, setPinnedTrack] = useState(null);

  // ── Hover → preview audio ─────────────────────────────────────────
  const onTrackHover = useCallback(
    (idx, track) => {
      if (!pinnedTrack) setActiveTrack(track);
      if (track.audioUrl) audio.preview(track.audioUrl);
    },
    [audio, pinnedTrack]
  );

  const onTrackUnhover = useCallback(() => {
    if (!pinnedTrack) setActiveTrack(null);
    audio.stop();
  }, [audio, pinnedTrack]);

  // ── Click → pin info + play full ──────────────────────────────────
  const onTrackClick = useCallback(
    (idx, track) => {
      setPinnedTrack(track);
      setActiveTrack(track);

      // Full audio playback
      if (track.audioUrl) {
        audio.playFull(track.audioUrl);

        // Start listening for mint eligibility
        if (prophetMode) {
          startListening(track);
          // Poll audio progress
          clearInterval(listenIntervalRef.current);
          listenIntervalRef.current = setInterval(() => {
            const el = audio.getAudioElement();
            if (el && el.duration) {
              updateListenProgress(el.currentTime, el.duration);
            }
          }, 500);
        }
      }
    },
    [audio, prophetMode, startListening, updateListenProgress]
  );

  // ── Dismiss pinned panel ──────────────────────────────────────────
  const onDismissPanel = useCallback(() => {
    setPinnedTrack(null);
    setActiveTrack(null);
    audio.stop();
    clearInterval(listenIntervalRef.current);
  }, [audio]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => clearInterval(listenIntervalRef.current);
  }, []);

  return (
    <div className="app-container">
      {/* 3D Scene */}
      <Scene
        tracks={tracks}
        searchQuery={searchQuery}
        prophetMode={prophetMode}
        tokenGatePass={tokenGatePass}
        onTrackHover={onTrackHover}
        onTrackUnhover={onTrackUnhover}
        onTrackClick={onTrackClick}
      />

      {/* 2D Overlay */}
      <HUD
        loading={loading}
        error={error}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeTrack={activeTrack}
        pinnedTrack={pinnedTrack}
        onDismissPanel={onDismissPanel}
        prophetMode={prophetMode}
        mintEligible={mintEligible}
        mintPending={mintPending}
        mintSuccess={mintSuccess}
        onMint={mint}
      />
    </div>
  );
}
