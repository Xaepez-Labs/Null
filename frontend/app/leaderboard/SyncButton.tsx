'use client';

import { syncScienceScoreAction } from '../actions/experimentActions';

export default function SyncButton() {
  const handleSync = async () => {
     // In a real app, this would use the connected wallet
     const demoWallet = "0x789"; 
     await syncScienceScoreAction(demoWallet);
     alert("Synced score for " + demoWallet);
  };

  return (
    <button 
      onClick={handleSync}
      className="bg-indigo-600 text-white px-4 py-2 rounded text-sm hover:bg-indigo-700"
    >
      Simulate Sync (0x789)
    </button>
  );
}
