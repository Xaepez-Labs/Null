// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title NullToken
 * @dev The reward token for the Null Protocol. 
 * Mintable only by the NullProtocol contract.
 */
contract NullToken is ERC20, Ownable {
    
    address public protocolContract;

    event ProtocolContractUpdated(address indexed newProtocol);

    constructor() ERC20("Null Science Token", "NULL") Ownable() {}

    modifier onlyProtocol() {
        require(msg.sender == protocolContract, "Caller is not the protocol");
        _;
    }

    function setProtocolContract(address _protocol) external onlyOwner {
        protocolContract = _protocol;
        emit ProtocolContractUpdated(_protocol);
    }

    /**
     * @dev Mints tokens to a researcher.
     * Only the NullProtocol contract can call this.
     */
    function mintReward(address _to, uint256 _amount) external onlyProtocol {
        _mint(_to, _amount);
    }
}
