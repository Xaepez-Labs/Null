// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "forge-std/Test.sol";
import "../NullProtocol.sol";
import "../NullToken.sol";

contract NullProtocolTest is Test {
    NullProtocol protocol;
    NullToken token;
    address owner = address(0x123);
    address researcher = address(0x456);

    function setUp() public {
        vm.startPrank(owner);
        token = new NullToken();
        protocol = new NullProtocol("https://api.null.science/item/{id}", address(token));
        
        token.setProtocolContract(address(protocol));
        vm.stopPrank();
    }

    function testRegistrationAndReward() public {
        // 1. Simulate Registration
        bytes32 mockHash = keccak256("hypothesis");
        uint256 deposit = 0.1 ether;
        
        vm.deal(researcher, 1 ether);
        vm.startPrank(researcher);
        
        protocol.registerHypothesis{value: deposit}(mockHash);
        
        // Verify state
        (address res, , , , , ) = protocol.experiments(1);
        require(res == researcher, "Researcher mismatch");
        
        // 2. Simulate Submission (Negative Result)
        protocol.submitResult(1, false, "ipfs://result");
        vm.stopPrank();

        // 3. Simulate Finalization (Owner/Oracle)
        vm.startPrank(owner);
        protocol.finalizeReview(1, true); // Methodology Approved
        vm.stopPrank();

        // 4. Check Reward
        // Negative result should be 2x deposit = 0.2 tokens (if 1 wei deposit = 1 wei token, assuming 1:1 ratio for simplicity or specific logic)
        // In the contract: rewardAmount = deposit * 2
        // deposit = 0.1 ether = 10^17 wei
        uint256 expectedReward = deposit * 2;
        uint256 balance = token.balanceOf(researcher);
        
        assertEq(balance, expectedReward, "Reward calculation failed for Negative Result");
        
        // Check ETH returned
        assertEq(researcher.balance, 1 ether, "ETH deposit not returned");
    }
}
