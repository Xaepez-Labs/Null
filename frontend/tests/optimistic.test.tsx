// Mock React useOptimistic logic
// This test simulates the reducer behavior of useOptimistic

type Vote = { id: string; proposalId: number; support: boolean };

function voteReducer(state: Vote[], newVote: Vote) {
    return [...state, newVote];
}

function testOptimisticLogic() {
    console.log("Starting Optimistic UI Verification...");
    
    const initialState: Vote[] = [{ id: '1', proposalId: 10, support: true }];
    const newVote: Vote = { id: 'temp-1', proposalId: 10, support: false };
    
    const nextState = voteReducer(initialState, newVote);
    
    if (nextState.length === 2 && nextState[1].id === 'temp-1') {
        console.log("✅ Optimistic Reducer Logic Verified");
    } else {
        console.error("❌ Optimistic Reducer Failed");
    }
}

testOptimisticLogic();
