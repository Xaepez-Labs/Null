import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center">
      <h1 className="text-5xl font-bold text-gray-900 mb-4">Null Protocol</h1>
      <p className="text-xl text-gray-600 mb-8">Decentralized Science for Negative Results</p>
      
      <div className="flex gap-4">
        <Link 
          href="/submit" 
          className="px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium"
        >
          Submit Hypothesis
        </Link>
        <Link 
          href="/dashboard" 
          className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 font-medium"
        >
          View Dashboard
        </Link>
        <Link 
          href="/review" 
          className="px-6 py-3 bg-purple-50 border border-purple-200 text-purple-700 rounded-md hover:bg-purple-100 font-medium"
        >
          Peer Review
        </Link>
        <Link 
          href="/leaderboard" 
          className="px-6 py-3 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-md hover:bg-yellow-100 font-medium"
        >
          Leaderboard
        </Link>
        <Link 
          href="/admin" 
          className="px-6 py-3 bg-red-50 border border-red-200 text-red-700 rounded-md hover:bg-red-100 font-medium"
        >
          Admin
        </Link>
        <Link 
          href="/profile/0x789" 
          className="px-6 py-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-md hover:bg-blue-100 font-medium"
        >
          My Profile
        </Link>
        <Link 
          href="/governance" 
          className="px-6 py-3 bg-green-50 border border-green-200 text-green-700 rounded-md hover:bg-green-100 font-medium"
        >
          Governance
        </Link>
        <Link 
          href="/analytics" 
          className="px-6 py-3 bg-gray-50 border border-gray-200 text-gray-700 rounded-md hover:bg-gray-100 font-medium"
        >
          Analytics
        </Link>
        <Link 
          href="/bounties" 
          className="px-6 py-3 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-md hover:bg-indigo-100 font-medium"
        >
          Bounties
        </Link>
      </div>
    </div>
  );
}
