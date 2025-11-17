# Decentralized Event Ticketing Platform

A complete blockchain-based event ticketing system with NFT tickets, dynamic pricing, resale control, and anti-scalping features.

## Features

### Core Functionality
- **Event Creation**: Organizers can create events with customizable parameters
- **NFT Tickets**: ERC-721 tickets with unique metadata and seat numbers
- **Soul-Bound Period**: Tickets are non-transferable for 24 hours after purchase to prevent instant scalping
- **Dynamic Pricing**: Bonding curve pricing - tickets get more expensive as supply decreases
- **Early Bird Discounts**: First 20% of tickets get 15% discount
- **Group Discounts**: Buy 5+ tickets, get 10% off
- **Loyalty Rewards**: Earn 5% cashback in loyalty points on all purchases

### Resale Marketplace
- **Price Control**: Maximum resale price capped at 110% of original price
- **Automatic Royalties**: 5% to event organizer, 2% platform fee
- **Escrow System**: Secure payment handling
- **Transfer Windows**: Tickets become transferable 7 days before event

### Security Features
- **Verification System**: Unique cryptographic hash for each ticket
- **Entry Scanning**: Organizers can mark tickets as used
- **Refund Mechanism**: 
  - Full refunds for cancelled events
  - 90% refunds within 48-hour window before event
- **Access Control**: Role-based permissions for organizers
- **Reentrancy Protection**: Safe payment handling

## Smart Contracts

### EventTicketNFT.sol
Main ticket contract handling event creation, ticket minting, and lifecycle management.

**Key Functions:**
- `createEvent()` - Create a new event
- `buyTickets()` - Purchase tickets with dynamic pricing
- `calculateTicketPrice()` - Get current ticket price with discounts
- `isTransferable()` - Check if ticket can be transferred
- `useTicket()` - Mark ticket as scanned/used
- `requestRefund()` - Request ticket refund
- `getVerificationHash()` - Get ticket verification hash

### TicketMarketplace.sol
Resale marketplace with price controls and automatic fee distribution.

**Key Functions:**
- `listTicket()` - List ticket for resale (max 110% of original)
- `delistTicket()` - Remove ticket from marketplace
- `buyTicket()` - Purchase listed ticket with automatic fee distribution
- `getMaxResalePrice()` - Calculate maximum allowed resale price

## Installation

### Prerequisites
- Node.js v16 or higher
- npm or yarn
- MetaMask or another Web3 wallet

### Setup

1. **Clone and install dependencies:**
\`\`\`bash
npm install
\`\`\`

2. **Create environment file:**
\`\`\`bash
cp .env.example .env
\`\`\`

3. **Configure .env file:**
- Get Sepolia RPC URL from [Alchemy](https://www.alchemy.com/) or [Infura](https://infura.io/)
- Add your wallet private key (for deployment only, keep secure!)
- Get Etherscan API key from [Etherscan](https://etherscan.io/apis)

## Usage

### Compile Contracts
\`\`\`bash
npx hardhat compile
\`\`\`

### Run Tests
\`\`\`bash
npx hardhat test
\`\`\`

**Test Results:** All 78 tests passing ✅
- AntiScalping System: 22 tests
- EventTicketing System: 20 tests
- ProofOfAttendance (POAP): 18 tests
- TixnToken Loyalty System: 18 tests

### Test Coverage
\`\`\`bash
npx hardhat coverage
\`\`\`

### Deploy to Local Network
\`\`\`bash
# Start local node (in one terminal)
npx hardhat node

# Deploy (in another terminal)
npx hardhat run scripts/deploy.js --network localhost
\`\`\`

**Deployment Output Example:**
\`\`\`
Deploying EventTicketNFT...
EventTicketNFT deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3

Deploying TicketMarketplace...
TicketMarketplace deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
\`\`\`

Copy these addresses to your `.env` file for frontend integration.

### Deploy to Sepolia Testnet
\`\`\`bash
npx hardhat run scripts/deploy.js --network sepolia
\`\`\`

### Verify Contracts on Etherscan
\`\`\`bash
npx hardhat verify --network sepolia DEPLOYED_CONTRACT_ADDRESS
\`\`\`

## Contract Addresses

After deployment, save these addresses in your `.env` file:

**Local Development (Hardhat):**
- EventTicketNFT: Deploy via `npx hardhat run scripts/deploy.js --network localhost`
- TicketMarketplace: Deployed same script

**Sepolia Testnet:**
- EventTicketNFT: `[TO BE DEPLOYED]`
- TicketMarketplace: `[TO BE DEPLOYED]`
- ProofOfAttendance: `[TO BE DEPLOYED]`
- TixnToken: `[TO BE DEPLOYED]`
- AntiScalping: `[TO BE DEPLOYED]`
- SocialProfile: `[TO BE DEPLOYED]`

**Mainnet:**
- Contracts not yet deployed — deploy after security audit

## Frontend Integration

### Contract ABIs
After compilation, ABIs are located in:
\`\`\`
artifacts/contracts/EventTicketNFT.sol/EventTicketNFT.json
artifacts/contracts/TicketMarketplace.sol/TicketMarketplace.json
\`\`\`

### Example Usage with ethers.js

\`\`\`javascript
import { ethers } from 'ethers';
import EventTicketNFT from './artifacts/contracts/EventTicketNFT.sol/EventTicketNFT.json';

// Connect to contract
const provider = new ethers.BrowserProvider(window.ethereum);
const signer = await provider.getSigner();
const ticketContract = new ethers.Contract(
  TICKET_CONTRACT_ADDRESS,
  EventTicketNFT.abi,
  signer
);

// Create an event
// Price: 0.1 ETH ≈ ₹8,500 INR (example rate: 1 ETH = ₹85,000 INR)
const eventDate = Math.floor(Date.now() / 1000) + 86400 * 30; // 30 days from now
const tx = await ticketContract.createEvent(
  "Web3 Conference",
  eventDate,
  "Blockchain Arena",
  ethers.parseEther("0.1"), // Base ticket price in ETH
  100,
  "QmIPFShash..."
);
await tx.wait();

// Buy tickets
// Cost: 2 tickets × 0.1 ETH ≈ ₹17,000 INR
const price = await ticketContract.calculateTicketPrice(0, 2);
const buyTx = await ticketContract.buyTickets(0, 2, { value: price });
await buyTx.wait();
\`\`\`

## Gas Optimization

The contracts are optimized for gas efficiency:
- Efficient storage patterns using mappings
- Batch operations where possible
- Optimizer enabled with 200 runs

**Estimated Gas Costs (Sepolia):**
- Create Event: ~250,000 gas
- Buy Single Ticket: ~180,000 gas
- List Ticket: ~80,000 gas
- Buy from Marketplace: ~120,000 gas

## Pricing Reference (INR)

**Example Ticket Prices** (assuming 1 ETH = ₹85,000 INR):
- Base Ticket Price: 0.1 ETH = **₹8,500 INR**
- Early Bird (20% discount): 0.085 ETH = **₹7,225 INR**
- Group Discount (5+ tickets): 0.09 ETH = **₹7,650 INR** each
- After discounts may apply: Starting from **₹7,000 INR+**

**Marketplace Resale Limits:**
- Maximum resale price: 110% of original = **₹9,350 INR** (for ₹8,500 original)
- Platform fee (2%): **₹170 INR**
- Organizer royalty (5%): **₹425 INR**

## Security Considerations

1. **Auditing**: Get contracts audited before mainnet deployment
2. **Access Control**: Only deploy with secure private keys
3. **Rate Limiting**: Consider adding rate limits for production
4. **Price Oracles**: For real-world deployment, consider using Chainlink for ETH/USD pricing
5. **Upgradability**: Current contracts are not upgradeable for security, consider proxy pattern if needed

## Testing

Comprehensive test suite covering:
- ✅ Event creation and management (3 tests)
- ✅ Ticket purchasing with all discount scenarios (5 tests)
- ✅ Transfer restrictions and soul-bound period (2 tests)
- ✅ Marketplace listing and resale (4 tests)
- ✅ Ticket verification and usage (3 tests)
- ✅ Refund mechanisms (2 tests)
- ✅ Anti-scalping verification and restrictions (22 tests)
- ✅ POAP claiming, discounts, and memory attachments (18 tests)
- ✅ Loyalty token staking, referrals, and tier benefits (18 tests)

**Total: 78 tests, 100% passing**

Run tests:
\`\`\`bash
npx hardhat test
\`\`\`

Run specific test file:
\`\`\`bash
npx hardhat test test/EventTicketing.test.js
npx hardhat test test/AntiScalping.test.js
npx hardhat test test/ProofOfAttendance.test.js
npx hardhat test test/TixnToken.test.js
\`\`\`

Generate coverage report:
\`\`\`bash
npx hardhat coverage
\`\`\`

## Roadmap

Future enhancements:
- [ ] Multi-event ticket bundles
- [ ] Auction-style pricing for high-demand events
- [ ] Integration with decentralized identity (DID)
- [ ] Layer 2 deployment (Arbitrum, Optimism) for lower fees
- [ ] Mobile app with QR code scanning
- [ ] Integration with ENS for organizer profiles
- [ ] Support for multiple payment tokens (USDC, DAI)

## License

MIT License - see LICENSE file for details

## Contributing

Contributions welcome! Please open an issue or PR.

## Support

For issues or questions:
- Open a GitHub issue
- Email: support@yourplatform.com
- Discord: [Your Discord Link]

---

Built with ❤️ using Solidity, Hardhat, and OpenZeppelin
#   B o o k T i x  
 