'use client';

import React, { useState } from 'react';
import { ethers } from 'ethers';
import { submitExperimentAction } from '../actions/experimentActions';
import { useWallet } from '@/lib/context/WalletContext';

export default function SubmitPage() {
  const { address, signer } = useWallet();
  const [formData, setFormData] = useState({
    hypothesis: '',
    expectedOutcome: '',
    sampleSize: '',
    methodology: ''
  });
  const [commitHash, setCommitHash] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const generateHash = async () => {
    // Concatenate all fields to create a unique string for the experiment
    const dataString = JSON.stringify(formData);
    
    // Hash using SHA-256 (via ethers or crypto API)
    // Here we use ethers keccak256 for Solidity compatibility
    // We encode the string to bytes first
    const bytes = ethers.toUtf8Bytes(dataString);
    const hash = ethers.keccak256(bytes);
    
    setCommitHash(hash);
    console.log("Generated Hash:", hash);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commitHash) {
      alert("Please generate a hash first!");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      let chainId = "";

      if (!signer || !address) {
          alert("Connect wallet first");
          return;
      }

      // 1. Submit to Blockchain
      if (signer) {
        // Contract Address from Env
        const contractAddress = process.env.NEXT_PUBLIC_NULL_PROTOCOL_ADDRESS || "0x0000000000000000000000000000000000000000"; 
        // minimal ABI for registerHypothesis and Event
        const abi = [
          "function registerHypothesis(bytes32 _hash) external payable",
          "event HypothesisRegistered(uint256 indexed experimentId, address indexed researcher, bytes32 commitHash)"
        ];
        
        const contract = new ethers.Contract(contractAddress, abi, signer);
        
        // 0.1 ETH deposit required
        const tx = await contract.registerHypothesis(commitHash, { value: ethers.parseEther("0.1") });
        const receipt = await tx.wait();

        // Parse logs to find experimentId
        for (const log of receipt.logs) {
            try {
                const parsed = contract.interface.parseLog(log);
                if (parsed && parsed.name === "HypothesisRegistered") {
                    chainId = parsed.args.experimentId.toString();
                    console.log("On-Chain Experiment ID:", chainId);
                    break;
                }
            } catch (e) {
                // Ignore parsing errors for other events
            }
        }
      }
      
      // 2. Submit to Database via Server Action
      const formPayload = new FormData();
      formPayload.append('researcherWallet', address);

      if (chainId) formPayload.append('chainExperimentId', chainId);
      formPayload.append('hypothesis', formData.hypothesis);
      formPayload.append('expectedOutcome', formData.expectedOutcome);
      formPayload.append('sampleSize', formData.sampleSize);
      formPayload.append('methodology', formData.methodology);
      
      const result = await submitExperimentAction(formPayload);
      
      if (result.success) {
         const cid = result.data?.ipfsCid || "N/A";
         alert(`Success! Experiment registered.\nBlockchain Hash: ${commitHash}\nIPFS CID: ${cid}\nDatabase ID: ${result.data?.id}`);
         // Reset form
         setFormData({
            hypothesis: '',
            expectedOutcome: '',
            sampleSize: '',
            methodology: ''
         });
         setCommitHash(null);
      } else {
        // Display validation errors if any
        alert(`Submission Failed: ${result.error}`);
      }
    } catch (err: any) {
        alert("An unexpected error occurred: " + err.message);
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">
            Register New Hypothesis
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="hypothesis" className="block text-sm font-medium text-gray-700">
                Hypothesis
              </label>
              <textarea
                name="hypothesis"
                id="hypothesis"
                rows={3}
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                placeholder="Null Protocol incentivizes negative results..."
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="expectedOutcome" className="block text-sm font-medium text-gray-700">
                Expected Outcome
              </label>
              <textarea
                name="expectedOutcome"
                id="expectedOutcome"
                rows={2}
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                placeholder="We expect to observe..."
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="sampleSize" className="block text-sm font-medium text-gray-700">
                Sample Size / Methodology Stats
              </label>
              <input
                type="text"
                name="sampleSize"
                id="sampleSize"
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                placeholder="N=1000, Randomized Double-Blind"
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="methodology" className="block text-sm font-medium text-gray-700">
                Detailed Methodology (or IPFS Link)
              </label>
              <textarea
                name="methodology"
                id="methodology"
                rows={4}
                required
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                placeholder="Steps taken to ensure rigorous testing..."
                onChange={handleChange}
              />
            </div>

            <div className="flex flex-col gap-4">
              <button
                type="button"
                onClick={generateHash}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Generate Commit Hash
              </button>

              {commitHash && (
                <div className="p-3 bg-gray-100 rounded text-xs font-mono break-all text-gray-600">
                  {commitHash}
                </div>
              )}

              <button
                type="submit"
                disabled={!commitHash}
                className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                  commitHash 
                    ? 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500' 
                    : 'bg-gray-400 cursor-not-allowed'
                } focus:outline-none focus:ring-2 focus:ring-offset-2`}
              >
                Submit to Blockchain
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
