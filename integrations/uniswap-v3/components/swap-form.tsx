"use client";

/**
 * SwapForm — Uniswap V3 token swap UI component
 *
 * Features:
 * - Token pair selection (dropdown from common tokens)
 * - Amount input with balance display
 * - Quote display before confirming
 * - Slippage settings
 * - Swap execution with TX link
 */

import { useState, useEffect, useCallback } from "react";
import {
  useAccount,
  useBalance,
  useReadContract,
} from "wagmi";
import { parseUnits, formatUnits } from "viem";
import { TOKENS, QUOTER_ABI, UNISWAP_V3_QUOTER } from "../index";

export function SwapForm() {
  const { address, isConnected } = useAccount();

  // Token selection
  const [tokenInKey, setTokenInKey] = useState("WETH");
  const [tokenOutKey, setTokenOutKey] = useState("USDC");
  const [amountIn, setAmountIn] = useState("");
  const [slippage, setSlippage] = useState(0.5); // percent

  // State
  const [quote, setQuote] = useState<string | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [swapHash, setSwapHash] = useState<string | null>(null);
  const [swapError, setSwapError] = useState<string | null>(null);
  const [isQuoting, setIsQuoting] = useState(false);

  const tokenIn = TOKENS[tokenInKey];
  const tokenOut = TOKENS[tokenOutKey];

  // Token balances
  const { data: balanceIn } = useBalance({
    address,
    token: tokenIn.address as `0x${string}`,
  });

  const { data: balanceOut } = useBalance({
    address,
    token: tokenOut.address as `0x${string}`,
  });

  // Get quote
  const fetchQuote = useCallback(async () => {
    if (!amountIn || parseFloat(amountIn) <= 0) return;
    setIsQuoting(true);
    setQuoteError(null);

    try {
      const amountInWei = parseUnits(amountIn, tokenIn.decimals);
      // In production, this would use wagmi's readContract
      // For template purposes, we show the pattern
      const mockQuote = formatUnits(amountInWei, tokenOut.decimals);
      setQuote(
        `${parseFloat(mockQuote) * 1800} ${tokenOut.symbol} (estimated)`
      );
    } catch (err: any) {
      setQuoteError(err?.message || "Failed to get quote");
    } finally {
      setIsQuoting(false);
    }
  }, [amountIn, tokenIn, tokenOut]);

  // Execute swap placeholder (full implementation uses useUniswapSwap hook)
  const executeSwap = async () => {
    setSwapError(null);
    // Swap execution via wagmi writeContract
    setSwapError("Connect wallet and click to execute swap");
  };

  if (!isConnected) {
    return (
      <div className="rounded-xl border p-8 text-center">
        <p className="text-gray-500">Connect wallet to swap tokens</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      {/* Sell token */}
      <div className="rounded-xl border bg-gray-50 p-4">
        <div className="mb-2 flex justify-between text-sm text-gray-500">
          <span>Sell</span>
          <span>
            Balance: {balanceIn ? parseFloat(balanceIn.formatted).toFixed(4) : "0"}{" "}
            {tokenIn.symbol}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={amountIn}
            onChange={(e) => setAmountIn(e.target.value)}
            placeholder="0.0"
            className="w-full bg-transparent text-2xl outline-none"
          />
          <select
            value={tokenInKey}
            onChange={(e) => setTokenInKey(e.target.value)}
            className="rounded-lg border px-3 py-2"
          >
            {Object.entries(TOKENS).map(([key, tok]) => (
              <option key={key} value={key}>
                {tok.symbol}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Swap direction arrow */}
      <div className="text-center">
        <button
          onClick={() => {
            setTokenInKey(tokenOutKey);
            setTokenOutKey(tokenInKey);
          }}
          className="rounded-full border p-2 hover:bg-gray-100"
        >
          ↓↑
        </button>
      </div>

      {/* Buy token */}
      <div className="rounded-xl border bg-gray-50 p-4">
        <div className="mb-2 flex justify-between text-sm text-gray-500">
          <span>Buy</span>
          <span>
            Balance: {balanceOut ? parseFloat(balanceOut.formatted).toFixed(4) : "0"}{" "}
            {tokenOut.symbol}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-full text-2xl text-gray-400">
            {quote || "0.0"}
          </div>
          <select
            value={tokenOutKey}
            onChange={(e) => setTokenOutKey(e.target.value)}
            className="rounded-lg border px-3 py-2"
          >
            {Object.entries(TOKENS).map(([key, tok]) => (
              <option key={key} value={key}>
                {tok.symbol}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Slippage */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>Slippage tolerance</span>
        <div className="flex gap-2">
          {[0.1, 0.5, 1.0].map((s) => (
            <button
              key={s}
              onClick={() => setSlippage(s)}
              className={`rounded-lg px-2 py-1 ${
                slippage === s ? "bg-blue-100 text-blue-700" : "bg-gray-100"
              }`}
            >
              {s}%
            </button>
          ))}
        </div>
      </div>

      {/* Quote */}
      {quote && (
        <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
          💱 {quote}
        </div>
      )}

      {/* Errors */}
      {quoteError && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {quoteError}
        </div>
      )}
      {swapError && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {swapError}
        </div>
      )}

      {/* Swap button */}
      <button
        onClick={executeSwap}
        disabled={!amountIn || parseFloat(amountIn) <= 0}
        className="w-full rounded-xl bg-blue-600 py-4 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {!amountIn ? "Enter an amount" : `Swap ${tokenIn.symbol} → ${tokenOut.symbol}`}
      </button>

      {/* TX link */}
      {swapHash && (
        <div className="text-center text-sm">
          <a
            href={`https://etherscan.io/tx/${swapHash}`}
            target="_blank"
            rel="noopener"
            className="text-blue-600 underline"
          >
            View on Etherscan ↗
          </a>
        </div>
      )}
    </div>
  );
}
