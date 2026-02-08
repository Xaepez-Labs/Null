// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./NullProtocol.sol";

contract PeerReview is Ownable {
    
    NullProtocol public nullProtocol;

    struct Review {
        uint256 experimentId;
        bytes32 commitHash;
        uint256 revealEndTime;
        bool revealed;
        bool approved;
        address reviewer;
    }

    mapping(uint256 => Review[]) public experimentReviews;
    mapping(uint256 => mapping(address => bool)) public assignedReviewers;
    mapping(address => uint256) public scienceScore;
    
    event ReviewersAssigned(uint256 indexed experimentId, address[] reviewers);
    event ReviewCommitted(uint256 indexed experimentId, address indexed reviewer, bytes32 commitHash);
    event ReviewRevealed(uint256 indexed experimentId, address indexed reviewer, bool approved);

    constructor(address _nullProtocol) Ownable() {
        nullProtocol = NullProtocol(_nullProtocol);
    }

    // In a real system, this would use VRF to select reviewers
    // Here we use a pseudo-random approach for the prototype
    function selectReviewers(uint256 _experimentId, address[] memory _candidates) external onlyOwner returns (address[] memory) {
        require(_candidates.length >= 3, "Not enough candidates");
        
        // Pseudo-random seed based on block data and experiment ID
        // Note: prevrandao is the randomness opcode in POS Ethereum
        uint256 seed = uint256(keccak256(abi.encodePacked(block.timestamp, block.prevrandao, _experimentId)));
        
        address[] memory selected = new address[](3);
        
        // If exactly 3 candidates are provided (Admin Selection), assign them directly
        if (_candidates.length == 3) {
             for (uint256 i = 0; i < 3; i++) {
                 selected[i] = _candidates[i];
                 assignedReviewers[_experimentId][selected[i]] = true;
             }
             emit ReviewersAssigned(_experimentId, selected);
             return selected;
        }

        // Otherwise: Random selection logic from pool
        // Simple Fisher-Yates shuffle logic to select 3 unique reviewers
        uint256 assignedCount = 0;
        uint256 attempts = 0;
        
        while (assignedCount < 3 && attempts < 10) {
            uint256 index = uint256(keccak256(abi.encodePacked(seed, attempts))) % _candidates.length;
            address candidate = _candidates[index];
            attempts++;
            
            if (assignedReviewers[_experimentId][candidate]) {
                continue; // Already assigned
            }
            
            bool alreadySelectedInBatch = false;
            for(uint j=0; j<assignedCount; j++) {
                if(selected[j] == candidate) alreadySelectedInBatch = true;
            }
            
            if(!alreadySelectedInBatch) {
                selected[assignedCount] = candidate;
                assignedReviewers[_experimentId][candidate] = true;
                assignedCount++;
            }
        }
        
        emit ReviewersAssigned(_experimentId, selected);
        return selected;
    }

    // Update Science Score (h-index proxy)
    // Callable by Owner or NullProtocol
    function updateScienceScore(address _scientist, uint256 _newScore) external {
        require(msg.sender == owner() || msg.sender == address(nullProtocol), "Not authorized");
        scienceScore[_scientist] = _newScore;
    }

    // Step 1: Commit Vote
    // _voteHash = keccak256(abi.encodePacked(experimentId, decision, salt, reviewerAddress))
    function commitReview(uint256 _experimentId, bytes32 _voteHash) external {
        require(assignedReviewers[_experimentId][msg.sender], "Not an assigned reviewer");
        
        Review memory newReview = Review({
            experimentId: _experimentId,
            commitHash: _voteHash,
            revealEndTime: block.timestamp + 3 days,
            revealed: false,
            approved: false, // Placeholder until reveal
            reviewer: msg.sender
        });
        
        experimentReviews[_experimentId].push(newReview);
        emit ReviewCommitted(_experimentId, msg.sender, _voteHash);
    }

    // Step 2: Reveal Vote
    function revealReview(uint256 _experimentId, bool _decision, string memory _salt) external {
        bool found = false;
        Review[] storage reviews = experimentReviews[_experimentId];
        
        for (uint i = 0; i < reviews.length; i++) {
            if (reviews[i].reviewer == msg.sender) {
                require(!reviews[i].revealed, "Already revealed");
                
                // Verify Hash
                bytes32 calculatedHash = keccak256(abi.encodePacked(_experimentId, _decision, _salt, msg.sender));
                require(calculatedHash == reviews[i].commitHash, "Hash mismatch");
                
                reviews[i].revealed = true;
                reviews[i].approved = _decision;
                found = true;
                
                emit ReviewRevealed(_experimentId, msg.sender, _decision);
                break;
            }
        }
        require(found, "Review commit not found");
    }

    // Check consensus and trigger finalization
    function checkConsensus(uint256 _experimentId) public returns (bool consensusReached, bool isApproved) {
        Review[] memory reviews = experimentReviews[_experimentId];
        uint256 approvals = 0;
        uint256 rejections = 0;
        uint256 totalRevealed = 0;
        
        for (uint i = 0; i < reviews.length; i++) {
            if (reviews[i].revealed) {
                totalRevealed++;
                if (reviews[i].approved) {
                    approvals++;
                } else {
                    rejections++;
                }
            }
        }
        
        // Simple majority logic
        // For prototype: we check if we have enough votes to decide
        // In reality, we might wait for X reviews
        if (totalRevealed >= 1) { // Low threshold for demo
            bool decision = approvals > rejections;
            
            // Trigger Protocol Finalization
            // Ensure this is only called once per experiment to avoid multi-reward (handled by NullProtocol state)
            try nullProtocol.finalizeReview(_experimentId, decision) {
                // Reward reviewers who voted with the consensus
                _rewardConsensusReviewers(_experimentId, decision);
            } catch {
                // Already finalized or failed
            }
            
            return (true, decision);
        }
        return (false, false);
    }

    function _rewardConsensusReviewers(uint256 _experimentId, bool _consensusDecision) internal {
        Review[] memory reviews = experimentReviews[_experimentId];
        for (uint i = 0; i < reviews.length; i++) {
            if (reviews[i].revealed && reviews[i].approved == _consensusDecision) {
                // Increment Science Score for correct review
                scienceScore[reviews[i].reviewer] += 1;
            }
        }
    }
}
