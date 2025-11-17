const hre = require("hardhat")

async function main() {
  console.log("Deploying SocialProfile contract...")

  const SocialProfile = await hre.ethers.getContractFactory("SocialProfile")
  const social = await SocialProfile.deploy()

  await social.waitForDeployment()

  const address = await social.getAddress()
  console.log(`SocialProfile deployed to: ${address}`)

  // Wait for block confirmations
  console.log("Waiting for block confirmations...")
  await social.deploymentTransaction().wait(6)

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

  console.log("\n✅ Deployment complete!")
  console.log("Add to .env:")
  console.log(`NEXT_PUBLIC_SOCIAL_PROFILE_ADDRESS=${address}`)
  console.log("\nFeatures:")
  console.log("- User profiles with username/bio/avatar")
  console.log("- Follow/unfollow organizers")
  console.log("- Event reviews (1-5 stars)")
  console.log("- Friend groups for ticket purchases")
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
