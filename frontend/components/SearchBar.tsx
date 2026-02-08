'use client';

import React from 'react';

type SearchBarProps = {
  onSearch: (query: string, status: string) => void;
};

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  const [query, setQuery] = React.useState('');
  const [status, setStatus] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query, status);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded-lg shadow mb-6 flex gap-4 items-center">
      <div className="flex-1">
        <input
            type="text"
            placeholder="Search experiments..."
            className="w-full border-gray-300 rounded-md shadow-sm border p-2"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div>
        <select 
            className="border-gray-300 rounded-md shadow-sm border p-2"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
        >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="COMPLETED">Completed</option>
            <option value="FAILED">Failed</option>
        </select>
      </div>
      <button 
        type="submit"
        className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
      >
        Search
      </button>
    </form>
  );
};
