const hre = require("hardhat")

// Configuration
const INITIAL_CONFIG = {
  // Platform fee wallet (should be a multi-sig in production)
  platformWallet: process.env.PLATFORM_WALLET_ADDRESS,

  // Sample event for testing
  sampleEvent: {
    name: "BlockTix Launch Party",
    venue: "Crypto Convention Center",
    category: "Conference",
    date: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60, // 30 days from now
    basePrice: hre.ethers.parseEther("0.05"),
    maxSupply: 100,
    metadataURI: "ipfs://QmSampleEventMetadata123",
  },
}

async function main() {
  console.log("⚙️  Setting up deployed contracts...")

  const [deployer] = await hre.ethers.getSigners()
  console.log("Setup account:", deployer.address)

  // Get deployed contract addresses from environment
  const ticketNFTAddress = process.env.TICKET_NFT_ADDRESS
  const tixnTokenAddress = process.env.TIXN_TOKEN_ADDRESS

  if (!ticketNFTAddress || !tixnTokenAddress) {
    console.error("❌ Contract addresses not found in environment variables")
    console.log("Please run deploy-production.js first")
    process.exit(1)
  }

  // Connect to deployed contracts
  const ticketNFT = await hre.ethers.getContractAt("EventTicketNFT", ticketNFTAddress)
  const tixnToken = await hre.ethers.getContractAt("TixnToken", tixnTokenAddress)

  console.log("\n1️⃣  Creating sample event...")
  try {
    const tx = await ticketNFT.createEvent(
      INITIAL_CONFIG.sampleEvent.name,
      INITIAL_CONFIG.sampleEvent.date,
      INITIAL_CONFIG.sampleEvent.venue,
      INITIAL_CONFIG.sampleEvent.basePrice,
      INITIAL_CONFIG.sampleEvent.maxSupply,
      INITIAL_CONFIG.sampleEvent.metadataURI,
    )
    await tx.wait()
    console.log("✅ Sample event created")
  } catch (error) {
    console.log("⚠️  Sample event creation failed:", error.message)
  }

  console.log("\n2️⃣  Minting initial TIXN tokens...")
  try {
    // Mint tokens to deployer for testing
    const mintAmount = hre.ethers.parseEther("10000")
    const tx = await tixnToken.mint(deployer.address, mintAmount)
    await tx.wait()
    console.log("✅ Minted", hre.ethers.formatEther(mintAmount), "TIXN tokens")
  } catch (error) {
    console.log("⚠️  Token minting failed:", error.message)
  }

  console.log("\n✅ Contract setup complete!")
  console.log("\n📋 Summary:")
  console.log("- Sample event created for testing")
  console.log("- Initial TIXN tokens minted")
  console.log("\n🔗 Visit your dApp to start using the platform!")
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
