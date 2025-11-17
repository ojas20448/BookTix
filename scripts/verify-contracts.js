const hre = require("hardhat")

// Replace these with your deployed contract addresses
const CONTRACTS = {
  EventTicketNFT: process.env.TICKET_NFT_ADDRESS,
  TicketMarketplace: process.env.MARKETPLACE_ADDRESS,
  ProofOfAttendance: process.env.POAP_ADDRESS,
  TixnToken: process.env.TIXN_TOKEN_ADDRESS,
  AntiScalping: process.env.ANTISCALPING_ADDRESS,
  SocialProfile: process.env.SOCIAL_ADDRESS,
}

async function verifyContract(name, address, constructorArgs = []) {
  console.log(`\nVerifying ${name} at ${address}...`)
  try {
    await hre.run("verify:verify", {
      address: address,
      constructorArguments: constructorArgs,
    })
    console.log(`✅ ${name} verified successfully`)
  } catch (error) {
    if (error.message.includes("Already Verified")) {
      console.log(`✅ ${name} already verified`)
    } else {
      console.log(`❌ ${name} verification failed:`, error.message)
    }
  }
}

async function main() {
  console.log("🔍 Starting contract verification on Etherscan...")
  console.log("Network:", hre.network.name)

  if (!process.env.ETHERSCAN_API_KEY) {
    console.error("❌ ETHERSCAN_API_KEY not found in environment variables")
    process.exit(1)
  }

  // Verify each contract
  await verifyContract("EventTicketNFT", CONTRACTS.EventTicketNFT, [])

  await verifyContract("TicketMarketplace", CONTRACTS.TicketMarketplace, [
    CONTRACTS.EventTicketNFT,
    process.env.PLATFORM_WALLET_ADDRESS,
  ])

  await verifyContract("ProofOfAttendance", CONTRACTS.ProofOfAttendance, [CONTRACTS.EventTicketNFT])

  await verifyContract("TixnToken", CONTRACTS.TixnToken, [])

  await verifyContract("AntiScalping", CONTRACTS.AntiScalping, [CONTRACTS.EventTicketNFT])

  await verifyContract("SocialProfile", CONTRACTS.SocialProfile, [CONTRACTS.EventTicketNFT])

  console.log("\n✅ Verification process complete!")
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
