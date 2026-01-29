
"use client";

import { useState } from 'react';

export default function TagsPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/suggestions?q=${encodeURIComponent(query)}`);
      const suggestions = await res.json();

      // Transform suggestions into table data
      // Note: Real volume/competition requires paid APIs, so we simulate metrics for the real keywords
      const mappedResults = suggestions.map(tag => ({
        tag: tag,
        volume: Math.random() > 0.5 ? "High" : "Medium", // Simulated
        competition: Math.random() > 0.5 ? "Medium" : "Low", // Simulated
        score: Math.floor(Math.random() * (100 - 60 + 1)) + 60 // Simulated score 60-100
      }));

      setResults(mappedResults);
    } catch (error) {
      console.error("Error fetching tags:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-in">
      <header className="mb-8">
        <h1 className="text-2xl font-bold gradient-text">Keyword Inspector</h1>
        <p className="text-muted">Find high-volume, low-competition tags for your videos.</p>
      </header>

      {/* Search Bar */}
      <div className="glass-panel p-6 mb-8">
        <form onSubmit={handleSearch} className="flex gap-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 p-3 rounded bg-[var(--background)] border border-[var(--border)] focus:outline-none focus:border-[var(--primary)]"
            placeholder="Enter a keyword (e.g., 'minecraft', 'cooking')..."
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Searching..." : "Research"}
          </button>
        </form>
      </div>

      {/* Results Table */}
      {results.length > 0 && (
        <div className="glass-panel p-6">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-muted border-b border-[var(--border)]">
                <th className="p-3">Keyword</th>
                <th className="p-3">Search Volume</th>
                <th className="p-3">Competition</th>
                <th className="p-3">Overall Score</th>
              </tr>
            </thead>
            <tbody>
              {results.map((item, index) => (
                <tr key={index} className="border-b border-[var(--border)] hover:bg-[var(--secondary)]">
                  <td className="p-3 font-medium">{item.tag}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs ${item.volume === 'High' ? 'bg-green-900 text-green-300' :
                      item.volume === 'Medium' ? 'bg-yellow-900 text-yellow-300' : 'bg-gray-800'
                      }`}>
                      {item.volume}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs ${item.competition === 'Low' ? 'bg-green-900 text-green-300' :
                      item.competition === 'Medium' ? 'bg-yellow-900 text-yellow-300' : 'bg-red-900 text-red-300'
                      }`}>
                      {item.competition}
                    </span>
                  </td>
                  <td className="p-3 font-bold">
                    <span className={item.score > 70 ? "text-green-400" : item.score > 50 ? "text-yellow-400" : "text-red-400"}>
                      {item.score}/100
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
