// ─── InfoPanel.jsx ────────────────────────────────────────────────────────
// Pinned info panel with track details, link, and optional mint button.
// Stays visible on click until dismissed.

import { GlitchText } from "./GlitchText";

export function InfoPanel({
  track,
  pinned,
  onClose,
  mintEligible,
  mintPending,
  mintSuccess,
  onMint,
  prophetMode,
}) {
  if (!track) return null;

  const isVisible = !!track;
  const classes = [
    "info-panel",
    isVisible && "visible",
    pinned && "pinned",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <aside className={classes}>
      <button
        className="info-close-btn"
        onClick={onClose}
        title="Close"
        aria-label="Close"
      >
        &times;
      </button>

      <p className="info-label">
        {prophetMode ? "⧫ PROPHET MODE" : "NOW FOCUSED"}
      </p>

      <h2 className="info-title">
        <GlitchText text={track.title} speed={25} />
      </h2>

      <p className="info-excerpt">{track.excerpt || "—"}</p>

      <a
        className="info-cta"
        href={track.link}
        target="_blank"
        rel="noopener noreferrer"
      >
        Open ↗
      </a>

      {/* Mint CTA — only in Prophet Mode when eligible */}
      {prophetMode && (
        <div className="mint-section">
          {mintSuccess ? (
            <p className="mint-status mint-success">✦ Collected ✦</p>
          ) : mintEligible ? (
            <button
              className="mint-btn"
              onClick={onMint}
              disabled={mintPending}
            >
              {mintPending ? "Minting…" : "⧫ Collect Song"}
            </button>
          ) : (
            <p className="mint-status">Listen to unlock mint…</p>
          )}
        </div>
      )}
    </aside>
  );
}
