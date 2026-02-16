// ─── SearchBar.jsx ────────────────────────────────────────────────────────

import { useRef, useCallback, useEffect } from "react";

export function SearchBar({ value, onChange }) {
  const inputRef = useRef();

  // "/" keyboard shortcut to focus search
  useEffect(() => {
    function onKey(e) {
      if (e.key === "/" && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        onChange("");
        inputRef.current?.blur();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onChange]);

  const handleInput = useCallback(
    (e) => onChange(e.target.value),
    [onChange]
  );

  return (
    <div className="search-bar">
      <svg
        className="search-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input
        ref={inputRef}
        type="text"
        placeholder='Search tracks… ( / )'
        autoComplete="off"
        spellCheck="false"
        value={value}
        onChange={handleInput}
      />
    </div>
  );
}
