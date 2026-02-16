// ─── GlitchText.jsx ───────────────────────────────────────────────────────
// Typewriter glitch text effect — characters appear one by one with random
// glyph substitution, then resolve to the correct letter.

import { useState, useEffect, useRef } from "react";

const GLITCH_CHARS = "!@#$%^&*()_+-=[]{}|;':\",./<>?01";

export function GlitchText({
  text,
  as: Tag = "span",
  speed = 30,
  glitchDuration = 60,
  className = "",
  style = {},
  onComplete,
}) {
  const [display, setDisplay] = useState("");
  const frameRef = useRef(null);
  const idxRef = useRef(0);

  useEffect(() => {
    if (!text) {
      setDisplay("");
      return;
    }

    idxRef.current = 0;
    setDisplay("");

    const chars = text.split("");
    let glitchPhase = 0;

    function tick() {
      const idx = idxRef.current;

      if (idx >= chars.length) {
        setDisplay(text);
        onComplete?.();
        return;
      }

      if (glitchPhase < 3) {
        // Show random glyph at current position
        const randomChar =
          GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
        setDisplay(text.slice(0, idx) + randomChar);
        glitchPhase++;
        frameRef.current = setTimeout(tick, glitchDuration);
      } else {
        // Resolve to correct character
        setDisplay(text.slice(0, idx + 1));
        idxRef.current = idx + 1;
        glitchPhase = 0;
        frameRef.current = setTimeout(tick, speed);
      }
    }

    frameRef.current = setTimeout(tick, speed);

    return () => {
      if (frameRef.current) clearTimeout(frameRef.current);
    };
  }, [text, speed, glitchDuration, onComplete]);

  return (
    <Tag className={`glitch-text ${className}`} style={style}>
      {display}
      <span className="glitch-cursor">_</span>
    </Tag>
  );
}
