import React from 'react';

type StatsCardProps = {
    title: string;
    value: string | number;
    subtext?: string;
};

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, subtext }) => {
    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">{title}</h3>
            <div className="mt-2 text-3xl font-bold text-gray-900">{value}</div>
            {subtext && <div className="mt-1 text-sm text-green-600">{subtext}</div>}
        </div>
    );
};
