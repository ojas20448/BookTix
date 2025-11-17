async function main() {
  const hre = require('hardhat')
  const ethers = hre.ethers
  const [owner, user1] = await ethers.getSigners()

  const Tixn = await ethers.getContractFactory('TixnToken')
  const tixn = await Tixn.deploy()
  await tixn.waitForDeployment()

  console.log('Contract address:', await tixn.getAddress())

  const mintAmount = ethers.parseEther('1000')
  await tixn.mint(user1.address, mintAmount)

  const bal = await tixn.balanceOf(user1.address)
  console.log('User1 balance:', bal.toString())

  const allowanceBefore = await tixn.allowance(user1.address, await tixn.getAddress())
  console.log('Allowance before:', allowanceBefore.toString())

  const stakeAmount = ethers.parseEther('100')
  // user approves
  const tx = await tixn.connect(user1).approve(await tixn.getAddress(), stakeAmount)
  await tx.wait()

  const allowanceAfter = await tixn.allowance(user1.address, await tixn.getAddress())
  console.log('Allowance after:', allowanceAfter.toString())

  try {
    const stakeTx = await tixn.connect(user1).stake(stakeAmount)
    await stakeTx.wait()
    console.log('Stake succeeded')
  } catch (err) {
    console.error('Stake failed:', err.message)
  }

  const staked = await tixn.stakes(user1.address)
  console.log('Staked info:', staked.amount.toString(), staked.tier.toString())
}

main().catch(err => { console.error(err); process.exitCode = 1 })
