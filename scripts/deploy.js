const hre = require("hardhat")

async function main() {
  console.log("Starting deployment...\n")

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners()
  console.log("Deploying contracts with account:", deployer.address)
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString(), "\n")

  // Deploy EventTicketNFT
  console.log("Deploying EventTicketNFT...")
  const EventTicketNFT = await hre.ethers.getContractFactory("EventTicketNFT")
  const ticketNFT = await EventTicketNFT.deploy()
  await ticketNFT.waitForDeployment()
  const ticketNFTAddress = await ticketNFT.getAddress()
  console.log("EventTicketNFT deployed to:", ticketNFTAddress)

  // Deploy TicketMarketplace
  console.log("\nDeploying TicketMarketplace...")
  const platformWallet = deployer.address // Use deployer as platform wallet for now
  const TicketMarketplace = await hre.ethers.getContractFactory("TicketMarketplace")
  const marketplace = await TicketMarketplace.deploy(ticketNFTAddress, platformWallet)
  await marketplace.waitForDeployment()
  const marketplaceAddress = await marketplace.getAddress()
  console.log("TicketMarketplace deployed to:", marketplaceAddress)

  console.log("\n=== Deployment Summary ===")
  console.log("EventTicketNFT:", ticketNFTAddress)
  console.log("TicketMarketplace:", marketplaceAddress)
  console.log("Platform Wallet:", platformWallet)
  console.log("\nSave these addresses for your frontend integration!")

  // Wait for block confirmations (optional, for verification)
  if (hre.network.name !== "localhost" && hre.network.name !== "hardhat") {
    console.log("\nWaiting for block confirmations...")
    await ticketNFT.deploymentTransaction().wait(6)
    await marketplace.deploymentTransaction().wait(6)

    console.log("\nVerifying contracts on Etherscan...")
    try {
      await hre.run("verify:verify", {
        address: ticketNFTAddress,
        constructorArguments: [],
      })
      console.log("EventTicketNFT verified!")
    } catch (error) {
      console.log("Error verifying EventTicketNFT:", error.message)
    }

    try {
      await hre.run("verify:verify", {
        address: marketplaceAddress,
        constructorArguments: [ticketNFTAddress, platformWallet],
      })
      console.log("TicketMarketplace verified!")
    } catch (error) {
      console.log("Error verifying TicketMarketplace:", error.message)
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
