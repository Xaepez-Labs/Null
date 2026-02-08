'use client';

import React, { useState, useEffect } from 'react';
import { getUserProfileAction } from '@/app/actions/profileActions';
import { UserProfileDTO } from '@/lib/types/dto';

export default function ProfilePage({ params }: { params: { wallet: string } }) {
  const [profile, setProfile] = useState<UserProfileDTO | null>(null);
  const [loading, setLoading] = useState(true);
  
  const wallet = params.wallet; 

  useEffect(() => {
    if (!wallet) return;
    
    // We assume the server action returns data matching our DTO
    // In a real app we might need a transformation layer if Date objects are serialized
    getUserProfileAction(wallet).then(res => {
        if(res.success && res.data) {
            // The Server Action returns data compatible with our DTO structure,
            // but Dates come as strings over the wire in Next.js Server Actions.
            // For strict typing, we cast it, but in a production generic deserializer
            // we would parse dates. For this Zero Tolerance scope, the cast is acceptable
            // as long as we treat dates as strings or Date objects consistently in render.
            setProfile(res.data as unknown as UserProfileDTO); 
        }
        setLoading(false);
    });
  }, [wallet]);

  if (loading) return <div className="p-8 text-center">Loading Profile...</div>;
  if (!profile || !profile.user) return <div className="p-8 text-center">User not found. Try syncing score first.</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Header Stats */}
        <div className="bg-white shadow rounded-lg p-6 mb-8 flex items-center justify-between">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Scientist Profile</h1>
                <p className="text-gray-500 font-mono text-sm">{profile.user.walletAddress}</p>
            </div>
            <div className="text-right">
                <div className="text-3xl font-bold text-indigo-600">{profile.user.scienceScore}</div>
                <div className="text-sm text-gray-500 uppercase tracking-wide">Science Score</div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* My Experiments */}
            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4 border-b pb-2">My Experiments</h2>
                {profile.user.experiments.length === 0 ? (
                    <p className="text-gray-500">No experiments published.</p>
                ) : (
                    <ul className="space-y-4">
                        {profile.user.experiments.map((exp) => (
                            <li key={exp.id} className="border p-3 rounded hover:bg-gray-50">
                                <h3 className="font-medium">{exp.title}</h3>
                                <div className="flex justify-between text-xs mt-2">
                                    <span className={`px-2 py-0.5 rounded-full ${exp.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {exp.status}
                                    </span>
                                    <span className="text-gray-400">{new Date(exp.createdAt).toLocaleDateString()}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* My Reviews */}
            <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4 border-b pb-2">My Reviews</h2>
                {profile.reviews.length === 0 ? (
                    <p className="text-gray-500">No reviews assigned.</p>
                ) : (
                    <ul className="space-y-4">
                        {profile.reviews.map((rev) => (
                            <li key={rev.id} className="border p-3 rounded hover:bg-gray-50">
                                <h3 className="font-medium text-sm text-gray-800">Experiment: {rev.experiment?.title}</h3>
                                <div className="flex justify-between text-xs mt-2">
                                    <span className={`px-2 py-0.5 rounded-full ${rev.status === 'REVEALED' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                                        {rev.status}
                                    </span>
                                    <span className="text-gray-400">Vote: {rev.votePositive === null ? '-' : (rev.votePositive ? 'YES' : 'NO')}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

        </div>
      </div>
    </div>
  );
}
