// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "forge-std/Test.sol";
import "../ScienceDAO.sol";
import "../PeerReview.sol";
import "../NullProtocol.sol";
import "../NullToken.sol";

contract ScienceDAOTest is Test {
    ScienceDAO dao;
    PeerReview review;
    NullProtocol protocol;
    NullToken token;

    address owner = address(0x123);
    address scientist = address(0x456);
    address voter = address(0x789);

    function setUp() public {
        vm.startPrank(owner);
        token = new NullToken();
        protocol = new NullProtocol("uri", address(token));
        review = new PeerReview(address(protocol));
        dao = new ScienceDAO(address(review));
        
        token.setProtocolContract(address(protocol));
        protocol.setPeerReviewContract(address(review));
        vm.stopPrank();

        // Grant score to scientist (cheat via updateScienceScore exposed in PeerReview for NullProtocol)
        // Since updateScienceScore is restricted to owner/protocol, we prune as owner
        vm.prank(owner);
        review.updateScienceScore(scientist, 10);

        vm.prank(owner);
        review.updateScienceScore(voter, 5);
    }

    function testProposalAndVoting() public {
        // 1. Create Proposal
        vm.startPrank(scientist);
        dao.createProposal("Increase Reward");
        vm.stopPrank();

        (uint256 id, address proposer, , uint256 forVotes, , , ) = dao.proposals(1);
        assertEq(id, 1);
        assertEq(proposer, scientist);
        assertEq(forVotes, 0);

        // 2. Vote
        vm.startPrank(voter);
        dao.vote(1, true); // Support
        vm.stopPrank();

        (, , , uint256 newForVotes, , , ) = dao.proposals(1);
        assertEq(newForVotes, 5, "Vote weight should match science score");
    }

    function testFailVoteWithoutScore() public {
        vm.prank(address(0x999)); // No score
        dao.vote(1, true);
    }
}
