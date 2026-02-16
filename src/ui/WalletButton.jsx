// ─── WalletButton.jsx ─────────────────────────────────────────────────────
// Connect / disconnect wallet on Base.

import { useConnect, useDisconnect, useAccount, useChainId } from "wagmi";
import { BASE_CHAIN_ID } from "../lib/constants";

export function WalletButton() {
  const { connectors, connect } = useConnect();
  const { disconnect } = useDisconnect();
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  if (isConnected) {
    const short = `${address.slice(0, 6)}…${address.slice(-4)}`;
    const onBase = chainId === BASE_CHAIN_ID;

    return (
      <div className="wallet-connected">
        <span className={`wallet-dot ${onBase ? "on-base" : ""}`} />
        <span className="wallet-addr">{short}</span>
        {onBase && <span className="prophet-badge">⧫ Prophet</span>}
        <button className="wallet-disconnect" onClick={() => disconnect()}>
          ×
        </button>
      </div>
    );
  }

  return (
    <button
      className="wallet-btn"
      onClick={() => {
        const connector = connectors[0];
        if (connector) connect({ connector });
      }}
    >
      Connect Wallet
    </button>
  );
}
