const hre = require("hardhat")

async function main() {
  console.log("Deploying AntiScalping contract...")

  // Replace with your deployed EventTicketNFT address
  const TICKET_CONTRACT_ADDRESS = process.env.TICKET_CONTRACT_ADDRESS

  if (!TICKET_CONTRACT_ADDRESS) {
    throw new Error("Please set TICKET_CONTRACT_ADDRESS in .env")
  }

  const AntiScalping = await hre.ethers.getContractFactory("AntiScalping")
  const antiScalping = await AntiScalping.deploy(TICKET_CONTRACT_ADDRESS)

  await antiScalping.waitForDeployment()

  const address = await antiScalping.getAddress()
  console.log("AntiScalping deployed to:", address)

  // Wait for block confirmations
  console.log("Waiting for block confirmations...")
  await antiScalping.deploymentTransaction().wait(5)

  // Verify contract on Etherscan
  if (process.env.ETHERSCAN_API_KEY) {
    console.log("Verifying contract on Etherscan...")
    try {
      await hre.run("verify:verify", {
        address: address,
        constructorArguments: [TICKET_CONTRACT_ADDRESS],
      })
      console.log("Contract verified successfully")
    } catch (error) {
      console.log("Verification error:", error.message)
    }
  }

  return address
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
