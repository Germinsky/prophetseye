// ─── HUD.jsx ──────────────────────────────────────────────────────────────
// Heads-Up Display overlay: header, info panel, search, controls hint,
// wallet button, and loading state.

import { useState, useCallback, useEffect, useRef } from "react";
import { InfoPanel } from "./InfoPanel";
import { SearchBar } from "./SearchBar";
import { WalletButton } from "./WalletButton";
import { GlitchText } from "./GlitchText";

export function HUD({
  loading,
  error,
  searchQuery,
  onSearchChange,
  activeTrack,
  pinnedTrack,
  onDismissPanel,
  prophetMode,
  mintEligible,
  mintPending,
  mintSuccess,
  onMint,
}) {
  const [showHint, setShowHint] = useState(true);

  // Fade out controls hint after 6 seconds
  useEffect(() => {
    const t = setTimeout(() => setShowHint(false), 6000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="hud-overlay">
      {/* ── Loader ─────────────────────────────────────────────────── */}
      {loading && (
        <div className="loader">
          <div className="loader-orb" />
          <p className="loader-text">
            <GlitchText text="Loading transmissions..." speed={40} />
          </p>
        </div>
      )}

      {/* ── Header ─────────────────────────────────────────────────── */}
      <header className="header">
        <div className="brand">
          <svg
            className="brand-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10" />
            <path d="M12 2a15 15 0 0 0-4 10 15 15 0 0 0 4 10" />
            <path d="M2 12h20" />
          </svg>
          <span className="brand-name">DigitalProphets</span>
        </div>
        <div className="header-right">
          <WalletButton />
        </div>
      </header>

      {/* ── Info Panel ─────────────────────────────────────────────── */}
      <InfoPanel
        track={pinnedTrack || activeTrack}
        pinned={!!pinnedTrack}
        onClose={onDismissPanel}
        prophetMode={prophetMode}
        mintEligible={mintEligible}
        mintPending={mintPending}
        mintSuccess={mintSuccess}
        onMint={onMint}
      />

      {/* ── Search Bar ─────────────────────────────────────────────── */}
      <SearchBar value={searchQuery} onChange={onSearchChange} />

      {/* ── Controls Hint ──────────────────────────────────────────── */}
      {showHint && (
        <div className="controls-hint">
          <span>Drag to spin</span>
          <span>·</span>
          <span>Scroll to zoom</span>
          <span>·</span>
          <span>Hover to preview</span>
          <span>·</span>
          <span>Click to play</span>
        </div>
      )}

      {/* ── Prophet Mode indicator ─────────────────────────────────── */}
      {prophetMode && (
        <div className="prophet-mode-indicator">
          <GlitchText text="⧫ PROPHET MODE ACTIVE" speed={35} />
        </div>
      )}
    </div>
  );
}
