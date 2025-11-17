const { expect } = require("chai")
const { ethers } = require("hardhat")
const { time } = require("@nomicfoundation/hardhat-network-helpers")

describe("ProofOfAttendance (POAP) System", () => {
  let ticketNFT
  let poap
  let owner
  let organizer
  let attendee1
  let attendee2

  const EVENT_NAME = "Web3 Conference 2024"
  const EVENT_VENUE = "Blockchain Arena"
  const BASE_PRICE = ethers.parseEther("0.1")
  const MAX_SUPPLY = 100
  const IPFS_HASH = "QmTest123456789"

  beforeEach(async () => {
    ;[owner, organizer, attendee1, attendee2] = await ethers.getSigners()

    // Deploy EventTicketNFT
    const EventTicketNFT = await ethers.getContractFactory("EventTicketNFT")
    ticketNFT = await EventTicketNFT.deploy()
    await ticketNFT.waitForDeployment()

    // Deploy ProofOfAttendance
    const ProofOfAttendance = await ethers.getContractFactory("ProofOfAttendance")
    poap = await ProofOfAttendance.deploy(await ticketNFT.getAddress())
    await poap.waitForDeployment()
  })

  describe("POAP Claiming", () => {
    let eventId
    let eventDate
    let tokenId

    beforeEach(async () => {
      eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent(EVENT_NAME, eventDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH)
      eventId = 0

      // Buy ticket
      const price = await ticketNFT.calculateTicketPrice(eventId, 1)
      await ticketNFT.connect(attendee1).buyTickets(eventId, 1, { value: price })
      tokenId = 0

      // Fast forward to after event
      await time.increaseTo(eventDate + 3600)

      // Mark ticket as used
      await ticketNFT.connect(organizer).useTicket(tokenId)
    })

    it("Should allow claiming POAP after attending event", async () => {
      await expect(poap.connect(attendee1).claimPOAP(eventId, tokenId))
        .to.emit(poap, "POAPMinted")
        .withArgs(0, eventId, attendee1.address)

      expect(await poap.ownerOf(0)).to.equal(attendee1.address)
    })

    it("Should reject claim if ticket not used", async () => {
      // Buy another ticket
      const price = await ticketNFT.calculateTicketPrice(eventId, 1)
      await ticketNFT.connect(attendee2).buyTickets(eventId, 1, { value: price })
      const newTokenId = 1

      await expect(poap.connect(attendee2).claimPOAP(eventId, newTokenId)).to.be.revertedWith(
        "Ticket not used - must attend event",
      )
    })

    it("Should reject claim if not ticket owner", async () => {
      await expect(poap.connect(attendee2).claimPOAP(eventId, tokenId)).to.be.revertedWith("Not ticket owner")
    })

    it("Should prevent double claiming", async () => {
      await poap.connect(attendee1).claimPOAP(eventId, tokenId)

      await expect(poap.connect(attendee1).claimPOAP(eventId, tokenId)).to.be.revertedWith("POAP already claimed")
    })

    it("Should track user POAP count correctly", async () => {
      await poap.connect(attendee1).claimPOAP(eventId, tokenId)

      const count = await poap.getUserPOAPCount(attendee1.address)
      expect(count).to.equal(1)
    })
  })

  describe("POAP Discount System", () => {
    it("Should provide 5% discount for 5-9 POAPs", async () => {
      // Mock 5 POAPs
      const discount = await poap.calculateDiscount(5)
      expect(discount).to.equal(5)
    })

    it("Should provide 10% discount for 10-19 POAPs", async () => {
      const discount = await poap.calculateDiscount(15)
      expect(discount).to.equal(10)
    })

    it("Should provide 15% discount for 20+ POAPs", async () => {
      const discount = await poap.calculateDiscount(25)
      expect(discount).to.equal(15)
    })

    it("Should cap discount at 15%", async () => {
      const discount = await poap.calculateDiscount(100)
      expect(discount).to.equal(15)
    })
  })

  describe("Memory Attachment", () => {
    let poapId

    beforeEach(async () => {
      const eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent(EVENT_NAME, eventDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH)

      const price = await ticketNFT.calculateTicketPrice(0, 1)
      await ticketNFT.connect(attendee1).buyTickets(0, 1, { value: price })

      await time.increaseTo(eventDate + 3600)
      await ticketNFT.connect(organizer).useTicket(0)
      await poap.connect(attendee1).claimPOAP(0, 0)
      poapId = 0
    })

    it("Should allow attaching memories to owned POAP", async () => {
      const memoriesHash = "QmMemories123456789"

      await expect(poap.connect(attendee1).attachMemories(poapId, memoriesHash))
        .to.emit(poap, "MemoriesAttached")
        .withArgs(poapId, memoriesHash)

      const poapData = await poap.poaps(poapId)
      expect(poapData.memoriesHash).to.equal(memoriesHash)
    })

    it("Should reject attaching memories to non-owned POAP", async () => {
      const memoriesHash = "QmMemories123456789"

      await expect(poap.connect(attendee2).attachMemories(poapId, memoriesHash)).to.be.revertedWith("Not POAP owner")
    })

    it("Should allow updating memories", async () => {
      await poap.connect(attendee1).attachMemories(poapId, "QmMemories1")
      await poap.connect(attendee1).attachMemories(poapId, "QmMemories2")

      const poapData = await poap.poaps(poapId)
      expect(poapData.memoriesHash).to.equal("QmMemories2")
    })
  })

  describe("Event Design Customization", () => {
    let eventId

    beforeEach(async () => {
      const eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent(EVENT_NAME, eventDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH)
      eventId = 0
    })

    it("Should allow organizer to set custom POAP design", async () => {
      const designHash = "QmCustomDesign123"

      await expect(poap.connect(organizer).setEventDesign(eventId, designHash))
        .to.emit(poap, "EventDesignSet")
        .withArgs(eventId, designHash)

      const design = await poap.eventDesigns(eventId)
      expect(design).to.equal(designHash)
    })

    it("Should reject design setting by non-organizer", async () => {
      const designHash = "QmCustomDesign123"

      await expect(poap.connect(attendee1).setEventDesign(eventId, designHash)).to.be.revertedWith(
        "Only event organizer",
      )
    })
  })

  describe("Soul-Bound Token", () => {
    let poapId

    beforeEach(async () => {
      const eventDate = (await time.latest()) + 86400 * 30
      await ticketNFT
        .connect(organizer)
        .createEvent(EVENT_NAME, eventDate, EVENT_VENUE, BASE_PRICE, MAX_SUPPLY, IPFS_HASH)

      const price = await ticketNFT.calculateTicketPrice(0, 1)
      await ticketNFT.connect(attendee1).buyTickets(0, 1, { value: price })

      await time.increaseTo(eventDate + 3600)
      await ticketNFT.connect(organizer).useTicket(0)
      await poap.connect(attendee1).claimPOAP(0, 0)
      poapId = 0
    })

    it("Should prevent POAP transfer (soul-bound)", async () => {
      await expect(poap.connect(attendee1).transferFrom(attendee1.address, attendee2.address, poapId)).to.be.reverted
    })

    it("Should prevent POAP approval", async () => {
      await expect(poap.connect(attendee1).approve(attendee2.address, poapId)).to.be.reverted
    })
  })
})
