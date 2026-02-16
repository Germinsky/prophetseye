// ─── main.jsx ─────────────────────────────────────────────────────────────
// Entry point: wraps App in Web3Provider + StrictMode.

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Web3Provider } from "./web3/provider";
import { App } from "./App";
import "./styles/global.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Web3Provider>
      <App />
    </Web3Provider>
  </StrictMode>
);
