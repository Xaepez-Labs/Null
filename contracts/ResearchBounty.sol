// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./NullProtocol.sol";

contract ResearchBounty is ReentrancyGuard {
    
    NullProtocol public nullProtocol;
    uint256 public bountyCounter;

    struct Bounty {
        uint256 id;
        address creator;
        string description;
        uint256 amount;
        bool claimed;
        uint256 claimedExperimentId;
    }

    mapping(uint256 => Bounty) public bounties;

    event BountyCreated(uint256 indexed id, address indexed creator, string description, uint256 amount);
    event BountyClaimed(uint256 indexed id, address indexed claimer, uint256 experimentId, uint256 amount);

    constructor(address _nullProtocol) {
        nullProtocol = NullProtocol(_nullProtocol);
    }

    function createBounty(string memory _description) external payable {
        require(msg.value > 0, "Bounty must have value");
        
        bountyCounter++;
        uint256 newId = bountyCounter;

        bounties[newId] = Bounty({
            id: newId,
            creator: msg.sender,
            description: _description,
            amount: msg.value,
            claimed: false,
            claimedExperimentId: 0
        });

        emit BountyCreated(newId, msg.sender, _description, msg.value);
    }

    function claimBounty(uint256 _bountyId, uint256 _experimentId) external nonReentrant {
        Bounty storage bounty = bounties[_bountyId];
        require(!bounty.claimed, "Already claimed");
        
        // Verify experiment ownership and status via NullProtocol
        (address researcher, , bool isCompleted, , , ) = nullProtocol.experiments(_experimentId);
        
        require(researcher == msg.sender, "Not your experiment");
        require(isCompleted, "Experiment not verified");
        
        // In a real system, the bounty creator might need to approve the claim 
        // or we check if the experiment matches specific criteria (Oracle).
        // For this Zero Tolerance MVP, we allow claiming if ANY verified experiment is submitted
        // (Assuming off-chain social coordination for the "correct" experiment).
        
        bounty.claimed = true;
        bounty.claimedExperimentId = _experimentId;
        
        (bool success, ) = payable(researcher).call{value: bounty.amount}("");
        require(success, "Transfer failed");

        emit BountyClaimed(_bountyId, researcher, _experimentId, bounty.amount);
    }
}
