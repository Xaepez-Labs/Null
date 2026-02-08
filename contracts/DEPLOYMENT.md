# Deployment Guide

To deploy the Null Protocol stack to a testnet or local chain:

1.  **Set Environment Variables:**
    Create a `.env` file in `contracts/` with:
    ```
    PRIVATE_KEY=0x...
    RPC_URL=https://...
    ETHERSCAN_API_KEY=...
    ```

2.  **Run Deployment Script:**
    ```bash
    cd contracts
    forge script script/Deploy.s.sol --rpc-url $RPC_URL --broadcast --verify
    ```

3.  **Update Frontend Config:**
    Copy the output addresses to your `frontend/.env.local`:
    ```
    NEXT_PUBLIC_NULL_PROTOCOL_ADDRESS=0x...
    NEXT_PUBLIC_PEER_REVIEW_ADDRESS=0x...
    NEXT_PUBLIC_SCIENCE_DAO_ADDRESS=0x...
    ```
