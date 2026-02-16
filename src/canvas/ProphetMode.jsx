// ─── ProphetMode.jsx ──────────────────────────────────────────────────────
// Post-processing: Chromatic Aberration effect activated when wallet is
// connected on Base ("Prophet Mode").

import { ChromaticAberration } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";

export function ProphetMode({ active }) {
  if (!active) return null;

  return (
    <ChromaticAberration
      blendFunction={BlendFunction.NORMAL}
      offset={[0.002, 0.002]}
      radialModulation
      modulationOffset={0.3}
    />
  );
}
