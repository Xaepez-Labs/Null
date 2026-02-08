// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "forge-std/Script.sol";
import "../NullProtocol.sol";
import "../NullToken.sol";
import "../PeerReview.sol";
import "../ScienceDAO.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        // 1. Deploy Null Token
        NullToken token = new NullToken();
        console.log("NullToken deployed at:", address(token));

        // 2. Deploy Null Protocol (Registry)
        // Note: URI placeholder
        NullProtocol protocol = new NullProtocol("https://api.null.science/item/{id}", address(token));
        console.log("NullProtocol deployed at:", address(protocol));

        // 3. Deploy Peer Review (Oracle)
        PeerReview review = new PeerReview(address(protocol));
        console.log("PeerReview deployed at:", address(review));

        // 4. Deploy Science DAO (Governance)
        ScienceDAO dao = new ScienceDAO(address(review));
        console.log("ScienceDAO deployed at:", address(dao));

        // 5. Wire Contracts
        // Token must allow Protocol to mint
        token.setProtocolContract(address(protocol));
        
        // Protocol must know about Peer Review
        protocol.setPeerReviewContract(address(review));

        vm.stopBroadcast();
    }
}
