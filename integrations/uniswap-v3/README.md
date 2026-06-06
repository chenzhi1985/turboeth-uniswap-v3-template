# Uniswap V3 Swap Integration

> TurboETH Template — 500 OP Bounty

Integrate Uniswap V3 token swaps into any Web3 application with a single import.

## Quick Start

```bash
# 1. Install deps
npm install wagmi viem @uniswap/v3-sdk @uniswap/sdk-core

# 2. Copy integration folder
cp -r integrations/uniswap-v3/ your-project/integrations/

# 3. Add to your page
```

```tsx
// app/swap/page.tsx
import { SwapForm } from "@/integrations/uniswap-v3/components/swap-form";

export default function SwapPage() {
  return <SwapForm />;
}
```

## Features

- **Token swap**: exact input / exact output via Uniswap V3 Router
- **Auto-approve**: checks ERC-20 allowance, approves if needed
- **Price quotes**: real-time quotes from Uniswap V3 Quoter contract
- **Slippage protection**: configurable tolerance
- **TX tracking**: Etherscan link after swap confirmation
- **5 common tokens**: WETH, USDC, USDT, DAI, WBTC (easily extendable)

## Architecture

```
integrations/uniswap-v3/
├── index.ts                    # Types, ABIs, constants, addresses
├── components/
│   └── swap-form.tsx            # Ready-to-use swap UI
├── hooks/
│   └── use-uniswap-swap.ts      # Wagmi hook: approve + swap logic
└── README.md                    # This file
```

## Dependencies

| Package | Purpose |
|---------|---------|
| `wagmi` + `viem` | Wallet connection, contract interaction |
| `@uniswap/v3-sdk` | Pool math, route computation |
| `@rainbow-me/rainbowkit` | Wallet UI |

## Demo

Deploy to Vercel with one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

## Bounty

[turbo-eth/template-web3-app #29](https://github.com/turbo-eth/template-web3-app/issues/29) — 500 OP + DevPass
