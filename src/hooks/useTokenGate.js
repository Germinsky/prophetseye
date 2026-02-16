// ─── useTokenGate ─────────────────────────────────────────────────────────
// Check if the connected wallet holds the ERC-1155 token on Base.
// If balance > 0, "Locked" posts are unlocked.

import { useReadContract, useAccount } from "wagmi";
import { ERC1155_ABI, TOKEN_GATE_ADDRESS } from "../web3/contracts";
import { TOKEN_GATE_ID, BASE_CHAIN_ID } from "../lib/constants";

export function useTokenGate() {
  const { address, isConnected } = useAccount();

  const { data: balance, isLoading } = useReadContract({
    address: TOKEN_GATE_ADDRESS,
    abi: ERC1155_ABI,
    functionName: "balanceOf",
    args: address ? [address, BigInt(TOKEN_GATE_ID)] : undefined,
    chainId: BASE_CHAIN_ID,
    // Only query when connected and address available
    query: {
      enabled: isConnected && !!address && TOKEN_GATE_ADDRESS !== "0x0000000000000000000000000000000000000000",
      staleTime: 30_000,
    },
  });

  const hasToken = balance !== undefined && balance > 0n;

  return {
    hasToken,
    balance: balance ?? 0n,
    isLoading,
    isConnected,
  };
}
