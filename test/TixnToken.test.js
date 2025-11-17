const { expect } = require("chai")
const { ethers } = require("hardhat")
const { time } = require("@nomicfoundation/hardhat-network-helpers")

describe("TixnToken Loyalty System", () => {
  let tixnToken
  let owner
  let user1
  let user2
  let referrer

  beforeEach(async () => {
    ;[owner, user1, user2, referrer] = await ethers.getSigners()

    const TixnToken = await ethers.getContractFactory("TixnToken")
    tixnToken = await TixnToken.deploy()
    await tixnToken.waitForDeployment()

    // Mint some tokens for testing
    await tixnToken.mint(user1.address, ethers.parseEther("1000"))
    await tixnToken.mint(user2.address, ethers.parseEther("500"))
  })

  describe("Token Staking", () => {
    it("Should allow staking tokens", async () => {
      const stakeAmount = ethers.parseEther("100")
      await tixnToken.connect(user1).approve(await tixnToken.getAddress(), stakeAmount)

      await expect(tixnToken.connect(user1).stake(stakeAmount)).to.emit(tixnToken, "TokensStaked")

      const userInfo = await tixnToken.getUserInfo(user1.address)
      expect(userInfo[0]).to.equal(stakeAmount) // stakedAmount
    })

    it("Should calculate tier correctly based on stake", async () => {
      // Bronze tier: 100-499 TIXN
      const bronzeAmount = ethers.parseEther("100")
      await tixnToken.connect(user1).approve(await tixnToken.getAddress(), bronzeAmount)
      await tixnToken.connect(user1).stake(bronzeAmount)

      const tier = await tixnToken.getUserTier(user1.address)
      expect(tier).to.equal(1) // Bronze
    })

    it("Should upgrade tier with more staking", async () => {
      // First stake to Bronze
      await tixnToken.connect(user1).approve(await tixnToken.getAddress(), ethers.parseEther("100"))
      await tixnToken.connect(user1).stake(ethers.parseEther("100"))

      // Stake more to reach Silver (500 TIXN)
      await tixnToken.connect(user1).approve(await tixnToken.getAddress(), ethers.parseEther("400"))
      await tixnToken.connect(user1).stake(ethers.parseEther("400"))

      const tier = await tixnToken.getUserTier(user1.address)
      expect(tier).to.equal(2) // Silver
    })

    it("Should reject staking without approval", async () => {
      const stakeAmount = ethers.parseEther("100")
      await expect(tixnToken.connect(user1).stake(stakeAmount)).to.be.reverted
    })
  })

  describe("Unstaking and Rewards", () => {
    beforeEach(async () => {
      const stakeAmount = ethers.parseEther("500")
      await tixnToken.connect(user1).approve(await tixnToken.getAddress(), stakeAmount)
      await tixnToken.connect(user1).stake(stakeAmount)
    })

    it("Should accumulate rewards over time", async () => {
      // Fast forward 30 days
      await time.increase(30 * 24 * 60 * 60)

      const rewards = await tixnToken.calculateRewards(user1.address)
      expect(rewards).to.be.gt(0)
    })

    it("Should allow unstaking with rewards", async () => {
      await time.increase(30 * 24 * 60 * 60)

      const unstakeAmount = ethers.parseEther("100")
      const balanceBefore = await tixnToken.balanceOf(user1.address)

      await expect(tixnToken.connect(user1).unstake(unstakeAmount)).to.emit(tixnToken, "TokensUnstaked")

      const balanceAfter = await tixnToken.balanceOf(user1.address)
      expect(balanceAfter).to.be.gt(balanceBefore + unstakeAmount)
    })

    it("Should reject unstaking more than staked", async () => {
      const excessAmount = ethers.parseEther("1000")
      await expect(tixnToken.connect(user1).unstake(excessAmount)).to.be.revertedWith("Insufficient staked amount")
    })

    it("Should allow claiming rewards without unstaking", async () => {
      await time.increase(30 * 24 * 60 * 60)

      const balanceBefore = await tixnToken.balanceOf(user1.address)
      await tixnToken.connect(user1).claimRewards()
      const balanceAfter = await tixnToken.balanceOf(user1.address)

      expect(balanceAfter).to.be.gt(balanceBefore)

      // Stake should remain
      const userInfo = await tixnToken.getUserInfo(user1.address)
      expect(userInfo[0]).to.equal(ethers.parseEther("500"))
    })
  })

  describe("Referral System", () => {
    it("Should register referral successfully", async () => {
      await expect(tixnToken.connect(user1).registerReferral(referrer.address)).to.emit(tixnToken, "ReferralRegistered")

      const userInfo = await tixnToken.getUserInfo(user1.address)
      expect(userInfo[5]).to.equal(referrer.address) // referrer field
    })

    it("Should reject self-referral", async () => {
      await expect(tixnToken.connect(user1).registerReferral(user1.address)).to.be.revertedWith("Cannot refer yourself")
    })

    it("Should reject changing referrer", async () => {
      await tixnToken.connect(user1).registerReferral(referrer.address)

      await expect(tixnToken.connect(user1).registerReferral(user2.address)).to.be.revertedWith("Referrer already set")
    })

    it("Should reward referrer on ticket purchase", async () => {
      await tixnToken.connect(user1).registerReferral(referrer.address)

      // Simulate ticket purchase rewards
      const purchaseAmount = ethers.parseEther("1")
      await tixnToken.rewardPurchase(user1.address, purchaseAmount)

      const referrerInfo = await tixnToken.getUserInfo(referrer.address)
      expect(referrerInfo[6]).to.be.gt(0) // referralRewards
    })
  })

  describe("Tier Benefits", () => {
    it("Should provide correct discount for Bronze tier", async () => {
      await tixnToken.connect(user1).approve(await tixnToken.getAddress(), ethers.parseEther("100"))
      await tixnToken.connect(user1).stake(ethers.parseEther("100"))

      const discount = await tixnToken.getUserDiscount(user1.address)
      expect(discount).to.equal(5) // 5% for Bronze
    })

    it("Should provide correct discount for Silver tier", async () => {
      await tixnToken.connect(user1).approve(await tixnToken.getAddress(), ethers.parseEther("500"))
      await tixnToken.connect(user1).stake(ethers.parseEther("500"))

      const discount = await tixnToken.getUserDiscount(user1.address)
      expect(discount).to.equal(10) // 10% for Silver
    })

    it("Should provide correct discount for Gold tier", async () => {
      await tixnToken.connect(user1).approve(await tixnToken.getAddress(), ethers.parseEther("1000"))
      await tixnToken.connect(user1).stake(ethers.parseEther("1000"))

      const discount = await tixnToken.getUserDiscount(user1.address)
      expect(discount).to.equal(15) // 15% for Gold
    })

    it("Should provide no discount for no stake", async () => {
      const discount = await tixnToken.getUserDiscount(user2.address)
      expect(discount).to.equal(0)
    })
  })

  describe("Lifetime Spending Rewards", () => {
    it("Should track lifetime spending", async () => {
      const spendAmount = ethers.parseEther("5")
      await tixnToken.recordSpending(user1.address, spendAmount)

      const lifetimeSpent = await tixnToken.getLifetimeSpent(user1.address)
      expect(lifetimeSpent).to.equal(spendAmount)
    })

    it("Should award bonus tokens for milestones", async () => {
      // Spend 10 ETH to hit milestone
      const spendAmount = ethers.parseEther("10")
      const balanceBefore = await tixnToken.balanceOf(user1.address)

      await tixnToken.recordSpending(user1.address, spendAmount)

      const balanceAfter = await tixnToken.balanceOf(user1.address)
      expect(balanceAfter).to.be.gt(balanceBefore)
    })
  })
})
