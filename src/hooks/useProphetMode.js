// ─── useProphetMode ───────────────────────────────────────────────────────
// Returns true when the user has connected a wallet on Base Network.
// This triggers "Prophet Mode" — Chromatic Aberration post-processing.

import { useAccount, useChainId } from "wagmi";
import { BASE_CHAIN_ID } from "../lib/constants";

export function useProphetMode() {
  const { isConnected } = useAccount();
  const chainId = useChainId();

  const active = isConnected && chainId === BASE_CHAIN_ID;

  return { prophetMode: active, isConnected, chainId };
}
