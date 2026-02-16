// ─── Web3 Config — Wagmi + Base Network ───────────────────────────────────

import { http, createConfig } from "wagmi";
import { base } from "wagmi/chains";
import { injected, walletConnect } from "wagmi/connectors";

const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "";

export const wagmiConfig = createConfig({
  chains: [base],
  connectors: [
    injected(),
    ...(projectId ? [walletConnect({ projectId })] : []),
  ],
  transports: {
    [base.id]: http(
      import.meta.env.VITE_BASE_RPC_URL || "https://mainnet.base.org"
    ),
  },
});
