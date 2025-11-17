// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./EventTicketNFT.sol";

/**
 * @title ProofOfAttendance
 * @dev Commemorative NFTs minted after event attendance
 */
contract ProofOfAttendance is ERC721, ERC721URIStorage, Ownable, ReentrancyGuard {
    
    struct POAPMetadata {
        uint256 eventId;
        string eventName;
        uint256 eventDate;
        string ipfsHash; // Commemorative design
        uint256 mintedAt;
        bool hasMemories; // Has IPFS photos attached
        string memoriesHash; // IPFS hash for photos/memories
    }

    // State variables
    uint256 private _tokenIdCounter;
    EventTicketNFT public ticketContract;
    
    mapping(uint256 => POAPMetadata) public poaps; // tokenId => metadata
    mapping(uint256 => mapping(address => bool)) public eventAttendanceClaimed; // eventId => user => claimed
    mapping(uint256 => string) public eventDesigns; // eventId => IPFS hash for design template
    mapping(address => uint256) public discountTokenBalance; // User => discount tokens earned
    
    // Constants
    uint256 public constant DISCOUNT_PER_POAP = 5; // 5% discount for future purchases
    
    // Events
    event POAPMinted(uint256 indexed tokenId, uint256 indexed eventId, address indexed attendee);
    event MemoriesAttached(uint256 indexed tokenId, string memoriesHash);
    event DiscountTokenEarned(address indexed user, uint256 amount);
    event EventDesignSet(uint256 indexed eventId, string ipfsHash);

    constructor(address payable _ticketContract) ERC721("ProofOfAttendance", "POAP") Ownable(msg.sender) {
        ticketContract = EventTicketNFT(_ticketContract);
    }

    /**
     * @dev Set commemorative design template for an event
     */
    function setEventDesign(uint256 _eventId, string memory _ipfsHash) external {
        // Only event organizer can set design
        (, , , , , , , , address organizer, , ) = ticketContract.events(_eventId);
        require(msg.sender == organizer, "Only event organizer");
        eventDesigns[_eventId] = _ipfsHash;
        emit EventDesignSet(_eventId, _ipfsHash);
    }

    /**
     * @dev Claim POAP after attending event
     */
    function claimPOAP(uint256 _eventId, uint256 _ticketId) external nonReentrant returns (uint256) {
        require(!eventAttendanceClaimed[_eventId][msg.sender], "POAP already claimed");

        // Verify ticket ownership and usage via ticket contract
        require(ticketContract.ownerOf(_ticketId) == msg.sender, "Not ticket owner");
        (uint256 ticketEventId, , , , bool isUsed, ) = ticketContract.tickets(_ticketId);
        require(ticketEventId == _eventId, "Ticket not for this event");
        require(isUsed, "Ticket not used - must attend event");

        uint256 tokenId = _tokenIdCounter++;

        uint256 eDate;
        (, , eDate, , , , , , , , ) = ticketContract.events(_eventId);

        poaps[tokenId] = POAPMetadata({
            eventId: _eventId,
            eventName: "",
            eventDate: eDate,
            ipfsHash: eventDesigns[_eventId],
            mintedAt: block.timestamp,
            hasMemories: false,
            memoriesHash: ""
        });

        eventAttendanceClaimed[_eventId][msg.sender] = true;

        // Award discount tokens for future purchases
        discountTokenBalance[msg.sender] += DISCOUNT_PER_POAP;

        _safeMint(msg.sender, tokenId);

        emit POAPMinted(tokenId, _eventId, msg.sender);
        emit DiscountTokenEarned(msg.sender, DISCOUNT_PER_POAP);

        return tokenId;
    }

    /**
     * @dev Calculate discount based on number of POAPs owned
     */
    function calculateDiscount(uint256 _poapCount) external pure returns (uint256) {
        if (_poapCount >= 20) return 15;
        if (_poapCount >= 10) return 10;
        if (_poapCount >= 5) return 5;
        return 0;
    }

    /**
     * @dev Attach memories/photos to POAP
     */
    function attachMemories(uint256 _tokenId, string memory _memoriesHash) external {
        require(ownerOf(_tokenId) == msg.sender, "Not POAP owner");
        
        POAPMetadata storage poap = poaps[_tokenId];
        poap.hasMemories = true;
        poap.memoriesHash = _memoriesHash;
        
        emit MemoriesAttached(_tokenId, _memoriesHash);
    }

    // Prevent approvals for soulbound POAPs
    function approve(address to, uint256 tokenId) public virtual override(ERC721, IERC721) {
        revert("POAPs are soulbound");
    }

    function setApprovalForAll(address operator, bool approved) public virtual override(ERC721, IERC721) {
        revert("POAPs are soulbound");
    }

    /**
     * @dev Get user's total POAPs
     */
    function getUserPOAPCount(address _user) external view returns (uint256) {
        uint256 count = 0;
        for (uint256 i = 0; i < _tokenIdCounter; i++) {
            if (_ownerOf(i) == _user) {
                count++;
            }
        }
        return count;
    }

    /**
     * @dev Get user's discount percentage based on POAPs
     */
    function getUserDiscount(address _user) external view returns (uint256) {
        return discountTokenBalance[_user];
    }

    /**
     * @dev Redeem discount tokens (called by ticket contract)
     */
    function redeemDiscount(address _user, uint256 _amount) external {
        require(msg.sender == address(ticketContract), "Only ticket contract");
        require(discountTokenBalance[_user] >= _amount, "Insufficient discount balance");
        
        discountTokenBalance[_user] -= _amount;
    }

    // Soulbound - cannot transfer POAPs
    function _update(address to, uint256 tokenId, address auth)
        internal
        override
        returns (address)
    {
        address from = _ownerOf(tokenId);
        
        // Allow minting but not transfers
        if (from != address(0) && to != address(0)) {
            revert("POAPs are soulbound");
        }
        
        return super._update(to, tokenId, auth);
    }

    // Required overrides
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        POAPMetadata memory poap = poaps[tokenId];
        return string(abi.encodePacked("ipfs://", poap.ipfsHash));
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
