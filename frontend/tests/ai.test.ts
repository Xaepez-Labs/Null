import { AnalysisService } from '../lib/ai/analysisService';

async function testAI() {
    console.log("Starting AI Logic Verification...");
    
    // 1. Normal
    const res1 = await AnalysisService.analyzeHypothesis("Quantum entanglement in biology", "Long methodology...");
    if (res1.noveltyScore > 0 && res1.methodologyRating) {
        console.log("✅ Standard Analysis Verified");
    } else {
        console.error("❌ Standard Analysis Failed");
    }

    // 2. Flagged
    const res2 = await AnalysisService.analyzeHypothesis("Perpetual Motion Machine", "Short");
    if (res2.flags.length > 0) {
        console.log("✅ Safety Flag Verified");
    } else {
        console.error("❌ Safety Flag Failed");
    }
}

testAI();
