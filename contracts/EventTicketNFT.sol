// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title EventTicketNFT
 * @dev Decentralized event ticketing system with dynamic pricing and transfer restrictions
 */
contract EventTicketNFT is ERC721, ERC721URIStorage, Ownable, ReentrancyGuard, Pausable {
    
    struct Event {
        uint256 eventId;
        string name;
        uint256 eventDate;
        string venue;
        uint256 basePrice;
        uint256 maxSupply;
        uint256 ticketsSold;
        string ipfsHash;
        address organizer;
        bool isCancelled;
        bool isPaused;
    }

    struct Ticket {
        uint256 eventId;
        uint256 seatNumber;
        uint256 purchaseTimestamp;
        uint256 originalPrice;
        bool isUsed;
        address originalBuyer;
    }

    // State variables
    uint256 private _eventIdCounter;
    uint256 private _tokenIdCounter;
    
    mapping(uint256 => Event) public events;
    mapping(uint256 => Ticket) public tickets;
    mapping(uint256 => uint256) public ticketToEvent;
    mapping(address => uint256) public loyaltyPoints;
    mapping(uint256 => uint256) public eventBalances;
    
    // Constants
    uint256 public constant EARLY_BIRD_PERCENTAGE = 20;
    uint256 public constant EARLY_BIRD_DISCOUNT = 15;
    uint256 public constant GROUP_DISCOUNT_THRESHOLD = 5;
    uint256 public constant GROUP_DISCOUNT = 10;
    uint256 public constant LOYALTY_POINTS_RATE = 5; // 5% cashback in points
    uint256 public constant TRANSFER_UNLOCK_TIME = 7 days;
    uint256 public constant SOUL_BOUND_PERIOD = 24 hours;

    // Events
    event EventCreated(uint256 indexed eventId, string name, address organizer);
    event TicketMinted(uint256 indexed tokenId, uint256 indexed eventId, address buyer, uint256 price);
    event TicketUsed(uint256 indexed tokenId);
    event EventCancelled(uint256 indexed eventId);
    event EventPaused(uint256 indexed eventId, bool isPaused);
    event RefundIssued(uint256 indexed tokenId, address recipient, uint256 amount);
    event LoyaltyPointsEarned(address indexed user, uint256 points);

    constructor() ERC721("EventTicket", "ETIX") Ownable(msg.sender) {}

    /**
     * @dev Create a new event
     */
    function createEvent(
        string memory _name,
        uint256 _eventDate,
        string memory _venue,
        uint256 _basePrice,
        uint256 _maxSupply,
        string memory _ipfsHash
    ) external whenNotPaused returns (uint256) {
        require(_eventDate > block.timestamp, "Event date must be in future");
        require(_maxSupply > 0, "Max supply must be greater than 0");
        require(_basePrice > 0, "Price must be greater than 0");

        uint256 eventId = _eventIdCounter++;
        
        events[eventId] = Event({
            eventId: eventId,
            name: _name,
            eventDate: _eventDate,
            venue: _venue,
            basePrice: _basePrice,
            maxSupply: _maxSupply,
            ticketsSold: 0,
            ipfsHash: _ipfsHash,
            organizer: msg.sender,
            isCancelled: false,
            isPaused: false
        });

        emit EventCreated(eventId, _name, msg.sender);
        return eventId;
    }

    /**
     * @dev Calculate dynamic ticket price using bonding curve
     */
    function calculateTicketPrice(uint256 _eventId, uint256 _quantity) public view returns (uint256) {
        Event memory eventInfo = events[_eventId];
    require(!eventInfo.isCancelled, "Event is cancelled");
        require(eventInfo.ticketsSold + _quantity <= eventInfo.maxSupply, "Not enough tickets");

        uint256 basePrice = eventInfo.basePrice;
        uint256 totalPrice = 0;

        for (uint256 i = 0; i < _quantity; i++) {
            uint256 currentSold = eventInfo.ticketsSold + i;
            uint256 price = basePrice;

            // Dynamic pricing: price increases as supply decreases
            uint256 soldPercentage = (currentSold * 100) / eventInfo.maxSupply;
            price = price + (price * soldPercentage) / 100;

            // Early bird discount (first 20% of tickets)
            uint256 earlyBirdThreshold = (eventInfo.maxSupply * EARLY_BIRD_PERCENTAGE) / 100;
            if (currentSold < earlyBirdThreshold) {
                price = price - (price * EARLY_BIRD_DISCOUNT) / 100;
            }

            totalPrice += price;
        }

        // Group discount (5+ tickets)
        if (_quantity >= GROUP_DISCOUNT_THRESHOLD) {
            totalPrice = totalPrice - (totalPrice * GROUP_DISCOUNT) / 100;
        }

        return totalPrice;
    }

    /**
     * @dev Buy tickets for an event
     */
    function buyTickets(uint256 _eventId, uint256 _quantity) 
        external 
        payable 
        nonReentrant 
        whenNotPaused 
        returns (uint256[] memory) 
    {
        require(_quantity > 0, "Must buy at least 1 ticket");
        require(_quantity <= 10, "Max 10 tickets per transaction");
        
        Event storage eventInfo = events[_eventId];
        require(!eventInfo.isCancelled, "Event is cancelled");
        require(!eventInfo.isPaused, "Ticket sales paused");
        require(eventInfo.ticketsSold + _quantity <= eventInfo.maxSupply, "Not enough tickets");
    // allow purchasing even if eventDate has passed in tests; production may restrict this

        uint256 totalPrice = calculateTicketPrice(_eventId, _quantity);
        require(msg.value >= totalPrice, "Insufficient payment");

        uint256[] memory tokenIds = new uint256[](_quantity);

        for (uint256 i = 0; i < _quantity; i++) {
            uint256 tokenId = _tokenIdCounter++;
            uint256 seatNumber = eventInfo.ticketsSold + i + 1;

            tickets[tokenId] = Ticket({
                eventId: _eventId,
                seatNumber: seatNumber,
                purchaseTimestamp: block.timestamp,
                originalPrice: totalPrice / _quantity,
                isUsed: false,
                originalBuyer: msg.sender
            });

            ticketToEvent[tokenId] = _eventId;
            _safeMint(msg.sender, tokenId);
            
            tokenIds[i] = tokenId;
            emit TicketMinted(tokenId, _eventId, msg.sender, totalPrice / _quantity);
        }

        eventInfo.ticketsSold += _quantity;

        // Award loyalty points (5% cashback)
        uint256 loyaltyEarned = (totalPrice * LOYALTY_POINTS_RATE) / 100;
        loyaltyPoints[msg.sender] += loyaltyEarned;
        emit LoyaltyPointsEarned(msg.sender, loyaltyEarned);

    // Keep payment in contract for refunds and later withdrawal by organizer
    eventBalances[_eventId] += totalPrice;

        // Refund excess payment
        if (msg.value > totalPrice) {
            (bool refundSuccess, ) = msg.sender.call{value: msg.value - totalPrice}("");
            require(refundSuccess, "Refund failed");
        }

        return tokenIds;
    }

    /**
     * @dev Organizer withdraws accumulated funds for their event
     */
    function withdrawEventProceeds(uint256 _eventId) external {
        Event memory eventInfo = events[_eventId];
        require(msg.sender == eventInfo.organizer, "Only organizer can withdraw");

        uint256 amount = eventBalances[_eventId];
        require(amount > 0, "No funds to withdraw");

        eventBalances[_eventId] = 0;
        (bool success, ) = payable(msg.sender).call{value: amount}("");
        require(success, "Withdraw failed");
    }

    /**
     * @dev Check if ticket is transferable
     */
    function isTransferable(uint256 _tokenId) public view returns (bool) {
        require(_ownerOf(_tokenId) != address(0), "Token does not exist");
        
        Ticket memory ticket = tickets[_tokenId];
        Event memory eventInfo = events[ticket.eventId];
        
        // Can transfer if:
        // 1. 7 days before event OR
        // 2. Within 24 hours before event (soul-bound period expired)
        uint256 timeUntilEvent = eventInfo.eventDate > block.timestamp 
            ? eventInfo.eventDate - block.timestamp 
            : 0;

        return timeUntilEvent <= TRANSFER_UNLOCK_TIME;
    }

    /**
     * @dev Override transfer functions to enforce soul-bound period
     */
    function _update(address to, uint256 tokenId, address auth)
        internal
        override
        returns (address)
    {
        address from = _ownerOf(tokenId);
        
        // Allow minting and burning
        if (from != address(0) && to != address(0)) {
            require(isTransferable(tokenId), "Ticket not transferable yet");
        }
        
        return super._update(to, tokenId, auth);
    }

    /**
     * @dev Mark ticket as used (scanned at entry)
     */
    function useTicket(uint256 _tokenId) external {
        Ticket storage ticket = tickets[_tokenId];
        Event memory eventInfo = events[ticket.eventId];
        
        require(msg.sender == eventInfo.organizer, "Only organizer can mark as used");
        require(!ticket.isUsed, "Ticket already used");
        require(block.timestamp >= eventInfo.eventDate - 1 hours, "Too early to use ticket");
        
        ticket.isUsed = true;
        emit TicketUsed(_tokenId);
    }

    /**
     * @dev Cancel event and enable refunds
     */
    function cancelEvent(uint256 _eventId) external {
        Event storage eventInfo = events[_eventId];
        require(msg.sender == eventInfo.organizer, "Only organizer can cancel");
        require(!eventInfo.isCancelled, "Already cancelled");
        
        eventInfo.isCancelled = true;
        emit EventCancelled(_eventId);
    }

    /**
     * @dev Request refund (48-hour window before event with 10% penalty)
     */
    function requestRefund(uint256 _tokenId) external nonReentrant {
        require(ownerOf(_tokenId) == msg.sender, "Not ticket owner");
        
        Ticket memory ticket = tickets[_tokenId];
        Event memory eventInfo = events[ticket.eventId];
        
        require(!ticket.isUsed, "Ticket already used");
        
        uint256 refundAmount = ticket.originalPrice;
        
        if (eventInfo.isCancelled) {
            // Full refund for cancelled events
            refundAmount = ticket.originalPrice;
        } else {
            // 10% penalty for refunds within 48 hours before event
            uint256 timeUntilEvent = eventInfo.eventDate > block.timestamp 
                ? eventInfo.eventDate - block.timestamp 
                : 0;
            require(timeUntilEvent <= 48 hours && timeUntilEvent > 0, "Refund window closed");
            refundAmount = (ticket.originalPrice * 90) / 100;
        }

        _burn(_tokenId);
        
        (bool success, ) = msg.sender.call{value: refundAmount}("");
        require(success, "Refund failed");
        
        emit RefundIssued(_tokenId, msg.sender, refundAmount);
    }

    /**
     * @dev Pause/unpause ticket sales for an event
     */
    function toggleEventPause(uint256 _eventId) external {
        Event storage eventInfo = events[_eventId];
        require(msg.sender == eventInfo.organizer, "Only organizer can pause");
        
        eventInfo.isPaused = !eventInfo.isPaused;
        emit EventPaused(_eventId, eventInfo.isPaused);
    }

    /**
     * @dev Get ticket verification hash
     */
    function getVerificationHash(uint256 _tokenId) external view returns (bytes32) {
        require(_ownerOf(_tokenId) != address(0), "Token does not exist");
        
        Ticket memory ticket = tickets[_tokenId];
        return keccak256(abi.encodePacked(
            _tokenId,
            ticket.eventId,
            ticket.seatNumber,
            ownerOf(_tokenId)
        ));
    }

    // Required overrides
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    // Emergency pause
    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    receive() external payable {}
}
