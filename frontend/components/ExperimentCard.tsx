import React from 'react';

type ExperimentCardProps = {
  experiment: {
    id: string;
    title: string;
    description?: string;
    status: string;
    resultPositive?: boolean | null;
    researcher: {
      walletAddress: string;
    };
  };
};

export const ExperimentCard: React.FC<ExperimentCardProps> = ({ experiment }) => {
  return (
    <div className="bg-white shadow rounded-lg p-6 mb-4 border border-gray-200">
      <div className="flex justify-between items-start">
        <div>
            <h3 className="text-lg font-medium text-gray-900">{experiment.title}</h3>
            {/* AI Analysis Badge (Optional for this component, but good for visibility) */}
            {/* The type needs to support aiAnalysis, but Prisma type has it now. */}
        </div>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          experiment.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' : 
          experiment.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {experiment.status}
        </span>
      </div>
      <p className="mt-2 text-sm text-gray-500">{experiment.description}</p>
      <div className="mt-4 flex justify-between items-center text-xs text-gray-400">
        <span>Researcher: <span className="font-mono">{experiment.researcher.walletAddress}</span></span>
        {experiment.status === 'COMPLETED' ? (
             <span className="text-green-600 font-bold">Reward: {experiment.resultPositive ? "1x" : "2x"} $NULL</span>
        ) : (
            <span className="text-gray-400">Potential Reward: {experiment.status === 'PENDING' ? "TBD" : "Calculating..."}</span>
        )}
      </div>
    </div>
  );
};
