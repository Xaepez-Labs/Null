'use client';

import React, { useState, useEffect } from 'react';
import { getExperimentsAction } from '../actions/experimentActions';
import { searchExperimentsAction } from '../actions/searchActions';
import { ExperimentCard } from '@/components/ExperimentCard';
import { SearchBar } from '@/components/SearchBar';
import { ExperimentDTO } from '@/lib/types/dto';
import { User } from '@prisma/client';

export default function DashboardPage() {
  // ExperimentDTO might just be Experiment, but service returns Experiment & { researcher: User }
  // Let's refine the state type
  const [experiments, setExperiments] = useState<(ExperimentDTO & { researcher: User })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    const res = await getExperimentsAction();
    if (res.success && res.data) {
        setExperiments(res.data);
    } else {
        setError(res.error || "Failed to load");
    }
    setLoading(false);
  };

  const handleSearch = async (query: string, status: string) => {
    setLoading(true);
    const res = await searchExperimentsAction(query, status);
    if (res.success && res.data) {
        setExperiments(res.data);
    } else {
        setExperiments([]);
    }
    setLoading(false);
  };

  if (error) {
    return (
      <div className="min-h-screen p-8 text-center text-red-600">
        Error loading experiments: {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Experiment Dashboard</h1>
        
        <SearchBar onSearch={handleSearch} />

        {loading ? (
            <p className="text-center text-gray-500">Loading...</p>
        ) : experiments.length === 0 ? (
          <p className="text-gray-500 text-center">No experiments found.</p>
        ) : (
          <div className="grid gap-6">
            {experiments.map((exp) => (
              <ExperimentCard key={exp.id} experiment={exp} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
