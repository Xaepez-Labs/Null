'use client';

import React, { useEffect, useState } from 'react';
import { getProtocolStatsAction, getDailyActivityAction } from '../actions/analyticsActions';
import { StatsCard } from '@/components/StatsCard';
import { AnalyticsStatsDTO, ActivityDTO } from '@/lib/types/analytics';

export default function AnalyticsPage() {
    const [stats, setStats] = useState<AnalyticsStatsDTO | null>(null);
    const [activity, setActivity] = useState<ActivityDTO[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            const s = await getProtocolStatsAction();
            const a = await getDailyActivityAction();
            
            if (s.success) setStats(s.data);
            if (a.success) setActivity(a.data);
            setLoading(false);
        };
        load();
    }, []);

    if (loading) return <div className="p-8 text-center">Loading Analytics...</div>;

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Protocol Analytics</h1>
                
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <StatsCard title="Total Experiments" value={stats?.totalExperiments || 0} />
                    <StatsCard title="Null Results" value={stats?.totalNullResults || 0} subtext={`${stats?.nullResultRate.toFixed(1)}% Rate`} />
                    <StatsCard title="Scientists" value={stats?.totalUsers || 0} />
                    <StatsCard title="Peer Reviews" value={stats?.totalReviews || 0} />
                </div>

                {/* Activity Chart (Text Based for Prototype) */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Experiment Submission Activity (Last 7 Days)</h3>
                    <div className="flex items-end space-x-4 h-48">
                        {activity.map((day) => (
                            <div key={day.date} className="flex-1 flex flex-col items-center group">
                                <div 
                                    className="w-full bg-indigo-500 rounded-t-md transition-all duration-500" 
                                    style={{ height: `${Math.max(day.count * 20, 4)}px` }} // Scale factor
                                ></div>
                                <div className="mt-2 text-xs text-gray-500 transform -rotate-45 origin-top-left">{day.date.slice(5)}</div>
                                <div className="mb-1 text-xs font-bold opacity-0 group-hover:opacity-100">{day.count}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
