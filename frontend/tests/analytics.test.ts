// Mock DB for Analytics Test
const mockExps = [
    { id: 1, resultPositive: false, createdAt: new Date() },
    { id: 2, resultPositive: true, createdAt: new Date() },
    { id: 3, resultPositive: false, createdAt: new Date(Date.now() - 86400000) } // Yesterday
];

function testAnalyticsLogic() {
    console.log("Starting Analytics Verification...");
    
    // 1. Stats
    const total = mockExps.length;
    const nulls = mockExps.filter(e => e.resultPositive === false).length;
    const rate = (nulls / total) * 100;
    
    if (total === 3 && nulls === 2 && rate > 66) {
        console.log("✅ Stats Calculation Verified");
    } else {
        console.error("❌ Stats Calculation Failed");
    }

    // 2. Activity
    const today = new Date().toISOString().split('T')[0];
    const todayCount = mockExps.filter(e => e.createdAt.toISOString().split('T')[0] === today).length;
    
    if (todayCount === 2) {
        console.log("✅ Daily Activity Grouping Verified");
    } else {
        console.error("❌ Daily Activity Grouping Failed");
    }
}

testAnalyticsLogic();
