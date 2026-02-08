import { IPFSService } from '../lib/storage/ipfsService';

async function testIPFS() {
    console.log("Starting IPFS Logic Test...");
    
    const data = { test: "data" };
    const cid = await IPFSService.uploadToIPFS(data);
    
    if (cid.startsWith("Qm") && cid.length > 10) {
        console.log("✅ IPFS Upload Verified (CID Generated):", cid);
    } else {
        console.error("❌ IPFS Upload Failed");
    }
}

testIPFS();
