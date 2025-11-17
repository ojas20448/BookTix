// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "./EventTicketNFT.sol";

/**
 * @title TicketMarketplace
 * @dev Resale marketplace with price controls and royalties
 */
contract TicketMarketplace is ReentrancyGuard, Ownable {
    
    EventTicketNFT public ticketContract;
    
    struct Listing {
        uint256 tokenId;
        address seller;
        uint256 price;
        bool isActive;
    }

    mapping(uint256 => Listing) public listings;
    
    uint256 public constant PLATFORM_FEE_PERCENTAGE = 2;
    uint256 public constant ORGANIZER_ROYALTY_PERCENTAGE = 5;
    uint256 public constant MAX_RESALE_PERCENTAGE = 110;
    
    address payable public platformWallet;
    
    event TicketListed(uint256 indexed tokenId, address seller, uint256 price);
    event TicketDelisted(uint256 indexed tokenId);
    event TicketSold(uint256 indexed tokenId, address seller, address buyer, uint256 price);

    constructor(address payable _ticketContract, address payable _platformWallet) Ownable(msg.sender) {
        ticketContract = EventTicketNFT(_ticketContract);
        platformWallet = _platformWallet;
    }

    /**
     * @dev List ticket for resale
     */
    function listTicket(uint256 _tokenId, uint256 _price) external nonReentrant {
        require(ticketContract.ownerOf(_tokenId) == msg.sender, "Not ticket owner");
        require(ticketContract.isTransferable(_tokenId), "Ticket not transferable yet");
        
        // Get ticket info
        (uint256 eventId, , , uint256 originalPrice, bool isUsed, ) = ticketContract.tickets(_tokenId);
        require(!isUsed, "Ticket already used");
        
        // Get event info
        (, , uint256 eventDate, , , , , , , bool isCancelled, ) = ticketContract.events(eventId);
        require(!isCancelled, "Event is cancelled");
        require(eventDate > block.timestamp, "Event has passed");
        
        // Enforce maximum resale price (110% of original)
        uint256 maxPrice = (originalPrice * MAX_RESALE_PERCENTAGE) / 100;
        require(_price <= maxPrice, "Price exceeds maximum resale price");
        require(_price > 0, "Price must be greater than 0");
        
        listings[_tokenId] = Listing({
            tokenId: _tokenId,
            seller: msg.sender,
            price: _price,
            isActive: true
        });
        
        emit TicketListed(_tokenId, msg.sender, _price);
    }

    /**
     * @dev Delist ticket from marketplace
     */
    function delistTicket(uint256 _tokenId) external {
        Listing storage listing = listings[_tokenId];
        require(listing.seller == msg.sender, "Not the seller");
        require(listing.isActive, "Listing not active");
        
        listing.isActive = false;
        emit TicketDelisted(_tokenId);
    }

    /**
     * @dev Buy ticket from marketplace
     */
    function buyTicket(uint256 _tokenId) external payable nonReentrant {
        Listing storage listing = listings[_tokenId];
        require(listing.isActive, "Listing not active");
        require(msg.value >= listing.price, "Insufficient payment");
        require(ticketContract.ownerOf(_tokenId) == listing.seller, "Seller no longer owns ticket");
        
        address seller = listing.seller;
        uint256 price = listing.price;
        
        // Get ticket and event info for royalty
        (uint256 eventId, , , , , ) = ticketContract.tickets(_tokenId);
        (, , , , , , , , address organizer, , ) = ticketContract.events(eventId);
        
        // Calculate fees
        uint256 platformFee = (price * PLATFORM_FEE_PERCENTAGE) / 100;
        uint256 organizerRoyalty = (price * ORGANIZER_ROYALTY_PERCENTAGE) / 100;
        uint256 sellerAmount = price - platformFee - organizerRoyalty;
        
        // Mark listing as inactive
        listing.isActive = false;
        
        // Transfer NFT to buyer
        ticketContract.safeTransferFrom(seller, msg.sender, _tokenId);
        
        // Distribute payments
        (bool platformSuccess, ) = payable(platformWallet).call{value: platformFee}("");
        require(platformSuccess, "Platform fee transfer failed");
        
        (bool royaltySuccess, ) = payable(organizer).call{value: organizerRoyalty}("");
        require(royaltySuccess, "Royalty transfer failed");
        
        (bool sellerSuccess, ) = payable(seller).call{value: sellerAmount}("");
        require(sellerSuccess, "Seller payment failed");
        
        // Refund excess
        if (msg.value > price) {
            (bool refundSuccess, ) = payable(msg.sender).call{value: msg.value - price}("");
            require(refundSuccess, "Refund failed");
        }
        
        emit TicketSold(_tokenId, seller, msg.sender, price);
    }

    /**
     * @dev Get listing details
     */
    function getListing(uint256 _tokenId) external view returns (Listing memory) {
        return listings[_tokenId];
    }

    /**
     * @dev Update platform wallet
     */
    function setPlatformWallet(address payable _newWallet) external onlyOwner {
        require(_newWallet != address(0), "Invalid address");
        platformWallet = _newWallet;
    }

    /**
     * @dev Calculate maximum resale price for a ticket
     */
    function getMaxResalePrice(uint256 _tokenId) external view returns (uint256) {
        (, , , uint256 originalPrice, , ) = ticketContract.tickets(_tokenId);
        return (originalPrice * MAX_RESALE_PERCENTAGE) / 100;
    }

    receive() external payable {}
}
