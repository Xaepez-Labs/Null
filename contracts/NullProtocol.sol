// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./NullToken.sol";

interface IPeerReview {
    function updateScienceScore(address _scientist, uint256 _newScore) external;
    function scienceScore(address _scientist) external view returns (uint256);
}

contract NullProtocol is ERC1155, Ownable, ReentrancyGuard {
    
    NullToken public nullToken;
    address public peerReviewContract;

    struct Experiment {
        address researcher;
        bytes32 commitHash;
        bool isCompleted;
        bool isPositive; // true = POSITIVE, false = NULL (Negative)
        string ipfsLink;
        uint256 deposit;
    }

    mapping(uint256 => Experiment) public experiments;
    uint256 public experimentCounter;
    uint256 public constant MIN_DEPOSIT = 0.1 ether;

    event HypothesisRegistered(uint256 indexed experimentId, address indexed researcher, bytes32 commitHash);
    event ResultSubmitted(uint256 indexed experimentId, bool isPositive, string ipfsLink);
    event RewardMinted(uint256 indexed experimentId, address indexed researcher, uint256 amount);
    event StakeSlashed(uint256 indexed experimentId, address indexed researcher, uint256 amount);

    constructor(string memory uri_, address _nullToken) ERC1155(uri_) Ownable() {
        nullToken = NullToken(_nullToken);
    }

    function setPeerReviewContract(address _peerReview) external onlyOwner {
        peerReviewContract = _peerReview;
    }

    function isPeerReviewContract(address _addr) internal view returns (bool) {
        return _addr == peerReviewContract;
    }

    function registerHypothesis(bytes32 _hash) external payable nonReentrant {
        require(msg.value >= MIN_DEPOSIT, "Insufficient deposit");

        experimentCounter++;
        uint256 newExperimentId = experimentCounter;

        experiments[newExperimentId] = Experiment({
            researcher: msg.sender,
            commitHash: _hash,
            isCompleted: false,
            isPositive: false, // Default
            ipfsLink: "",
            deposit: msg.value
        });

        // Issue PENDING_RESEARCH NFT
        _mint(msg.sender, newExperimentId, 1, "");

        emit HypothesisRegistered(newExperimentId, msg.sender, _hash);
    }

    function submitResult(uint256 _experimentId, bool _isPositive, string memory _ipfsLink) external nonReentrant {
        Experiment storage exp = experiments[_experimentId];
        require(msg.sender == exp.researcher, "Not the researcher");
        require(!exp.isCompleted, "Experiment already completed");

        exp.isPositive = _isPositive;
        exp.ipfsLink = _ipfsLink;
        
        // Mark as "review pending" - in a real system this would trigger the PeerReview contract
        // For this architecture, we consider submission the trigger for off-chain or separate contract review
        
        emit ResultSubmitted(_experimentId, _isPositive, _ipfsLink);
    }

    // This function can be called by the Owner OR the PeerReview contract
    function finalizeReview(uint256 _experimentId, bool _methodologyApproved) external nonReentrant {
        // Simple access control: In production, use AccessControl (Roles)
        require(msg.sender == owner() || isPeerReviewContract(msg.sender), "Caller is not authorized");

        Experiment storage exp = experiments[_experimentId];
        require(!exp.isCompleted, "Experiment already completed");

        exp.isCompleted = true;

        if (_methodologyApproved) {
            uint256 rewardAmount = exp.deposit; // Base reward logic simplification
            
            // Reward Function: 2x for Negative (NULL) results
            if (!exp.isPositive) {
                rewardAmount = rewardAmount * 2;
            }

            // Return deposit + Reward (minted tokens)
            // 1. Return staked ETH
            (bool success, ) = payable(exp.researcher).call{value: exp.deposit}("");
            require(success, "Transfer failed");

            // 2. Mint $NULL Tokens
            // Ensure the protocol is authorized to mint on the token contract
            nullToken.mintReward(exp.researcher, rewardAmount);
            
            // 3. Update Science Score (Research Impact)
            // +10 points for completing a verified experiment
            if (peerReviewContract != address(0)) {
                try IPeerReview(peerReviewContract).updateScienceScore(exp.researcher, 
                    IPeerReview(peerReviewContract).scienceScore(exp.researcher) + 10
                ) {} catch {}
            }

            emit RewardMinted(_experimentId, exp.researcher, rewardAmount);
        } else {
            // Slash Stake
            emit StakeSlashed(_experimentId, exp.researcher, exp.deposit);
            // The deposit is kept in the contract (or burned/sent to treasury)
        }
    }
}
