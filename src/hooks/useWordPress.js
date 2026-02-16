// ─── useWordPress — Fetch tracks from WP REST API ────────────────────────

import { useState, useEffect } from "react";
import { WP_API_URL, WP_NONCE, WP_PER_PAGE, LOCKED_CATEGORY_SLUG } from "../lib/constants";

/**
 * @typedef {Object} Track
 * @property {number}  id
 * @property {string}  title
 * @property {string}  excerpt
 * @property {string}  imageUrl
 * @property {string}  audioUrl
 * @property {string}  link
 * @property {string}  date
 * @property {{ slug: string }[]} categories
 */

const PLACEHOLDER_NAMES = [
  "Midnight Echoes", "Neon Hymn", "Solar Drift", "Obsidian Pulse",
  "Vapor Trail", "Chrome Requiem", "Phantom Frequency", "Amber Signal",
  "Dark Matter Waltz", "Binary Sunset", "Ghost Protocol", "Lucid Static",
  "Prism Break", "Quantum Lullaby", "Ultraviolet Psalm", "Rust & Gold",
  "Stellar Debris", "Cipher Bloom", "Onyx Mirage", "Twilight Codec",
  "Astral Feedback", "Cobalt Dream", "Void Harmonic", "Emerald Glitch",
  "Infrared Sonata", "Nebula Haze", "Coral Syntax", "Sapphire Noise",
  "Crimson Algorithm", "Ivory Distortion",
];

function generatePlaceholders(n) {
  return Array.from({ length: n }, (_, i) => ({
    id: 9000 + i,
    title: PLACEHOLDER_NAMES[i % PLACEHOLDER_NAMES.length],
    excerpt: "Transmission pending…",
    imageUrl: "",
    audioUrl: "",
    link: "#",
    date: new Date().toISOString(),
    categories: [],
  }));
}

export function useWordPress(perPage = WP_PER_PAGE) {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchTracks() {
      try {
        const headers = { Accept: "application/json" };
        if (WP_NONCE) headers["X-WP-Nonce"] = WP_NONCE;

        const res = await fetch(
          `${WP_API_URL}?per_page=${perPage}&_embed&orderby=date&order=desc`,
          { headers }
        );
        if (!res.ok) throw new Error(`WP API ${res.status}`);
        const posts = await res.json();

        if (cancelled) return;

        const mapped = posts.map((p) => {
          const embedded = p._embedded || {};
          const media = embedded["wp:featuredmedia"]?.[0];
          const cats = embedded["wp:term"]?.[0] || [];

          return {
            id: p.id,
            title: p.title?.rendered?.replace(/<[^>]+>/g, "") || "Untitled",
            excerpt:
              p.excerpt?.rendered
                ?.replace(/<[^>]+>/g, "")
                ?.trim()
                ?.slice(0, 120) || "",
            imageUrl: media?.source_url || "",
            audioUrl: p.meta?.audio_url || "",
            link: p.link || "#",
            date: p.date,
            categories: cats.map((c) => ({ slug: c.slug, name: c.name })),
          };
        });

        setTracks(mapped.length > 0 ? mapped : generatePlaceholders(perPage));
      } catch (err) {
        console.warn("[Prophet's Eye] WP fetch failed, using placeholders:", err);
        if (!cancelled) {
          setError(err.message);
          setTracks(generatePlaceholders(perPage));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchTracks();
    return () => { cancelled = true; };
  }, [perPage]);

  return { tracks, loading, error };
}
