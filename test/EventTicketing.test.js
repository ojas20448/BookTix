const { expect } = require("chai")
const { ethers } = require("hardhat")
const { time } = require("@nomicfoundation/hardhat-network-helpers")

describe("EventTicketing System", () => {
  let ticketNFT
  let marketplace
  let owner
  let organizer
  let buyer1
  let buyer2
  let platformWallet

  const EVENT_NAME = "Web3 Conference 2024"
  const EVENT_VENUE = "Blockchain Arena"
  const BASE_PRICE = ethers.parseEther("0.1")
  const MAX_SUPPLY = 100
  const IPFS_HASH = "QmTest123456789"

  beforeEach(async () => {
    ;[owner, organizer, buyer1, buyer2, platformWallet] = await ethers.getSigners()

    // Deploy EventTicketNFT
    const EventTicketNFT = await ethers.getContractFactory("EventTicketNFT")
    ticketNFT = await EventTicketNFT.deploy()
    await ticketNFT.waitForDeployment()

    // Deploy Marketplace
    const TicketMarketplace = await ethers.getContractFactory("TicketMarketplace")
    marketplace = await TicketMarketplace.deploy(await ticketNFT.getAddress(), platformWallet.address)
    await marketplace.waitForDeployment()
  })

  describe("Event Creation", () => {
    it("Should create an event successfully", async () => {
      const futureDate = (await time.latest()) + 86400 * 30 // 30 days from now

      await expect(
        ticketNFT
          .connect(organizer)
          .createEvent(EVENT_NAME, futureDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH),
      ).to.emit(ticketNFT, "EventCreated")

      const event = await ticketNFT.events(0)
      expect(event.name).to.equal(EVENT_NAME)
      expect(event.organizer).to.equal(organizer.address)
      expect(event.maxSupply).to.equal(MAX_SUPPLY)
    })

    it("Should reject event with past date", async () => {
      const pastDate = (await time.latest()) - 86400

      await expect(
        ticketNFT.connect(organizer).createEvent(EVENT_NAME, pastDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH),
      ).to.be.revertedWith("Event date must be in future")
    })
  })

  describe("Ticket Purchase", () => {
    let eventId
    let eventDate

    beforeEach(async () => {
      eventDate = (await time.latest()) + 86400 * 30
      const tx = await ticketNFT
        .connect(organizer)
        .createEvent(EVENT_NAME, eventDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH)
      const receipt = await tx.wait()
      eventId = 0
    })

    it("Should buy ticket with correct payment", async () => {
      const price = await ticketNFT.calculateTicketPrice(eventId, 1)

      await expect(ticketNFT.connect(buyer1).buyTickets(eventId, 1, { value: price })).to.emit(
        ticketNFT,
        "TicketMinted",
      )

      expect(await ticketNFT.ownerOf(0)).to.equal(buyer1.address)
    })

    it("Should apply early bird discount", async () => {
      const singlePrice = await ticketNFT.calculateTicketPrice(eventId, 1)

      // Early bird price should be less than base price
      expect(singlePrice).to.be.lt(BASE_PRICE)
    })

    it("Should apply group discount for 5+ tickets", async () => {
      const singlePrice = await ticketNFT.calculateTicketPrice(eventId, 1)
      const groupPrice = await ticketNFT.calculateTicketPrice(eventId, 5)

      // Group price per ticket should be less than 5 * single price
      expect(groupPrice).to.be.lt(singlePrice * 5n)
    })

    it("Should award loyalty points", async () => {
      const price = await ticketNFT.calculateTicketPrice(eventId, 1)
      await ticketNFT.connect(buyer1).buyTickets(eventId, 1, { value: price })

      const points = await ticketNFT.loyaltyPoints(buyer1.address)
      expect(points).to.be.gt(0)
    })

    it("Should reject purchase with insufficient payment", async () => {
      const price = await ticketNFT.calculateTicketPrice(eventId, 1)
      const insufficientAmount = price - ethers.parseEther("0.01")

      await expect(ticketNFT.connect(buyer1).buyTickets(eventId, 1, { value: insufficientAmount })).to.be.revertedWith(
        "Insufficient payment",
      )
    })
  })

  describe("Transfer Restrictions", () => {
    let eventId
    let tokenId
    let eventDate

    beforeEach(async () => {
      eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent(EVENT_NAME, eventDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH)
      eventId = 0

      const price = await ticketNFT.calculateTicketPrice(eventId, 1)
      await ticketNFT.connect(buyer1).buyTickets(eventId, 1, { value: price })
      tokenId = 0
    })

    it("Should block transfer during soul-bound period", async () => {
      await expect(ticketNFT.connect(buyer1).transferFrom(buyer1.address, buyer2.address, tokenId)).to.be.revertedWith(
        "Ticket not transferable yet",
      )
    })

    it("Should allow transfer 7 days before event", async () => {
      // Fast forward to 6 days before event
      await time.increaseTo(eventDate - 86400 * 6)

      // Now transfer should work
      await expect(ticketNFT.connect(buyer1).transferFrom(buyer1.address, buyer2.address, tokenId)).to.not.be.reverted

      expect(await ticketNFT.ownerOf(tokenId)).to.equal(buyer2.address)
    })
  })

  describe("Marketplace Resale", () => {
    let eventId
    let tokenId
    let eventDate
    let originalPrice

    beforeEach(async () => {
      eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent(EVENT_NAME, eventDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH)
      eventId = 0

      originalPrice = await ticketNFT.calculateTicketPrice(eventId, 1)
      await ticketNFT.connect(buyer1).buyTickets(eventId, 1, { value: originalPrice })
      tokenId = 0

      // Fast forward to when transfers are allowed
      await time.increaseTo(eventDate - 86400 * 6)

      // Approve marketplace
      await ticketNFT.connect(buyer1).approve(await marketplace.getAddress(), tokenId)
    })

    it("Should list ticket at valid price", async () => {
      const resalePrice = (originalPrice * 105n) / 100n // 105% of original

      await expect(marketplace.connect(buyer1).listTicket(tokenId, resalePrice)).to.emit(marketplace, "TicketListed")

      const listing = await marketplace.getListing(tokenId)
      expect(listing.price).to.equal(resalePrice)
      expect(listing.isActive).to.be.true
    })

    it("Should reject listing above 110% of original price", async () => {
      const excessivePrice = (originalPrice * 115n) / 100n // 115% of original

      await expect(marketplace.connect(buyer1).listTicket(tokenId, excessivePrice)).to.be.revertedWith(
        "Price exceeds maximum resale price",
      )
    })

    it("Should complete resale with correct fee distribution", async () => {
      const resalePrice = (originalPrice * 105n) / 100n
      await marketplace.connect(buyer1).listTicket(tokenId, resalePrice)

      const platformBalanceBefore = await ethers.provider.getBalance(platformWallet.address)
      const organizerBalanceBefore = await ethers.provider.getBalance(organizer.address)
      const sellerBalanceBefore = await ethers.provider.getBalance(buyer1.address)

      await marketplace.connect(buyer2).buyTicket(tokenId, { value: resalePrice })

      // Verify ownership transfer
      expect(await ticketNFT.ownerOf(tokenId)).to.equal(buyer2.address)

      // Verify fees were distributed
      const platformBalanceAfter = await ethers.provider.getBalance(platformWallet.address)
      const organizerBalanceAfter = await ethers.provider.getBalance(organizer.address)

      expect(platformBalanceAfter).to.be.gt(platformBalanceBefore)
      expect(organizerBalanceAfter).to.be.gt(organizerBalanceBefore)
    })

    it("Should allow seller to delist ticket", async () => {
      const resalePrice = (originalPrice * 105n) / 100n
      await marketplace.connect(buyer1).listTicket(tokenId, resalePrice)

      await expect(marketplace.connect(buyer1).delistTicket(tokenId)).to.emit(marketplace, "TicketDelisted")

      const listing = await marketplace.getListing(tokenId)
      expect(listing.isActive).to.be.false
    })
  })

  describe("Ticket Verification", () => {
    let eventId
    let tokenId
    let eventDate

    beforeEach(async () => {
      eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent(EVENT_NAME, eventDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH)
      eventId = 0

      const price = await ticketNFT.calculateTicketPrice(eventId, 1)
      await ticketNFT.connect(buyer1).buyTickets(eventId, 1, { value: price })
      tokenId = 0
    })

    it("Should generate verification hash", async () => {
      const hash = await ticketNFT.getVerificationHash(tokenId)
      expect(hash).to.not.equal(ethers.ZeroHash)
    })

    it("Should mark ticket as used by organizer", async () => {
      // Fast forward to event time
      await time.increaseTo(eventDate - 3600)

      await expect(ticketNFT.connect(organizer).useTicket(tokenId)).to.emit(ticketNFT, "TicketUsed")

      const ticket = await ticketNFT.tickets(tokenId)
      expect(ticket.isUsed).to.be.true
    })

    it("Should reject marking as used by non-organizer", async () => {
      await time.increaseTo(eventDate - 3600)

      await expect(ticketNFT.connect(buyer1).useTicket(tokenId)).to.be.revertedWith("Only organizer can mark as used")
    })
  })

  describe("Refund Mechanism", () => {
    let eventId
    let tokenId
    let eventDate
    let ticketPrice

    beforeEach(async () => {
      eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent(EVENT_NAME, eventDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH)
      eventId = 0

      ticketPrice = await ticketNFT.calculateTicketPrice(eventId, 1)
      await ticketNFT.connect(buyer1).buyTickets(eventId, 1, { value: ticketPrice })
      tokenId = 0
    })

    it("Should allow full refund for cancelled event", async () => {
      await ticketNFT.connect(organizer).cancelEvent(eventId)

      const balanceBefore = await ethers.provider.getBalance(buyer1.address)
      const tx = await ticketNFT.connect(buyer1).requestRefund(tokenId)
      const receipt = await tx.wait()
      const gasUsed = receipt.gasUsed * receipt.gasPrice
      const balanceAfter = await ethers.provider.getBalance(buyer1.address)

      // Should receive full refund minus gas
      expect(balanceAfter + gasUsed).to.be.closeTo(balanceBefore + ticketPrice, ethers.parseEther("0.001"))
    })

    it("Should apply 10% penalty for refund within 48 hours", async () => {
      // Fast forward to 47 hours before event
      await time.increaseTo(eventDate - 47 * 3600)

      const balanceBefore = await ethers.provider.getBalance(buyer1.address)
      const tx = await ticketNFT.connect(buyer1).requestRefund(tokenId)
      const receipt = await tx.wait()
      const gasUsed = receipt.gasUsed * receipt.gasPrice
      const balanceAfter = await ethers.provider.getBalance(buyer1.address)

      const expectedRefund = (ticketPrice * 90n) / 100n // 90% refund
      expect(balanceAfter + gasUsed).to.be.closeTo(balanceBefore + expectedRefund, ethers.parseEther("0.001"))
    })
  })

  describe("Event Management", () => {
    let eventId
    let eventDate

    beforeEach(async () => {
      eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent(EVENT_NAME, eventDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH)
      eventId = 0
    })

    it("Should allow organizer to pause ticket sales", async () => {
      await expect(ticketNFT.connect(organizer).toggleEventPause(eventId)).to.emit(ticketNFT, "EventPaused")

      const event = await ticketNFT.events(eventId)
      expect(event.isPaused).to.be.true
    })

    it("Should block purchases when paused", async () => {
      await ticketNFT.connect(organizer).toggleEventPause(eventId)

      const price = await ticketNFT.calculateTicketPrice(eventId, 1)
      await expect(ticketNFT.connect(buyer1).buyTickets(eventId, 1, { value: price })).to.be.revertedWith(
        "Ticket sales paused",
      )
    })

    it("Should reject pause by non-organizer", async () => {
      await expect(ticketNFT.connect(buyer1).toggleEventPause(eventId)).to.be.revertedWith("Only organizer can pause")
    })
  })
})
