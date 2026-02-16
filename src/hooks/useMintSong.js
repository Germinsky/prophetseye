// ─── useMintSong ──────────────────────────────────────────────────────────
// Minting mechanic: "Collect Song" — triggers a mint on Base when the user
// has listened to ≥ 90% of the track duration.
//
// Uses a Zora-style `purchase(uint256 quantity)` payable function.

import { useState, useCallback, useRef, useEffect } from "react";
import { useWriteContract, useAccount, useReadContract } from "wagmi";
import { parseEther } from "viem";
import { MINT_ABI, MINT_CONTRACT_ADDRESS } from "../web3/contracts";
import { BASE_CHAIN_ID, MINT_LISTEN_THRESHOLD } from "../lib/constants";

export function useMintSong() {
  const { address, isConnected } = useAccount();
  const [eligible, setEligible] = useState(false);
  const [activeTrack, setActiveTrack] = useState(null);
  const listenStart = useRef(0);
  const listenElapsed = useRef(0);

  // Read mint fee from contract
  const { data: mintFee } = useReadContract({
    address: MINT_CONTRACT_ADDRESS,
    abi: MINT_ABI,
    functionName: "mintFee",
    chainId: BASE_CHAIN_ID,
    query: {
      enabled: MINT_CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000",
    },
  });

  const { writeContract, isPending, isSuccess, error } = useWriteContract();

  /**
   * Start tracking listen time for a track.
   * @param {{ id: number, title: string, duration?: number }} track
   */
  const startListening = useCallback((track) => {
    setActiveTrack(track);
    listenStart.current = Date.now();
    listenElapsed.current = 0;
    setEligible(false);
  }, []);

  /**
   * Call on each audio timeupdate or interval to check eligibility.
   * @param {number} currentTime   seconds played
   * @param {number} duration      total track duration in seconds
   */
  const updateListenProgress = useCallback(
    (currentTime, duration) => {
      if (!activeTrack || !duration) return;
      listenElapsed.current = currentTime;
      if (currentTime / duration >= MINT_LISTEN_THRESHOLD) {
        setEligible(true);
      }
    },
    [activeTrack]
  );

  /**
   * Trigger the on-chain mint.
   */
  const mint = useCallback(() => {
    if (!isConnected || !eligible) return;

    writeContract({
      address: MINT_CONTRACT_ADDRESS,
      abi: MINT_ABI,
      functionName: "purchase",
      args: [1n],
      value: mintFee ?? parseEther("0.000777"), // Zora default fee
      chainId: BASE_CHAIN_ID,
    });
  }, [isConnected, eligible, writeContract, mintFee]);

  const reset = useCallback(() => {
    setActiveTrack(null);
    setEligible(false);
    listenElapsed.current = 0;
  }, []);

  return {
    eligible,
    activeTrack,
    mint,
    reset,
    startListening,
    updateListenProgress,
    isPending,
    isSuccess,
    error,
  };
}
