'use client';

import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { getProposalsAction, createProposalAction } from '../actions/governanceActions';
import { Proposal, Vote } from '@prisma/client';
import { useWallet } from '@/lib/context/WalletContext';
import VotingButtons from '@/components/VotingButtons';

export default function GovernancePage() {
  const { address, signer } = useWallet();
  // Proposal usually includes votes in the fetch, so we type it as Proposal & { votes: Vote[] }
  const [proposals, setProposals] = useState<(Proposal & { votes: Vote[] })[]>([]);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getProposalsAction().then(res => {
        if(res.success && res.data) setProposals(res.data);
    });
  }, []);

  const handleCreate = async () => {
    if (!description) return alert("Enter description");
    if (!signer || !address) return alert("Connect Wallet");
    setLoading(true);
    try {
        if (signer) {
            const contractAddress = process.env.NEXT_PUBLIC_SCIENCE_DAO_ADDRESS || ""; 
            const abi = [
                "function createProposal(string) external",
                "event ProposalCreated(uint256 indexed id, address indexed proposer, string description)"
            ];
            const contract = new ethers.Contract(contractAddress, abi, signer);
            
            const tx = await contract.createProposal(description);
            const receipt = await tx.wait();
            
            // Parse event to get ID
            let proposalId = 0;
            for (const log of receipt.logs) {
                try {
                    const parsed = contract.interface.parseLog(log);
                    if (parsed && parsed.name === "ProposalCreated") {
                        proposalId = Number(parsed.args.id);
                        break;
                    }
                } catch {}
            }
            
            if (proposalId > 0) {
                await createProposalAction(proposalId, address, description);
                alert("Proposal Created!");
                window.location.reload();
            }
        }
    } catch (e: any) {
        alert("Error: " + e.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Reputation DAO</h1>
        
        <div className="bg-white p-6 rounded-lg shadow mb-8">
            <h2 className="text-xl font-semibold mb-4">Create Proposal</h2>
            <textarea 
                className="w-full border p-2 rounded mb-4" 
                placeholder="Description..."
                value={description}
                onChange={e => setDescription(e.target.value)}
            />
            <button 
                onClick={handleCreate}
                disabled={loading}
                className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
                {loading ? "Creating..." : "Submit Proposal"}
            </button>
        </div>

        <div className="space-y-6">
            {proposals.map(p => (
                <div key={p.id} className="bg-white p-6 rounded-lg shadow">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-lg font-medium">#{p.id}: {p.description}</h3>
                            <p className="text-sm text-gray-500">Proposer: {p.proposerWallet}</p>
                        </div>
                        <VotingButtons proposal={p} />
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}
