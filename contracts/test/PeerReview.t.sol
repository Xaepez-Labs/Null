// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "forge-std/Test.sol";
import "../NullProtocol.sol";
import "../NullToken.sol";
import "../PeerReview.sol";

contract PeerReviewTest is Test {
    NullProtocol protocol;
    NullToken token;
    PeerReview review;
    
    address owner = address(0x123);
    address researcher = address(0x456);
    address reviewer1 = address(0x789);
    address reviewer2 = address(0xABC);

    function setUp() public {
        vm.startPrank(owner);
        token = new NullToken();
        protocol = new NullProtocol("uri", address(token));
        review = new PeerReview(address(protocol));
        
        token.setProtocolContract(address(protocol));
        protocol.setPeerReviewContract(address(review));
        vm.stopPrank();
    }

    function testFullReviewCycle() public {
        // 1. Register Experiment
        vm.deal(researcher, 1 ether);
        vm.startPrank(researcher);
        protocol.registerHypothesis{value: 0.1 ether}(keccak256("hyp"));
        protocol.submitResult(1, false, "ipfs://res"); // Negative Result
        vm.stopPrank();

        // 2. Select Reviewers
        vm.startPrank(owner);
        address[] memory candidates = new address[](3);
        candidates[0] = reviewer1;
        candidates[1] = reviewer2;
        candidates[2] = address(0xDEF);
        review.selectReviewers(1, candidates);
        vm.stopPrank();

        // 3. Reviewer 1 Commits Vote (YES)
        vm.startPrank(reviewer1);
        string memory salt = "salt1";
        bool vote = true;
        bytes32 commitHash = keccak256(abi.encodePacked(uint256(1), vote, salt, reviewer1));
        review.commitReview(1, commitHash);
        vm.stopPrank();

        // 4. Reviewer 1 Reveals Vote
        vm.startPrank(reviewer1);
        review.revealReview(1, vote, salt);
        
        // 5. Check Consensus & Finalization
        // With 1 vote revealed (positive) and "Low Threshold" in prototype logic, this should pass.
        (bool consensus, bool approved) = review.checkConsensus(1);
        
        assertTrue(consensus, "Consensus should be reached");
        assertTrue(approved, "Should be approved");
        
        // Verify Reward
        // Negative result * Approved = 2x Reward
        uint256 bal = token.balanceOf(researcher);
        assertEq(bal, 0.2 ether, "Reward not minted correctly");

        // Verify Science Score (Reputation)
        // Reviewer1 voted with consensus -> +1
        uint256 reviewerScore = review.scienceScore(reviewer1);
        assertEq(reviewerScore, 1, "Reviewer score not updated");
        
        // Researcher completed verified experiment -> +10
        uint256 researcherScore = review.scienceScore(researcher);
        assertEq(researcherScore, 10, "Researcher score not updated");
    }
}
