// ─── ABI Fragments & Contract Addresses ───────────────────────────────────

import { TOKEN_GATE_ADDRESS, MINT_CONTRACT_ADDRESS } from "../lib/constants";

// ERC-1155 — only need balanceOf(address, uint256)
export const ERC1155_ABI = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "account", type: "address" },
      { name: "id", type: "uint256" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
];

// Zora-style open-edition mint — simplified ABI
// purchase(uint256 quantity) payable
export const MINT_ABI = [
  {
    name: "purchase",
    type: "function",
    stateMutability: "payable",
    inputs: [{ name: "quantity", type: "uint256" }],
    outputs: [{ name: "tokenId", type: "uint256" }],
  },
  {
    name: "mintFee",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
];

export { TOKEN_GATE_ADDRESS, MINT_CONTRACT_ADDRESS };
