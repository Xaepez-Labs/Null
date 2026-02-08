import { rateLimit } from '../lib/security/rateLimit';
import { ExperimentSchema } from '../lib/validation/schemas';

async function testSecurity() {
    console.log("Starting Security Logic Tests...");

    // 1. Validation Test
    const validExp = {
        hypothesis: "A very long detailed hypothesis that meets the minimum length requirement.",
        expectedOutcome: "Positive result expected.",
        sampleSize: "N=100",
        methodology: "Double blind randomized control trial with peer review steps.",
        researcherWallet: "0x1234567890123456789012345678901234567890"
    };
    
    const parsedValid = ExperimentSchema.safeParse(validExp);
    if (parsedValid.success) console.log("✅ Valid Input Passed");
    else console.error("❌ Valid Input Failed", parsedValid.error);

    const invalidExp = { ...validExp, researcherWallet: "bad-wallet" };
    const parsedInvalid = ExperimentSchema.safeParse(invalidExp);
    if (!parsedInvalid.success) console.log("✅ Invalid Input Caught");
    else console.error("❌ Invalid Input Passed");

    // 2. Rate Limit Test
    const key = "test-ip";
    if (rateLimit(key, 2, 1000)) console.log("✅ Request 1 Allowed");
    if (rateLimit(key, 2, 1000)) console.log("✅ Request 2 Allowed");
    if (!rateLimit(key, 2, 1000)) console.log("✅ Request 3 Blocked (Rate Limit)");
    else console.error("❌ Rate Limit Failed");
}

testSecurity();
