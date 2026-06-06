/**
 * useUniswapSwap — Wagmi hook for Uniswap V3 token swaps
 *
 * Handles: approval check → approve if needed → execute swap → TX tracking
 */

"use client";

import { useState, useCallback } from "react";
import {
  useWriteContract,
  useReadContract,
  usePublicClient,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseUnits, maxUint256 } from "viem";
import {
  SWAP_ROUTER_ABI,
  ERC20_ABI,
  UNISWAP_V3_ROUTER,
} from "../index";
import type { SwapParams } from "../index";

export function useUniswapSwap() {
  const publicClient = usePublicClient();
  const [swapHash, setSwapHash] = useState<`0x${string}` | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"idle" | "approving" | "swapping" | "done">("idle");

  // Swap contract write
  const {
    writeContractAsync: swapContract,
    data: swapTxHash,
    isPending: swapPending,
  } = useWriteContract();

  // Approve contract write
  const {
    writeContractAsync: approveContract,
    isPending: approvePending,
  } = useWriteContract();

  // Wait for swap receipt
  const { data: swapReceipt } = useWaitForTransactionReceipt({
    hash: swapTxHash,
  });

  /**
   * Check token approval for Uniswap Router
   */
  const { data: allowance } = useReadContract({
    address: swapHash ? undefined : undefined, // placeholder — caller passes token address
    abi: ERC20_ABI,
    functionName: "allowance",
  });

  /**
   * Execute a swap with automatic approval
   */
  const executeSwap = useCallback(
    async (params: SwapParams, tokenInAddress: `0x${string}`, userAddress: `0x${string}`) => {
      setError(null);
      setSwapHash(null);

      try {
        const {
          tokenIn,
          tokenOut,
          amountIn,
          slippageBps,
          deadlineMinutes = 20,
          recipient,
        } = params;

        const recipientAddr = (recipient || userAddress) as `0x${string}`;
        const deadline = BigInt(
          Math.floor(Date.now() / 1000) + deadlineMinutes * 60
        );

        // Calculate minimum output with slippage
        // amountOutMinimum = amountOut * (10000 - slippageBps) / 10000
        // (Quoted off-chain first)

        // Step 1: Check & handle approval
        setStep("approving");

        const currentAllowance = await publicClient?.readContract({
          address: tokenIn as `0x${string}`,
          abi: ERC20_ABI,
          functionName: "allowance",
          args: [userAddress, UNISWAP_V3_ROUTER],
        });

        if (!currentAllowance || currentAllowance < amountIn) {
          await approveContract({
            address: tokenIn as `0x${string}`,
            abi: ERC20_ABI,
            functionName: "approve",
            args: [UNISWAP_V3_ROUTER, maxUint256],
          });
        }

        // Step 2: Execute swap
        setStep("swapping");

        const hash = await swapContract({
          address: UNISWAP_V3_ROUTER,
          abi: SWAP_ROUTER_ABI,
          functionName: "exactInputSingle",
          args: [
            {
              tokenIn: tokenIn as `0x${string}`,
              tokenOut: tokenOut as `0x${string}`,
              fee: 3000, // 0.3% pool (can be parameterized)
              recipient: recipientAddr,
              deadline,
              amountIn,
              amountOutMinimum: 0n, // FIXME: calculate from quote
              sqrtPriceLimitX96: 0n,
            },
          ],
        });

        setSwapHash(hash);
        setStep("done");
        return hash;
      } catch (err: any) {
        setError(err?.message || "Swap failed");
        setStep("idle");
        return null;
      }
    },
    [publicClient, approveContract, swapContract]
  );

  return {
    executeSwap,
    swapHash,
    swapReceipt,
    error,
    step,
    isPending: approvePending || swapPending,
  };
}
