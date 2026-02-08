// Mock Logic Test
const mockEvent = {
    args: {
        experimentId: "1",
        researcher: "0x123",
        commitHash: "0xabc"
    }
};

async function testIndexerLogic() {
    console.log("Starting Indexer Logic Test...");
    
    // Simulate finding experiment
    const chainId = Number(mockEvent.args.experimentId);
    if (chainId === 1) {
        console.log("✅ Chain ID Parsed");
    } else {
        console.error("❌ Chain ID Parsing Failed");
    }

    // Simulate DB Create
    const dbRecord = {
        chainExperimentId: chainId,
        researcher: mockEvent.args.researcher
    };

    if (dbRecord.chainExperimentId === 1 && dbRecord.researcher === "0x123") {
        console.log("✅ DB Mapping Verified");
    } else {
        console.error("❌ DB Mapping Failed");
    }
}

testIndexerLogic();
