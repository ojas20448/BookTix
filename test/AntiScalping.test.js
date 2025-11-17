const { expect } = require("chai")
const { ethers } = require("hardhat")
const { time } = require("@nomicfoundation/hardhat-network-helpers")

describe("AntiScalping System", () => {
  let ticketNFT
  let antiScalping
  let owner
  let organizer
  let buyer1
  let buyer2
  let bot

  beforeEach(async () => {
    ;[owner, organizer, buyer1, buyer2, bot] = await ethers.getSigners()

    const EventTicketNFT = await ethers.getContractFactory("EventTicketNFT")
    ticketNFT = await EventTicketNFT.deploy()
    await ticketNFT.waitForDeployment()

    const AntiScalping = await ethers.getContractFactory("AntiScalping")
    antiScalping = await AntiScalping.deploy(await ticketNFT.getAddress())
    await antiScalping.waitForDeployment()
  })

  describe("User Verification", () => {
    it("Should verify user successfully", async () => {
      const identityHash = ethers.keccak256(ethers.toUtf8Bytes("user1-kyc-data"))

      await expect(antiScalping.connect(owner).verifyUser(buyer1.address, identityHash))
        .to.emit(antiScalping, "UserVerified")
        .withArgs(buyer1.address, await time.latest())

      const verification = await antiScalping.getUserVerification(buyer1.address)
      expect(verification[0]).to.be.true // isVerified
      expect(verification[2]).to.equal(75) // Initial trust score
    })

    it("Should only allow owner to verify users", async () => {
      const identityHash = ethers.keccak256(ethers.toUtf8Bytes("user1-kyc-data"))

      await expect(antiScalping.connect(buyer1).verifyUser(buyer2.address, identityHash)).to.be.reverted
    })
  })

  describe("Purchase Behavior Tracking", () => {
    let eventId

    beforeEach(async () => {
      const eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent("Test Event", eventDate, "Test Venue", ethers.parseEther("0.1"), 100, "QmTest")
      eventId = 0
    })

    it("Should record normal purchase behavior", async () => {
      await antiScalping.recordPurchase(buyer1.address, eventId)

      const behavior = await antiScalping.getUserBehavior(buyer1.address)
      expect(behavior[0]).to.equal(1) // totalPurchases
      expect(behavior[3]).to.be.false // not flagged
    })

    it("Should flag rapid successive purchases", async () => {
      // Simulate 5 quick purchases
      for (let i = 0; i < 5; i++) {
        await antiScalping.recordPurchase(bot.address, eventId)
        await time.increase(600) // 10 minutes between purchases
      }

      const behavior = await antiScalping.getUserBehavior(bot.address)
      expect(behavior[2]).to.be.gte(5) // quickPurchaseCount
      expect(behavior[3]).to.be.true // flagged
    })

    it("Should reset quick purchase counter after threshold", async () => {
      await antiScalping.recordPurchase(buyer1.address, eventId)

      // Wait more than 1 hour
      await time.increase(3700)

      await antiScalping.recordPurchase(buyer1.address, eventId)

      const behavior = await antiScalping.getUserBehavior(buyer1.address)
      expect(behavior[2]).to.equal(0) // quickPurchaseCount reset
    })

    it("Should track resale behavior", async () => {
      await antiScalping.recordPurchase(buyer1.address, eventId)
      await antiScalping.recordPurchase(buyer1.address, eventId)

      // Record resales
      await antiScalping.recordResale(buyer1.address)
      await antiScalping.recordResale(buyer1.address)

      const behavior = await antiScalping.getUserBehavior(buyer1.address)
      expect(behavior[1]).to.equal(2) // resoldCount
    })

    it("Should flag high resale rate", async () => {
      // Buy 3 tickets
      await antiScalping.recordPurchase(bot.address, eventId)
      await antiScalping.recordPurchase(bot.address, eventId)
      await antiScalping.recordPurchase(bot.address, eventId)

      // Resell 2 (more than 50%)
      await antiScalping.recordResale(bot.address)
      await antiScalping.recordResale(bot.address)

      const behavior = await antiScalping.getUserBehavior(bot.address)
      expect(behavior[3]).to.be.true // flagged for high resale rate
    })
  })

  describe("Event Restrictions", () => {
    let eventId

    beforeEach(async () => {
      const eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent("Test Event", eventDate, "Test Venue", ethers.parseEther("0.1"), 100, "QmTest")
      eventId = 0
    })

    it("Should set event restrictions", async () => {
      await expect(
        antiScalping.setEventRestrictions(
          eventId,
          true, // requiresVerification
          5, // maxTicketsPerUser
          3600, // purchaseCooldown (1 hour)
          false, // geofenceEnabled
          ethers.ZeroHash,
        ),
      ).to.emit(antiScalping, "EventRestrictionsUpdated")

      const restrictions = await antiScalping.eventRestrictions(eventId)
      expect(restrictions.requiresVerification).to.be.true
      expect(restrictions.maxTicketsPerUser).to.equal(5)
    })

    it("Should block unverified users from restricted events", async () => {
      await antiScalping.setEventRestrictions(eventId, true, 0, 0, false, ethers.ZeroHash)

      const [canPurchase, reason] = await antiScalping.canPurchase(buyer1.address, eventId)
      expect(canPurchase).to.be.false
      expect(reason).to.equal("Identity verification required")
    })

    it("Should allow verified users to purchase", async () => {
      const identityHash = ethers.keccak256(ethers.toUtf8Bytes("buyer1-kyc"))
      await antiScalping.verifyUser(buyer1.address, identityHash)

      await antiScalping.setEventRestrictions(eventId, true, 0, 0, false, ethers.ZeroHash)

      const [canPurchase] = await antiScalping.canPurchase(buyer1.address, eventId)
      expect(canPurchase).to.be.true
    })

    it("Should enforce max tickets per user", async () => {
      await antiScalping.setEventRestrictions(eventId, false, 2, 0, false, ethers.ZeroHash)

      // Record 2 purchases
      await antiScalping.recordPurchase(buyer1.address, eventId)
      await antiScalping.recordPurchase(buyer1.address, eventId)

      const [canPurchase, reason] = await antiScalping.canPurchase(buyer1.address, eventId)
      expect(canPurchase).to.be.false
      expect(reason).to.equal("Maximum tickets per user reached")
    })

    it("Should enforce purchase cooldown", async () => {
      await antiScalping.setEventRestrictions(eventId, false, 0, 3600, false, ethers.ZeroHash)

      await antiScalping.recordPurchase(buyer1.address, eventId)

      const [canPurchase, reason] = await antiScalping.canPurchase(buyer1.address, eventId)
      expect(canPurchase).to.be.false
      expect(reason).to.equal("Purchase cooldown active")
    })

    it("Should allow purchase after cooldown expires", async () => {
      await antiScalping.setEventRestrictions(eventId, false, 0, 3600, false, ethers.ZeroHash)

      await antiScalping.recordPurchase(buyer1.address, eventId)
      await time.increase(3601)

      const [canPurchase] = await antiScalping.canPurchase(buyer1.address, eventId)
      expect(canPurchase).to.be.true
    })
  })

  describe("Whitelist and Blacklist", () => {
    let eventId

    beforeEach(async () => {
      const eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent("Test Event", eventDate, "Test Venue", ethers.parseEther("0.1"), 100, "QmTest")
      eventId = 0
    })

    it("Should add user to whitelist", async () => {
      await expect(antiScalping.addToWhitelist(buyer1.address)).to.emit(antiScalping, "UserWhitelisted")

      expect(await antiScalping.whitelist(buyer1.address)).to.be.true
    })

    it("Should bypass all restrictions for whitelisted users", async () => {
      await antiScalping.setEventRestrictions(eventId, true, 1, 3600, false, ethers.ZeroHash)
      await antiScalping.addToWhitelist(buyer1.address)

      const [canPurchase] = await antiScalping.canPurchase(buyer1.address, eventId)
      expect(canPurchase).to.be.true
    })

    it("Should add user to blacklist", async () => {
      const reason = "Detected bot behavior"
      await expect(antiScalping.addToBlacklist(bot.address, reason))
        .to.emit(antiScalping, "UserBlacklisted")
        .withArgs(bot.address, reason)

      expect(await antiScalping.blacklist(bot.address)).to.be.true
    })

    it("Should block blacklisted users from purchasing", async () => {
      await antiScalping.addToBlacklist(bot.address, "Bot detected")

      const [canPurchase, reason] = await antiScalping.canPurchase(bot.address, eventId)
      expect(canPurchase).to.be.false
      expect(reason).to.equal("Bot detected")
    })

    it("Should allow removing from blacklist", async () => {
      await antiScalping.addToBlacklist(buyer1.address, "Mistake")
      await antiScalping.removeFromBlacklist(buyer1.address)

      expect(await antiScalping.blacklist(buyer1.address)).to.be.false
    })
  })

  describe("Trust Score System", () => {
    it("Should decrease trust score for flagged behavior", async () => {
      const identityHash = ethers.keccak256(ethers.toUtf8Bytes("buyer-kyc"))
      await antiScalping.verifyUser(buyer1.address, identityHash)

      const initialVerification = await antiScalping.getUserVerification(buyer1.address)
      const initialScore = initialVerification[2]

      // Trigger flagging with rapid purchases
      for (let i = 0; i < 6; i++) {
        await antiScalping.recordPurchase(buyer1.address, 0)
        await time.increase(600)
      }

      const finalVerification = await antiScalping.getUserVerification(buyer1.address)
      expect(finalVerification[2]).to.be.lt(initialScore)
    })

    it("Should increase trust score for good behavior", async () => {
      const identityHash = ethers.keccak256(ethers.toUtf8Bytes("buyer-kyc"))
      await antiScalping.verifyUser(buyer1.address, identityHash)

      // Make normal purchases with delays
      await antiScalping.recordPurchase(buyer1.address, 0)
      await time.increase(86400) // 1 day
      await antiScalping.recordPurchase(buyer1.address, 0)

      const verification = await antiScalping.getUserVerification(buyer1.address)
      expect(verification[2]).to.be.gte(75)
    })

    it("Should block low trust score users from restricted events", async () => {
      const identityHash = ethers.keccak256(ethers.toUtf8Bytes("buyer-kyc"))
      await antiScalping.verifyUser(buyer1.address, identityHash)

      // Flag user to lower trust score
      for (let i = 0; i < 6; i++) {
        await antiScalping.recordPurchase(buyer1.address, 0)
        await time.increase(600)
      }

      const eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent("High Security Event", eventDate, "Venue", ethers.parseEther("0.1"), 100, "QmTest")
      await antiScalping.setEventRestrictions(1, true, 0, 0, false, ethers.ZeroHash)

      const [canPurchase, reason] = await antiScalping.canPurchase(buyer1.address, 1)
      expect(canPurchase).to.be.false
      expect(reason).to.equal("Trust score too low")
    })
  })

  describe("Admin Functions", () => {
    it("Should allow clearing flags", async () => {
      // Flag user
      for (let i = 0; i < 6; i++) {
        await antiScalping.recordPurchase(buyer1.address, 0)
        await time.increase(600)
      }

      let behavior = await antiScalping.getUserBehavior(buyer1.address)
      expect(behavior[3]).to.be.true

      // Clear flag
      await antiScalping.clearFlag(buyer1.address)

      behavior = await antiScalping.getUserBehavior(buyer1.address)
      expect(behavior[3]).to.be.false
    })

    it("Should restrict admin functions to owner", async () => {
      await expect(antiScalping.connect(buyer1).clearFlag(buyer2.address)).to.be.reverted
      await expect(antiScalping.connect(buyer1).addToWhitelist(buyer2.address)).to.be.reverted
      await expect(antiScalping.connect(buyer1).addToBlacklist(buyer2.address, "test")).to.be.reverted
    })
  })
})
