'use client';

import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { getExperimentsNeedingReviewAction, getReviewerCandidatesAction } from '../actions/adminActions';
import { simulateReviewerAssignmentAction } from '../actions/experimentActions';
import { Experiment, User } from '@prisma/client';

export default function AdminPage() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [candidates, setCandidates] = useState<User[]>([]);
  const [selectedExp, setSelectedExp] = useState<string | null>(null);
  const [selectedReviewers, setSelectedReviewers] = useState<string[]>([]);
  const [indexing, setIndexing] = useState(false);

  const runIndexer = async () => {
      setIndexing(true);
      try {
          const res = await fetch('/api/indexer', {
              method: 'POST',
              body: JSON.stringify({ rpcUrl: "http://127.0.0.1:8545" }) // Default local
          });
          const data = await res.json();
          if (data.error) alert("Indexing Error: " + data.error);
          else alert(`Indexed ${data.count} events.`);
      } catch (e: any) {
          alert("Network Error: " + e.message);
      }
      setIndexing(false);
  };
  
  useEffect(() => {
    getExperimentsNeedingReviewAction().then(res => {
        if(res.success && res.data) setExperiments(res.data);
    });
  }, []);

  const handleSelectExp = async (expId: string, researcherId: string) => {
    setSelectedExp(expId);
    setSelectedReviewers([]);
    const res = await getReviewerCandidatesAction(researcherId);
    if (res.success && res.data) setCandidates(res.data);
  };

  const toggleReviewer = (address: string) => {
    if (selectedReviewers.includes(address)) {
        setSelectedReviewers(selectedReviewers.filter(a => a !== address));
    } else {
        if (selectedReviewers.length < 3) {
            setSelectedReviewers([...selectedReviewers, address]);
        }
    }
  };

  const submitAssignments = async (chainExperimentId: number | null) => {
    if (selectedReviewers.length < 3) {
        alert("Select 3 reviewers");
        return;
    }
    
    if (chainExperimentId === null) {
        alert("This experiment has no Chain ID (likely a demo entry). Cannot assign on-chain.");
        return;
    }

    try {
        if (typeof window.ethereum !== 'undefined') {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            // In Next.js, env vars starting with NEXT_PUBLIC_ are available on client
            const contractAddress = process.env.NEXT_PUBLIC_PEER_REVIEW_ADDRESS || "0x0000000000000000000000000000000000000000"; 
            const abi = ["function selectReviewers(uint256, address[]) external returns (address[])"];
            const contract = new ethers.Contract(contractAddress, abi, signer);
            
            // On-Chain Call
            const tx = await contract.selectReviewers(chainExperimentId, selectedReviewers);
            await tx.wait();
            
            // Off-Chain Sync (Simulated Indexing)
            for (const reviewer of selectedReviewers) {
                // In a real app we'd map DB IDs, here we just simulate for the demo wallet if matched
                if (selectedExp) {
                    await simulateReviewerAssignmentAction(selectedExp, reviewer);
                }
            }
            
            alert("Success! Reviewers assigned on-chain and DB updated.");
            
        } else {
            alert("No wallet found. Simulating DB update only.");
            if (selectedExp) {
                for (const reviewer of selectedReviewers) {
                    await simulateReviewerAssignmentAction(selectedExp, reviewer);
                }
            }
        }
    } catch (e: any) {
        console.error(e);
        alert("Error: " + e.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <button 
                onClick={runIndexer}
                disabled={indexing}
                className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700 text-sm"
            >
                {indexing ? "Syncing..." : "Run Event Indexer"}
            </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left: Experiments */}
            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Pending Assignment</h2>
                {experiments.length === 0 && <p className="text-gray-500">No experiments pending.</p>}
                
                {experiments.map(exp => (
                    <div 
                        key={exp.id} 
                        onClick={() => handleSelectExp(exp.id, exp.researcherId)}
                        className={`p-4 border rounded mb-2 cursor-pointer ${selectedExp === exp.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'}`}
                    >
                        <h3 className="font-medium">{exp.title}</h3>
                        <p className="text-sm text-gray-500">Chain ID: {exp.chainExperimentId ?? "N/A"}</p>
                    </div>
                ))}
            </div>

            {/* Right: Reviewer Selection */}
            <div className="bg-white shadow rounded-lg p-6">
                 <h2 className="text-xl font-semibold mb-4">Select Reviewers (3 Required)</h2>
                 
                 {!selectedExp && <p className="text-gray-500">Select an experiment first.</p>}
                 
                 {selectedExp && (
                    <>
                        <div className="mb-4">
                            {candidates.length === 0 && <p>No candidates found.</p>}
                            {candidates.map(user => (
                                <div key={user.id} className="flex items-center mb-2">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedReviewers.includes(user.walletAddress)}
                                        onChange={() => toggleReviewer(user.walletAddress)}
                                        disabled={!selectedReviewers.includes(user.walletAddress) && selectedReviewers.length >= 3}
                                        className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                    />
                                    <span className="ml-2 text-sm font-mono">{user.walletAddress}</span>
                                    <span className="ml-2 text-xs text-gray-400">(Score: {user.scienceScore})</span>
                                </div>
                            ))}
                        </div>
                        
                        <button 
                            onClick={() => {
                                const exp = experiments.find(e => e.id === selectedExp);
                                submitAssignments(exp?.chainExperimentId ?? null);
                            }}
                            disabled={selectedReviewers.length !== 3}
                            className={`w-full py-2 px-4 rounded text-white font-medium ${selectedReviewers.length === 3 ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-gray-400 cursor-not-allowed'}`}
                        >
                            Assign Reviewers On-Chain
                        </button>
                    </>
                 )}
            </div>
        </div>
      </div>
    </div>
  );
}
