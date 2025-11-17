# Deployment Guide

Complete guide for deploying the BlockTix Event Ticketing Platform to production.

## Prerequisites

Before deploying, ensure you have:

1. **Node.js & npm** installed (v18+ recommended)
2. **Sepolia testnet ETH** (at least 0.5 ETH for deployment)
   - Get testnet ETH from [Sepolia Faucet](https://sepoliafaucet.com/)
3. **Alchemy or Infura account** for RPC endpoint
4. **Etherscan API key** for contract verification
5. **Private key** of deployment wallet (NEVER commit this!)

## Environment Setup

### 1. Configure Backend Environment

Create a `.env` file in the root directory:

\`\`\`bash
# Sepolia RPC URL (from Alchemy/Infura)
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR-API-KEY

# Deployment wallet private key (KEEP SECRET!)
PRIVATE_KEY=your_private_key_here

# Etherscan API key for verification
ETHERSCAN_API_KEY=your_etherscan_api_key

# Platform wallet address (for receiving fees)
PLATFORM_WALLET_ADDRESS=0x...

# Contract addresses (will be filled after deployment)
TICKET_NFT_ADDRESS=
MARKETPLACE_ADDRESS=
POAP_ADDRESS=
TIXN_TOKEN_ADDRESS=
ANTISCALPING_ADDRESS=
SOCIAL_ADDRESS=
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install
\`\`\`

## Deployment Steps

### Step 1: Compile Contracts

\`\`\`bash
npx hardhat compile
\`\`\`

Verify no compilation errors before proceeding.

### Step 2: Run Tests

\`\`\`bash
npx hardhat test
\`\`\`

Ensure all tests pass before deploying to production.

### Step 3: Deploy to Sepolia

\`\`\`bash
npx hardhat run scripts/deploy-production.js --network sepolia
\`\`\`

This script will:
- Deploy all 6 smart contracts
- Save deployment addresses to `deployments/`
- Generate `.env.local` for frontend
- Verify contracts on Etherscan (if API key provided)

**Expected Output:**
\`\`\`
🚀 Starting production deployment to Sepolia testnet...
Deploying contracts with account: 0x...
Account balance: 1.5 ETH

✅ EventTicketNFT deployed to: 0x...
✅ TicketMarketplace deployed to: 0x...
✅ ProofOfAttendance deployed to: 0x...
✅ TixnToken deployed to: 0x...
✅ AntiScalping deployed to: 0x...
✅ SocialProfile deployed to: 0x...

🎉 All contracts deployed successfully!
\`\`\`

### Step 4: Setup Contracts

Run the setup script to configure initial state:

\`\`\`bash
# Update .env with deployed addresses first
npx hardhat run scripts/setup-contracts.js --network sepolia
\`\`\`

This will:
- Create a sample event for testing
- Mint initial TIXN loyalty tokens

### Step 5: Verify Contracts (if not done automatically)

If verification failed during deployment, run manually:

\`\`\`bash
npx hardhat run scripts/verify-contracts.js --network sepolia
\`\`\`

## Frontend Deployment

### Step 1: Configure Frontend Environment

The deployment script automatically creates `.env.local` with contract addresses. Verify it contains:

\`\`\`bash
NEXT_PUBLIC_TICKET_NFT_ADDRESS=0x...
NEXT_PUBLIC_MARKETPLACE_ADDRESS=0x...
NEXT_PUBLIC_POAP_ADDRESS=0x...
NEXT_PUBLIC_TIXN_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_ANTISCALPING_ADDRESS=0x...
NEXT_PUBLIC_SOCIAL_ADDRESS=0x...
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_NETWORK_NAME=sepolia
\`\`\`

### Step 2: Build Frontend

\`\`\`bash
npm run build
\`\`\`

### Step 3: Deploy to Vercel

#### Option A: CLI Deployment

\`\`\`bash
npm install -g vercel
vercel --prod
\`\`\`

#### Option B: GitHub Integration

1. Push code to GitHub
2. Import repository in Vercel dashboard
3. Add environment variables in Vercel project settings
4. Deploy

### Step 4: Configure Environment Variables in Vercel

Add the following to your Vercel project settings:

\`\`\`
NEXT_PUBLIC_TICKET_NFT_ADDRESS=0x...
NEXT_PUBLIC_MARKETPLACE_ADDRESS=0x...
NEXT_PUBLIC_POAP_ADDRESS=0x...
NEXT_PUBLIC_TIXN_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_ANTISCALPING_ADDRESS=0x...
NEXT_PUBLIC_SOCIAL_ADDRESS=0x...
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_NETWORK_NAME=sepolia
\`\`\`

## Post-Deployment Checklist

- [ ] All contracts deployed and verified on Etherscan
- [ ] Frontend deployed and accessible
- [ ] Wallet connection working
- [ ] Test event creation flow
- [ ] Test ticket purchase flow
- [ ] Test marketplace listing
- [ ] Test POAP claiming
- [ ] Test loyalty token staking
- [ ] Verify anti-scalping mechanisms
- [ ] Test user verification flow
- [ ] Configure monitoring and alerts

## Monitoring & Maintenance

### Contract Events

Monitor important events:
- `EventCreated` - New events being created
- `TicketMinted` - Ticket purchases
- `TicketListed` - Marketplace listings
- `POAPMinted` - POAP claims
- `UserFlagged` - Anti-scalping flags

### Recommended Tools

- **Etherscan**: Monitor transactions and contract interactions
- **Tenderly**: Advanced debugging and monitoring
- **OpenZeppelin Defender**: Automated security monitoring
- **Alchemy/Infura Dashboard**: API usage and performance

## Mainnet Deployment

When ready for mainnet:

1. **Security Audit**: Get contracts professionally audited
2. **Update Config**: Change network to `mainnet` in hardhat.config.js
3. **Mainnet RPC**: Use mainnet RPC URL
4. **Real ETH**: Ensure sufficient ETH for gas fees (estimate 0.5-1 ETH)
5. **Multi-sig Wallet**: Use Gnosis Safe for platform wallet
6. **Gradual Rollout**: Start with limited features, monitor, then expand

### Mainnet Deployment Command

\`\`\`bash
npx hardhat run scripts/deploy-production.js --network mainnet
\`\`\`

## Troubleshooting

### Common Issues

**"Insufficient funds for gas"**
- Solution: Add more ETH to deployment wallet

**"Transaction underpriced"**
- Solution: Increase gas price in hardhat.config.js

**"Contract verification failed"**
- Solution: Run manual verification with `verify-contracts.js`

**"Nonce too low"**
- Solution: Wait for pending transactions or reset nonce

### Support

For deployment issues:
1. Check Hardhat documentation
2. Review Etherscan transaction logs
3. Test on local network first with `npx hardhat node`

## Gas Optimization

Typical gas costs on Sepolia (estimate):

| Contract | Deployment Cost |
|----------|----------------|
| EventTicketNFT | ~3,500,000 gas |
| TicketMarketplace | ~2,000,000 gas |
| ProofOfAttendance | ~2,500,000 gas |
| TixnToken | ~2,800,000 gas |
| AntiScalping | ~3,000,000 gas |
| SocialProfile | ~2,500,000 gas |

**Total: ~16,300,000 gas**

At 30 gwei: ~0.5 ETH
At 50 gwei: ~0.8 ETH

## Security Best Practices

1. **Never commit private keys** - Use .env and .gitignore
2. **Use multi-sig** for platform wallet in production
3. **Enable monitoring** for suspicious activity
4. **Rate limit** RPC endpoints
5. **Regular backups** of deployment data
6. **Update dependencies** regularly for security patches

## Next Steps

After successful deployment:

1. Create your first event
2. Invite users to test
3. Monitor gas usage and optimize
4. Gather feedback and iterate
5. Plan mainnet migration

---

**Deployment Date**: _To be filled after deployment_  
**Network**: Sepolia Testnet  
**Deployer**: _Your address_  
**Version**: 1.0.0
