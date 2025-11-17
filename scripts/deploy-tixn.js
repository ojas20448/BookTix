const hre = require("hardhat")

async function main() {
  console.log("Deploying TixnToken contract...")

  const TixnToken = await hre.ethers.getContractFactory("TixnToken")
  const tixn = await TixnToken.deploy()

  await tixn.waitForDeployment()

  const address = await tixn.getAddress()
  console.log(`TixnToken deployed to: ${address}`)

  // Wait for block confirmations
  console.log("Waiting for block confirmations...")
  await tixn.deploymentTransaction().wait(6)

  // Verify on Etherscan
  console.log("Verifying contract on Etherscan...")
  try {
    await hre.run("verify:verify", {
      address: address,
      constructorArguments: [],
    })
    console.log("Contract verified successfully")
  } catch (error) {
    console.log("Verification error:", error.message)
  }

  // Get deployed EventTicketNFT address
  const ticketContractAddress = process.env.TICKET_NFT_ADDRESS

  if (ticketContractAddress) {
    console.log("\nSetting ticket contract address...")
    const tx = await tixn.setTicketContract(ticketContractAddress)
    await tx.wait()
    console.log("Ticket contract linked successfully")
  }

  console.log("\n✅ Deployment complete!")
  console.log("Add to .env:")
  console.log(`NEXT_PUBLIC_TIXN_TOKEN_ADDRESS=${address}`)
  console.log("\nToken Info:")
  console.log("- Initial Supply: 10,000,000 TIXN")
  console.log("- Staking APY: 20%")
  console.log("- Tiers: Bronze (100), Silver (500), Gold (1000)")
  console.log("- Referral Reward: 10% of first purchase")
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
