'use client';

import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { getPendingReviewsAction, simulateReviewerAssignmentAction } from '../actions/experimentActions';
import { ReviewWithExperiment } from '@/lib/types/dto';
import { AIAnalysisResult } from '@/lib/ai/analysisService';
import { useWallet } from '@/lib/context/WalletContext';

export default function ReviewDashboard() {
  const { address, signer } = useWallet();
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [reviews, setReviews] = useState<ReviewWithExperiment[]>([]);

  const [vote, setVote] = useState<boolean | null>(null);
  const [salt, setSalt] = useState('');
  const [commitHash, setCommitHash] = useState('');

  // Fetch reviews on load
  useEffect(() => {
    if (!address) return;
    
    getPendingReviewsAction(address).then(res => {
        if (res.success && res.data) setReviews(res.data);
    });
  }, [address]);

  // Demo helper to populate DB
  const simulateAssignment = async () => {
    if (!address) return alert("Connect wallet");
    
    // 1. Database Assignment
    await simulateReviewerAssignmentAction("1", address);
    
    // 2. Refresh List
    const res = await getPendingReviewsAction(address);
    if (res.success && res.data) setReviews(res.data);
    
    alert(`Database Updated for ${address}. \nNOTE: For on-chain voting to work, the Owner must call selectReviewers on the contract.`);
  };

  const generateVoteHash = async (experimentId: string) => {
    if (vote === null || !salt) {
      alert("Select vote and enter salt");
      return;
    }
    
    if (!address) {
        alert("Wallet not connected");
        return;
    }

    // Hash = keccak256(abi.encodePacked(experimentId, decision, salt, reviewerAddress))
    // We use ethers.solidityPackedKeccak256 to match Solidity's abi.encodePacked
    try {
        const hash = ethers.solidityPackedKeccak256(
            ["uint256", "bool", "string", "address"],
            [experimentId, vote, salt, address]
        );
        setCommitHash(hash);
        console.log("Generated Hash:", hash);
    } catch (e: any) {
        console.error("Hashing error:", e);
        alert("Hashing failed: " + e.message);
    }
  };

  const submitCommit = async (experimentId: string) => {
    if (!commitHash) {
       alert("Generate hash first");
       return;
    }
    
    // Blockchain interaction
    if (typeof window.ethereum !== 'undefined') {
        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contractAddress = "0xPeerReviewAddress"; // Replace with env var
            const abi = ["function commitReview(uint256, bytes32) external"];
            const contract = new ethers.Contract(contractAddress, abi, signer);
            
            const tx = await contract.commitReview(experimentId, commitHash);
            await tx.wait();
            alert("Vote Committed on-chain!");
        } catch (e: any) {
            console.error(e);
            alert("Error: " + e.message);
        }
    } else {
        alert("Simulating Commit: " + commitHash);
    }
  };

  const submitReveal = async (experimentId: string) => {
     if (typeof window.ethereum !== 'undefined') {
        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contractAddress = "0xPeerReviewAddress";
            const abi = ["function revealReview(uint256, bool, string) external"];
            const contract = new ethers.Contract(contractAddress, abi, signer);
            
            const tx = await contract.revealReview(experimentId, vote, salt);
            await tx.wait();
            alert("Vote Revealed! Consensus updated.");
        } catch (e: any) {
             alert("Error: " + e.message);
        }
     } else {
        alert(`Simulating Reveal: Vote=${vote}, Salt=${salt}`);
     }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Peer Review Dashboard</h1>
        
        <button onClick={simulateAssignment} className="mb-4 text-xs bg-gray-200 px-2 py-1 rounded hover:bg-gray-300">
            [Demo] Simulate Assignment for 0x789
        </button>

        <div className="bg-white shadow rounded-lg p-6">
           <h2 className="text-xl font-semibold mb-4">Pending Reviews for {userWallet}</h2>
           
           {reviews.length === 0 && <p className="text-gray-500">No pending reviews found.</p>}

           {reviews.map(rev => (
             <div key={rev.id} className="border-b pb-4 mb-4">
                <h3 className="text-lg font-medium">{rev.experiment?.title || "Experiment #" + rev.experimentId}</h3>
                <p className="text-gray-600 mb-2">{rev.experiment.description}</p>
                 
                 {/* AI Analysis Section */}
                 {rev.experiment.aiAnalysis && (
                    <div className="mb-4 bg-gray-100 p-3 rounded text-sm">
                        <span className="font-bold text-gray-700">🤖 AI Assistant:</span>
                        <p className="mt-1 text-gray-600 italic">
                            {(JSON.parse(rev.experiment.aiAnalysis) as AIAnalysisResult).summary}
                        </p>
                    </div>
                 )}

                <div className="bg-blue-50 p-4 rounded-md">
                   <h4 className="font-medium text-sm text-blue-800 mb-2">Cast Your Vote</h4>
                   
                   <div className="flex gap-4 mb-4">
                      <button 
                        onClick={() => setVote(true)}
                        className={`px-4 py-2 rounded ${vote === true ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
                      >
                        Approve
                      </button>
                      <button 
                        onClick={() => setVote(false)}
                        className={`px-4 py-2 rounded ${vote === false ? 'bg-red-600 text-white' : 'bg-gray-200'}`}
                      >
                        Reject
                      </button>
                   </div>
                   
                   <div className="mb-4">
                      <label className="block text-xs font-medium text-gray-700">Salt (Secret)</label>
                      <input 
                        type="text" 
                        value={salt} 
                        onChange={(e) => setSalt(e.target.value)}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-2"
                        placeholder="Random string to hide vote"
                      />
                   </div>

                   <div className="flex gap-2">
                       <button onClick={() => generateVoteHash(rev.experiment.chainExperimentId || rev.experimentId)} className="text-indigo-600 text-sm font-medium hover:underline">
                          1. Generate Hash
                       </button>
                       <span className="text-gray-300">|</span>
                       <button onClick={() => submitCommit(rev.experiment.chainExperimentId || rev.experimentId)} className="text-indigo-600 text-sm font-medium hover:underline">
                          2. Commit Vote (On-Chain)
                       </button>
                       <span className="text-gray-300">|</span>
                       <button onClick={() => submitReveal(rev.experiment.id)} className="text-indigo-600 text-sm font-medium hover:underline">
                          3. Reveal Vote (After Delay)
                       </button>
                   </div>
                   {commitHash && <p className="text-xs font-mono mt-2 break-all text-gray-500">Hash: {commitHash}</p>}
                </div>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
}
