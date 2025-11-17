const hre = require("hardhat")

async function main() {
  console.log("Deploying ProofOfAttendance contract...")

  // Get the deployed EventTicketNFT address
  const ticketContractAddress = process.env.TICKET_NFT_ADDRESS || "0x..."

  const ProofOfAttendance = await hre.ethers.getContractFactory("ProofOfAttendance")
  const poap = await ProofOfAttendance.deploy(ticketContractAddress)

  await poap.waitForDeployment()

  const address = await poap.getAddress()
  console.log(`ProofOfAttendance deployed to: ${address}`)

  // Wait for block confirmations
  console.log("Waiting for block confirmations...")
  await poap.deploymentTransaction().wait(6)

  // Verify on Etherscan
  console.log("Verifying contract on Etherscan...")
  try {
    await hre.run("verify:verify", {
      address: address,
      constructorArguments: [ticketContractAddress],
    })
    console.log("Contract verified successfully")
  } catch (error) {
    console.log("Verification error:", error.message)
  }

  // Set up initial event designs
  console.log("\nSetting up sample event designs...")
  const sampleDesigns = [
    { eventId: 0, hash: "QmPoapDesign1..." },
    { eventId: 1, hash: "QmPoapDesign2..." },
  ]

  for (const design of sampleDesigns) {
    const tx = await poap.setEventDesign(design.eventId, design.hash)
    await tx.wait()
    console.log(`Set design for event ${design.eventId}`)
  }

  console.log("\n✅ Deployment complete!")
  console.log("Add to .env:")
  console.log(`NEXT_PUBLIC_POAP_ADDRESS=${address}`)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
