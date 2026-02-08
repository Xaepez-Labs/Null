'use client';

import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { getBountiesAction } from '../actions/bountyActions';
import { Bounty } from '@prisma/client';
import { useWallet } from '@/lib/context/WalletContext';

export default function BountyBoard() {
  const { address, signer } = useWallet();
    const [bounties, setBounties] = useState<Bounty[]>([]);
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('0.1');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        getBountiesAction().then(res => {
            if (res.success && res.data) setBounties(res.data);
        });
    }, []);

    const createBounty = async () => {
        if (!description) return alert("Description required");
        if (!signer || !address) return alert("Connect Wallet");
        setLoading(true);
        try {
            if (signer) {
                const contractAddress = process.env.NEXT_PUBLIC_RESEARCH_BOUNTY_ADDRESS || ""; 
                const abi = [
                    "function createBounty(string) external payable"
                ];
                const contract = new ethers.Contract(contractAddress, abi, signer);
                
                const tx = await contract.createBounty(description, { value: ethers.parseEther(amount) });
                await tx.wait();
                
                alert("Bounty Created! Wait for indexer sync.");
                // Optimistic update or reload logic here
            }
        } catch (e: any) {
            alert("Error: " + e.message);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Research Bounties</h1>
                
                <div className="bg-white p-6 rounded-lg shadow mb-8">
                    <h2 className="text-xl font-semibold mb-4">Post a Bounty</h2>
                    <div className="flex gap-4">
                        <input 
                            type="text" 
                            className="flex-1 border p-2 rounded" 
                            placeholder="I want proof that..."
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                        />
                        <input 
                            type="number" 
                            className="w-32 border p-2 rounded" 
                            placeholder="ETH"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                        />
                        <button 
                            onClick={createBounty}
                            disabled={loading}
                            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
                        >
                            {loading ? "Posting..." : "Create"}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bounties.map(b => (
                        <div key={b.id} className="bg-white p-6 rounded-lg shadow relative">
                            {b.claimed && <div className="absolute top-2 right-2 bg-green-100 text-green-800 text-xs px-2 py-1 rounded">CLAIMED</div>}
                            <h3 className="text-lg font-medium mb-2">Bounty #{b.id}</h3>
                            <p className="text-gray-600 mb-4 h-20 overflow-y-auto">{b.description}</p>
                            <div className="flex justify-between items-center mt-4 pt-4 border-t">
                                <span className="text-2xl font-bold text-gray-900">{ethers.formatEther(b.amount)} ETH</span>
                                <span className="text-xs text-gray-500 font-mono">{b.creatorWallet.slice(0, 6)}...</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
