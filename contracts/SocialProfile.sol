// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title SocialProfile
 * @dev User profiles, following system, reviews, and social interactions
 */
contract SocialProfile is Ownable, ReentrancyGuard {
    
    struct Profile {
        string username;
        string bio;
        string avatarURI;
        uint256 createdAt;
        bool exists;
    }

    struct Review {
        uint256 eventId;
        address reviewer;
        uint8 rating; // 1-5 stars
        string comment;
        uint256 timestamp;
        bool verified; // Did they actually attend?
    }

    struct FriendGroup {
        string name;
        address[] members;
        uint256 createdAt;
        address creator;
    }

    // State variables
    mapping(address => Profile) public profiles;
    mapping(address => mapping(address => bool)) public following; // follower => organizer => isFollowing
    mapping(address => address[]) public followers; // organizer => followers[]
    mapping(address => address[]) public followingList; // user => organizers[]
    mapping(uint256 => Review[]) public eventReviews; // eventId => reviews[]
    mapping(address => uint256) public totalReviews; // user => review count
    mapping(uint256 => mapping(address => bool)) public hasReviewed; // eventId => user => reviewed
    mapping(uint256 => FriendGroup) public friendGroups;
    mapping(address => uint256[]) public userGroups; // user => groupIds[]
    
    uint256 private _groupIdCounter;
    address public ticketContract;

    // Events
    event ProfileCreated(address indexed user, string username);
    event ProfileUpdated(address indexed user);
    event UserFollowed(address indexed follower, address indexed organizer);
    event UserUnfollowed(address indexed follower, address indexed organizer);
    event ReviewPosted(uint256 indexed eventId, address indexed reviewer, uint8 rating);
    event GroupCreated(uint256 indexed groupId, string name, address creator);
    event MemberAddedToGroup(uint256 indexed groupId, address member);

    constructor() Ownable(msg.sender) {}

    /**
     * @dev Set ticket contract address
     */
    function setTicketContract(address _ticketContract) external onlyOwner {
        ticketContract = _ticketContract;
    }

    /**
     * @dev Create user profile
     */
    function createProfile(
        string memory _username,
        string memory _bio,
        string memory _avatarURI
    ) external {
        require(!profiles[msg.sender].exists, "Profile already exists");
        require(bytes(_username).length > 0, "Username required");
        require(bytes(_username).length <= 32, "Username too long");
        
        profiles[msg.sender] = Profile({
            username: _username,
            bio: _bio,
            avatarURI: _avatarURI,
            createdAt: block.timestamp,
            exists: true
        });
        
        emit ProfileCreated(msg.sender, _username);
    }

    /**
     * @dev Update user profile
     */
    function updateProfile(
        string memory _username,
        string memory _bio,
        string memory _avatarURI
    ) external {
        require(profiles[msg.sender].exists, "Profile does not exist");
        
        Profile storage profile = profiles[msg.sender];
        if (bytes(_username).length > 0) {
            profile.username = _username;
        }
        profile.bio = _bio;
        profile.avatarURI = _avatarURI;
        
        emit ProfileUpdated(msg.sender);
    }

    /**
     * @dev Follow an organizer
     */
    function followOrganizer(address _organizer) external {
        require(_organizer != msg.sender, "Cannot follow yourself");
        require(!following[msg.sender][_organizer], "Already following");
        
        following[msg.sender][_organizer] = true;
        followers[_organizer].push(msg.sender);
        followingList[msg.sender].push(_organizer);
        
        emit UserFollowed(msg.sender, _organizer);
    }

    /**
     * @dev Unfollow an organizer
     */
    function unfollowOrganizer(address _organizer) external {
        require(following[msg.sender][_organizer], "Not following");
        
        following[msg.sender][_organizer] = false;
        
        // Remove from arrays (gas-intensive, but necessary)
        _removeFromArray(followers[_organizer], msg.sender);
        _removeFromArray(followingList[msg.sender], _organizer);
        
        emit UserUnfollowed(msg.sender, _organizer);
    }

    /**
     * @dev Post a review for an event
     */
    function postReview(
        uint256 _eventId,
        uint8 _rating,
        string memory _comment,
        bool _verified
    ) external {
        require(_rating >= 1 && _rating <= 5, "Rating must be 1-5");
        require(!hasReviewed[_eventId][msg.sender], "Already reviewed");
        require(bytes(_comment).length <= 500, "Comment too long");
        
        // In production: verify attendance via ticket contract
        
        Review memory newReview = Review({
            eventId: _eventId,
            reviewer: msg.sender,
            rating: _rating,
            comment: _comment,
            timestamp: block.timestamp,
            verified: _verified
        });
        
        eventReviews[_eventId].push(newReview);
        hasReviewed[_eventId][msg.sender] = true;
        totalReviews[msg.sender]++;
        
        emit ReviewPosted(_eventId, msg.sender, _rating);
    }

    /**
     * @dev Create a friend group for buying tickets together
     */
    function createFriendGroup(string memory _name, address[] memory _members) external returns (uint256) {
        require(bytes(_name).length > 0, "Name required");
        require(_members.length > 0 && _members.length <= 20, "Invalid member count");
        
        uint256 groupId = _groupIdCounter++;
        
        // Add creator to members if not included
        bool creatorIncluded = false;
        for (uint256 i = 0; i < _members.length; i++) {
            if (_members[i] == msg.sender) {
                creatorIncluded = true;
                break;
            }
        }
        
        if (!creatorIncluded) {
            address[] memory allMembers = new address[](_members.length + 1);
            allMembers[0] = msg.sender;
            for (uint256 i = 0; i < _members.length; i++) {
                allMembers[i + 1] = _members[i];
            }
            _members = allMembers;
        }
        
        friendGroups[groupId] = FriendGroup({
            name: _name,
            members: _members,
            createdAt: block.timestamp,
            creator: msg.sender
        });
        
        // Add to each member's groups
        for (uint256 i = 0; i < _members.length; i++) {
            userGroups[_members[i]].push(groupId);
        }
        
        emit GroupCreated(groupId, _name, msg.sender);
        return groupId;
    }

    /**
     * @dev Add member to existing group
     */
    function addGroupMember(uint256 _groupId, address _member) external {
        require(_member != address(0), "Invalid member");
        FriendGroup storage group = friendGroups[_groupId];
        require(group.creator == msg.sender, "Only creator can add members");
        require(group.members.length < 20, "Group is full");
        
        // Check if already member
        for (uint256 i = 0; i < group.members.length; i++) {
            require(group.members[i] != _member, "Already a member");
        }
        
        group.members.push(_member);
        userGroups[_member].push(_groupId);
        
        emit MemberAddedToGroup(_groupId, _member);
    }

    /**
     * @dev Get average rating for an event
     */
    function getEventRating(uint256 _eventId) external view returns (uint256 avgRating, uint256 reviewCount) {
        Review[] memory reviews = eventReviews[_eventId];
        reviewCount = reviews.length;
        
        if (reviewCount == 0) {
            return (0, 0);
        }
        
        uint256 totalRating = 0;
        for (uint256 i = 0; i < reviewCount; i++) {
            totalRating += reviews[i].rating;
        }
        
        avgRating = (totalRating * 100) / reviewCount; // Return as 0-500 (multiply by 100 for decimals)
        return (avgRating, reviewCount);
    }

    /**
     * @dev Get all reviews for an event
     */
    function getEventReviews(uint256 _eventId) external view returns (Review[] memory) {
        return eventReviews[_eventId];
    }

    /**
     * @dev Get follower count
     */
    function getFollowerCount(address _organizer) external view returns (uint256) {
        return followers[_organizer].length;
    }

    /**
     * @dev Get following count
     */
    function getFollowingCount(address _user) external view returns (uint256) {
        return followingList[_user].length;
    }

    /**
     * @dev Get user's groups
     */
    function getUserGroups(address _user) external view returns (uint256[] memory) {
        return userGroups[_user];
    }

    /**
     * @dev Get group details
     */
    function getGroupDetails(uint256 _groupId) external view returns (
        string memory name,
        address[] memory members,
        uint256 createdAt,
        address creator
    ) {
        FriendGroup memory group = friendGroups[_groupId];
        return (group.name, group.members, group.createdAt, group.creator);
    }

    /**
     * @dev Internal helper to remove address from array
     */
    function _removeFromArray(address[] storage array, address element) internal {
        for (uint256 i = 0; i < array.length; i++) {
            if (array[i] == element) {
                array[i] = array[array.length - 1];
                array.pop();
                break;
            }
        }
    }
}
