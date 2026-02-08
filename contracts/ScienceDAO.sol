// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

interface IPeerReview {
    function scienceScore(address _scientist) external view returns (uint256);
}

contract ScienceDAO is Ownable, ReentrancyGuard {
    
    IPeerReview public peerReview;
    uint256 public proposalCounter;
    uint256 public constant VOTING_DURATION = 7 days;

    struct Proposal {
        uint256 id;
        address proposer;
        string description;
        uint256 voteCountFor;
        uint256 voteCountAgainst;
        uint256 endTime;
        bool executed;
    }

    // proposalId => Proposal
    mapping(uint256 => Proposal) public proposals;
    // proposalId => voter => hasVoted
    mapping(uint256 => mapping(address => bool)) public hasVoted;

    event ProposalCreated(uint256 indexed id, address indexed proposer, string description);
    event Voted(uint256 indexed proposalId, address indexed voter, bool support, uint256 weight);

    constructor(address _peerReview) Ownable() {
        peerReview = IPeerReview(_peerReview);
    }

    function createProposal(string memory _description) external {
        // Minimum score to propose? Let's say 1 for now to prevent spam
        require(peerReview.scienceScore(msg.sender) > 0, "Must have science score to propose");

        proposalCounter++;
        uint256 newId = proposalCounter;

        proposals[newId] = Proposal({
            id: newId,
            proposer: msg.sender,
            description: _description,
            voteCountFor: 0,
            voteCountAgainst: 0,
            endTime: block.timestamp + VOTING_DURATION,
            executed: false
        });

        emit ProposalCreated(newId, msg.sender, _description);
    }

    function vote(uint256 _proposalId, bool _support) external nonReentrant {
        Proposal storage p = proposals[_proposalId];
        require(block.timestamp < p.endTime, "Voting ended");
        require(!hasVoted[_proposalId][msg.sender], "Already voted");

        uint256 weight = peerReview.scienceScore(msg.sender);
        require(weight > 0, "No voting power");

        hasVoted[_proposalId][msg.sender] = true;

        if (_support) {
            p.voteCountFor += weight;
        } else {
            p.voteCountAgainst += weight;
        }

        emit Voted(_proposalId, msg.sender, _support, weight);
    }
}
