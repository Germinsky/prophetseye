// ─── Prophet's Eye — Global Constants ─────────────────────────────────────

// Geometry
export const ORB_RADIUS = 6;
export const CARD_WIDTH = 1.2;
export const CARD_HEIGHT = 1.2;

// Camera / Zoom
export const ZOOM_MIN = 6;
export const ZOOM_MAX = 30;
export const ZOOM_START = 16;
export const CAMERA_FOV = 55;

// Interaction
export const DRAG_SENSITIVITY = 0.003;
export const MOMENTUM_DAMPING = 0.96;
export const AUTO_SPIN_SPEED = 0.001;
export const ZOOM_SPEED = 0.01;

// Visual
export const BG_COLOR = "#050508";
export const BRAND_GREEN = "#1db954";
export const BRAND_PURPLE = "#7c3aed";
export const FOG_DENSITY = 0.012;
export const PARTICLE_COUNT = 3000;

// WordPress
export const WP_API_URL =
  (typeof window !== "undefined" && window.__PROPHETS_EYE_WP_REST__?.url) ||
  import.meta.env.VITE_WP_API_URL ||
  "https://digitalprophets.blog/wp-json/wp/v2/posts";

export const WP_NONCE =
  (typeof window !== "undefined" && window.__PROPHETS_EYE_WP_REST__?.nonce) ||
  "";

export const WP_PER_PAGE =
  (typeof window !== "undefined" && window.__PROPHETS_EYE_WP_REST__?.perPage) ||
  30;

// Web3 — Base Network
export const BASE_CHAIN_ID = 8453;
export const TOKEN_GATE_ADDRESS =
  import.meta.env.VITE_TOKEN_GATE_ADDRESS || "0x0000000000000000000000000000000000000000";
export const TOKEN_GATE_ID =
  parseInt(import.meta.env.VITE_TOKEN_GATE_ID || "1", 10);
export const MINT_CONTRACT_ADDRESS =
  import.meta.env.VITE_MINT_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000";

// Audio
export const LOWPASS_CUTOFF = 800;
export const LOWPASS_OPEN = 20000;

// Locked category slug for token-gated posts
export const LOCKED_CATEGORY_SLUG = "locked";

// Mint condition: user must listen for ≥ 90% of duration
export const MINT_LISTEN_THRESHOLD = 0.9;
