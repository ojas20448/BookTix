const hre = require("hardhat")
const fs = require("fs")
const path = require("path")

async function main() {
  console.log("🚀 Starting production deployment to Sepolia testnet...")
  console.log("=".repeat(60))

  const [deployer] = await hre.ethers.getSigners()
  const balance = await hre.ethers.provider.getBalance(deployer.address)

  console.log("Deploying contracts with account:", deployer.address)
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH")
  console.log("=".repeat(60))

  if (balance < hre.ethers.parseEther("0.1")) {
    console.warn("⚠️  Warning: Low balance. You may need more ETH for deployment.")
  }

  const deploymentResults = {}

  // 1. Deploy EventTicketNFT
  console.log("\n📝 Step 1/6: Deploying EventTicketNFT...")
  const EventTicketNFT = await hre.ethers.getContractFactory("EventTicketNFT")
  const ticketNFT = await EventTicketNFT.deploy()
  await ticketNFT.waitForDeployment()
  const ticketNFTAddress = await ticketNFT.getAddress()
  console.log("✅ EventTicketNFT deployed to:", ticketNFTAddress)
  deploymentResults.EventTicketNFT = ticketNFTAddress

  // 2. Deploy TicketMarketplace
  console.log("\n📝 Step 2/6: Deploying TicketMarketplace...")
  const platformWallet = deployer.address // Use deployer as platform wallet for now
  const TicketMarketplace = await hre.ethers.getContractFactory("TicketMarketplace")
  const marketplace = await TicketMarketplace.deploy(ticketNFTAddress, platformWallet)
  await marketplace.waitForDeployment()
  const marketplaceAddress = await marketplace.getAddress()
  console.log("✅ TicketMarketplace deployed to:", marketplaceAddress)
  deploymentResults.TicketMarketplace = marketplaceAddress

  // 3. Deploy ProofOfAttendance
  console.log("\n📝 Step 3/6: Deploying ProofOfAttendance...")
  const ProofOfAttendance = await hre.ethers.getContractFactory("ProofOfAttendance")
  const poap = await ProofOfAttendance.deploy(ticketNFTAddress)
  await poap.waitForDeployment()
  const poapAddress = await poap.getAddress()
  console.log("✅ ProofOfAttendance deployed to:", poapAddress)
  deploymentResults.ProofOfAttendance = poapAddress

  // 4. Deploy TixnToken
  console.log("\n📝 Step 4/6: Deploying TixnToken...")
  const TixnToken = await hre.ethers.getContractFactory("TixnToken")
  const tixnToken = await TixnToken.deploy()
  await tixnToken.waitForDeployment()
  const tixnTokenAddress = await tixnToken.getAddress()
  console.log("✅ TixnToken deployed to:", tixnTokenAddress)
  deploymentResults.TixnToken = tixnTokenAddress

  // 5. Deploy AntiScalping
  console.log("\n📝 Step 5/6: Deploying AntiScalping...")
  const AntiScalping = await hre.ethers.getContractFactory("AntiScalping")
  const antiScalping = await AntiScalping.deploy(ticketNFTAddress)
  await antiScalping.waitForDeployment()
  const antiScalpingAddress = await antiScalping.getAddress()
  console.log("✅ AntiScalping deployed to:", antiScalpingAddress)
  deploymentResults.AntiScalping = antiScalpingAddress

  // 6. Deploy SocialProfile
  console.log("\n📝 Step 6/6: Deploying SocialProfile...")
  const SocialProfile = await hre.ethers.getContractFactory("SocialProfile")
  const socialProfile = await SocialProfile.deploy(ticketNFTAddress)
  await socialProfile.waitForDeployment()
  const socialProfileAddress = await socialProfile.getAddress()
  console.log("✅ SocialProfile deployed to:", socialProfileAddress)
  deploymentResults.SocialProfile = socialProfileAddress

  console.log("\n" + "=".repeat(60))
  console.log("🎉 All contracts deployed successfully!")
  console.log("=".repeat(60))

  // Save deployment addresses
  const deploymentData = {
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: deploymentResults,
  }

  const deploymentsDir = path.join(__dirname, "..", "deployments")
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir)
  }

  const filename = `${hre.network.name}-${Date.now()}.json`
  const filepath = path.join(deploymentsDir, filename)
  fs.writeFileSync(filepath, JSON.stringify(deploymentData, null, 2))

  console.log("\n📄 Deployment data saved to:", filepath)

  // Generate .env.local file for frontend
  const envContent = `
# Sepolia Testnet Contract Addresses
# Generated on ${new Date().toISOString()}

NEXT_PUBLIC_TICKET_NFT_ADDRESS=${ticketNFTAddress}
NEXT_PUBLIC_MARKETPLACE_ADDRESS=${marketplaceAddress}
NEXT_PUBLIC_POAP_ADDRESS=${poapAddress}
NEXT_PUBLIC_TIXN_TOKEN_ADDRESS=${tixnTokenAddress}
NEXT_PUBLIC_ANTISCALPING_ADDRESS=${antiScalpingAddress}
NEXT_PUBLIC_SOCIAL_ADDRESS=${socialProfileAddress}

# Network Configuration
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_NETWORK_NAME=sepolia
`.trim()

  const envPath = path.join(__dirname, "..", ".env.local")
  fs.writeFileSync(envPath, envContent)
  console.log("📄 Frontend environment file created: .env.local")

  // Wait for confirmations
  console.log("\n⏳ Waiting for block confirmations...")
  await ticketNFT.deploymentTransaction().wait(5)
  console.log("✅ Contracts confirmed on blockchain")

  // Verify contracts on Etherscan
  if (process.env.ETHERSCAN_API_KEY && hre.network.name !== "localhost") {
    console.log("\n🔍 Starting contract verification on Etherscan...")
    console.log("This may take a few minutes...")

    try {
      await hre.run("verify:verify", {
        address: ticketNFTAddress,
        constructorArguments: [],
      })
      console.log("✅ EventTicketNFT verified")
    } catch (error) {
      console.log("⚠️  EventTicketNFT verification failed:", error.message)
    }

    try {
      await hre.run("verify:verify", {
        address: marketplaceAddress,
        constructorArguments: [ticketNFTAddress, platformWallet],
      })
      console.log("✅ TicketMarketplace verified")
    } catch (error) {
      console.log("⚠️  TicketMarketplace verification failed:", error.message)
    }

    try {
      await hre.run("verify:verify", {
        address: poapAddress,
        constructorArguments: [ticketNFTAddress],
      })
      console.log("✅ ProofOfAttendance verified")
    } catch (error) {
      console.log("⚠️  ProofOfAttendance verification failed:", error.message)
    }

    try {
      await hre.run("verify:verify", {
        address: tixnTokenAddress,
        constructorArguments: [],
      })
      console.log("✅ TixnToken verified")
    } catch (error) {
      console.log("⚠️  TixnToken verification failed:", error.message)
    }

    try {
      await hre.run("verify:verify", {
        address: antiScalpingAddress,
        constructorArguments: [ticketNFTAddress],
      })
      console.log("✅ AntiScalping verified")
    } catch (error) {
      console.log("⚠️  AntiScalping verification failed:", error.message)
    }

    try {
      await hre.run("verify:verify", {
        address: socialProfileAddress,
        constructorArguments: [ticketNFTAddress],
      })
      console.log("✅ SocialProfile verified")
    } catch (error) {
      console.log("⚠️  SocialProfile verification failed:", error.message)
    }
  }

  console.log("\n" + "=".repeat(60))
  console.log("🚀 DEPLOYMENT COMPLETE!")
  console.log("=".repeat(60))
  console.log("\n📋 Next steps:")
  console.log("1. Update your frontend with the contract addresses")
  console.log("2. Test the deployment on Sepolia testnet")
  console.log("3. Set up event monitoring and alerts")
  console.log("4. Configure your platform wallet address")
  console.log("\n🔗 View your contracts on Etherscan:")
  console.log(`https://sepolia.etherscan.io/address/${ticketNFTAddress}`)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("\n❌ Deployment failed:")
    console.error(error)
    process.exit(1)
  })
