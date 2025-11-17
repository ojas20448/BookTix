# BlockTix Event Ticketing Platform - AI Copilot Instructions

This is a full-stack blockchain event ticketing platform combining **smart contracts** (Solidity), **web3 frontend** (Next.js + Wagmi), and **Hardhat testing/deployment infrastructure**.

## Architecture Overview

### Smart Contracts (Solidity, Sepolia testnet)
Six interdependent contracts in `/contracts`:
- **EventTicketNFT.sol**: Core - ERC721 tickets with soul-bound transfer restrictions (24h after purchase), dynamic bonding-curve pricing, group/early-bird discounts, loyalty points (5% cashback)
- **TicketMarketplace.sol**: Resale marketplace with price caps (110% max), auto-royalty distribution (5% organizer, 2% platform)
- **ProofOfAttendance.sol**: POAP NFTs for event attendance with memory attachments
- **TixnToken.sol**: ERC20 loyalty token with staking, referral rewards, tier-based discounts
- **AntiScalping.sol**: Behavioral monitoring, user verification, identity hashing, event-level restrictions
- **SocialProfile.sol**: User profiles, organizer following, event reviews, community groups

**Data Flow**: Events created → Tickets minted → Marketplace listings → POAPs claimed → Reviews posted

### Frontend (Next.js 16 + React 19)
- **App Router**: `/app` directory with nested routes (events, dashboard, marketplace, profile, etc.)
- **Web3 Integration**: RainbowKit v2 + Wagmi v2 for wallet connection, React Query for contract state
- **UI Library**: Radix-ui primitives + Tailwind CSS (see `/components/ui/*`)
- **Contract Integration**: Lazy-loaded ABIs in `/lib/contracts.ts`, environment-based addresses

### Development Infrastructure
- **Hardhat**: Solidity compilation, testing (Chai/Mocha), Sepolia deployment
- **Testing**: `/test/*.test.js` covering event creation, purchases, transfers, refunds, marketplace flows
- **Deployment**: Multi-stage scripts in `/scripts` (deploy.js for local, deploy-production.js for testnet, setup-contracts.js for initialization)

## Critical Developer Workflows

### Local Development
```bash
npm run dev              # Next.js frontend on localhost:3000
npm run node            # Hardhat local node on localhost:8545 (run in separate terminal)
npm run deploy:local    # Deploy contracts to localhost
```

### Testing & Verification
```bash
npm run compile         # Compile contracts
npm test               # Run Hardhat test suite (~30s)
npm run test:coverage  # Generate coverage report
npm run lint           # Run ESLint on frontend code
```

### Deployment to Sepolia
```bash
npm run deploy:sepolia  # Run deploy-production.js (requires SEPOLIA_RPC_URL, PRIVATE_KEY in .env)
npm run setup          # Initialize state (sample events, tokens)
npm run verify         # Verify contracts on Etherscan
```

### Environment Setup
Create `.env` with:
```
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
PRIVATE_KEY=your_deployer_private_key
ETHERSCAN_API_KEY=your_etherscan_key
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_id
NEXT_PUBLIC_TICKET_NFT_ADDRESS=0x...
NEXT_PUBLIC_MARKETPLACE_ADDRESS=0x...
NEXT_PUBLIC_POAP_ADDRESS=0x...
NEXT_PUBLIC_TIXN_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_ANTISCALPING_ADDRESS=0x...
NEXT_PUBLIC_SOCIAL_ADDRESS=0x...
```

## Project-Specific Patterns & Conventions

### Smart Contract Patterns
1. **State Management**: Events stored as `mapping(uint256 => Event)`, incremental eventId counter. Tickets: `mapping(uint256 => Ticket)` with `_tokenIdCounter` for NFT IDs.
2. **Transfer Restrictions**: `_update()` override enforces `isTransferable()` logic - tickets locked for 24h (SOUL_BOUND_PERIOD), unlocked 7 days before event (TRANSFER_UNLOCK_TIME).
3. **Pricing Model**: Dynamic bonding curve - base price increases by `(soldPercentage * 100) / 100`. Early bird (first 20% of tickets): -15% discount. Group (5+ tickets): -10% discount. Stacks multiplicatively.
4. **Payment Handling**: Direct to organizer via `.call{}` with reentrancy guard. Platform fees and royalties deducted in Marketplace contract, not EventTicketNFT.
5. **Refund Windows**: 48-hour before event = 90% refund. Event cancelled = 100% refund. After: no refunds.
6. **Verification**: Hash-based ticket verification using `keccak256(tokenId || eventId || seatNumber || owner)` for scanning.

### Frontend Patterns
1. **Web3 Provider Stack** (`/components/providers.tsx`): WagmiProvider → QueryClientProvider → RainbowKitProvider (dark theme with accent color oklch 0.75 0.18 175).
2. **Contract ABIs**: Define in `/lib/contracts.ts` as `const abi: const` tuples - avoids runtime JSON parsing. Reload contract state via React Query hooks.
3. **Page Structure**: `app/[route]/page.tsx` files are client-rendered (`"use client"` directive) with conditional navigation based on wallet state.
4. **Mock Data**: `/hooks/use-events.ts` returns mock event objects (id: bigint, soldTickets: number, basePrice: bigint). Production will fetch from contract events.

### Testing Patterns
- **Setup**: Deploy contracts in `beforeEach`, use `ethers.getSigners()` for organizer/buyer roles
- **Time Travel**: `time.latest()` for block timestamps, `time.increase()` for advancing time
- **Event Emission**: `.to.emit(contract, "EventName")` assertions
- **Revert Messages**: `.to.be.revertedWith("message")` - test exact error strings from contract

## Integration Points & External Dependencies

### Wallet Integration (RainbowKit v2 + Wagmi v2)
- Chain config: `wagmi-config.ts` hardcodes Sepolia (`sepolia` from wagmi/chains)
- Connect button: Navigation component uses `useConnectorClient()` and `useAccount()`
- Provider enforces SSR-safe rendering

### Contract State Queries
Use React Query to:
1. Fetch event details via contract read functions
2. Poll user's ticket balance with `getUserTickets(address)`
3. Check transfer eligibility with `isTransferable(tokenId)`

Example pattern:
```typescript
const { data: eventDetails } = useContractRead({
  address: CONTRACTS.EventTicketNFT.address,
  abi: CONTRACTS.EventTicketNFT.abi,
  functionName: 'getEventDetails',
  args: [eventId],
})
```

### Dependencies & Versioning
- **React 19.2.0** with React DOM 19.2.0
- **Next 16** with SSR support
- **Wagmi v2** + **Viem v2** for web3 (replaces ethers.js on frontend)
- **Hardhat v2.27** + **ethers.js v6** for backend contract interaction
- **Radix-ui**: Pinned minor versions (e.g., @radix-ui/react-dialog: 1.1.4) - avoid auto-updates
- **Tailwind v4** with PostCSS

**Known Compatibility Issue**: `--legacy-peer-deps` required for npm install due to React 19 peer dependency gaps in QRCode, some Radix components.

## Discoverable Patterns (Not Aspirational)

1. **Event Creation Flow**: Organizer calls `createEvent()` → stored in events mapping → emits EventCreated
2. **Ticket Purchase**: User calls `buyTickets(eventId, qty)` with ETH value → calculates price with discounts → mints NFTs → awards loyalty points → sends payment to organizer
3. **Resale**: User calls `listTicket(tokenId, price)` → validates price ≤ 110% original → lists in marketplace → buyer calls `buyListedTicket()` → distributes royalties
4. **Verification**: QR scanner calls `getVerificationHash(tokenId)` → organizer scans → calls `useTicket()` to mark used
5. **Refund**: User calls `requestRefund(tokenId)` within window → checks conditions → burns ticket → refunds via call

## Files to Understand First

- **Contract Architecture**: `contracts/EventTicketNFT.sol` (core logic), `lib/contracts.ts` (ABI export)
- **Deployment**: `scripts/deploy-production.js`, `DEPLOYMENT.md`
- **Frontend Web3**: `components/providers.tsx`, `lib/wagmi-config.ts`
- **Testing**: `test/EventTicketing.test.js` (patterns for other contract tests)
- **UI Components**: `components/ui/button.tsx`, `components/ui/card.tsx` (Radix + Tailwind patterns)

## Common Debugging Tips

- **Contract read failures**: Check NEXT_PUBLIC_*_ADDRESS env vars match deployed addresses
- **Wallet connection issues**: Verify network is Sepolia (chainId 11155111), RainbowKit theme imports
- **Gas estimation errors**: Test on local hardhat node first with `npm run node + deploy:local`
- **Transfer restrictions fail**: Use `isTransferable()` to debug soul-bound period logic
- **Pricing calculations**: Dynamic curve is multiplicative with discounts - trace through `calculateTicketPrice()` step-by-step
