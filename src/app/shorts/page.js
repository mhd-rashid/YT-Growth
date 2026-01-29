"use client";

import { useState } from 'react';
import ShortsPlayer from '@/components/ShortsPlayer';

export default function ShortsPage() {
  const [prompt, setPrompt] = useState("");
  const [visualMode, setVisualMode] = useState("unsplash"); // "veo", "unsplash", "imagen"
  const [script, setScript] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setError(null);
    setScript(null);

    try {
      const res = await fetch('/api/shorts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, visualMode })
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setScript(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 pb-20 max-w-4xl">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold gradient-text mb-2">AI Shorts Studio</h1>
        <p className="text-gray-400">Transform your ideas into viral shorts instantly.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Input Control Panel */}
        <div className="bg-[#1E293B] p-6 rounded-2xl border border-gray-700/50 shadow-xl">
          <label className="block text-sm font-bold text-gray-300 mb-2">What is your Short about?</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full p-4 rounded-xl bg-[#0F172A] border border-gray-700 text-white focus:outline-none focus:border-indigo-500 h-32 mb-6 resize-none"
            placeholder="e.g., A futuristic cyberpunk city explaining Bitcoin..."
          />

          <label className="block text-sm font-bold text-gray-300 mb-2">Visual Engine</label>
          <div className="grid grid-cols-3 gap-2 mb-6">
            <button
              onClick={() => setVisualMode("veo")}
              className={`p-3 rounded-xl border text-sm font-bold transition-all ${visualMode === 'veo'
                ? 'bg-purple-600 border-purple-400 text-white shadow-lg shadow-purple-900/30'
                : 'bg-[#0F172A] border-gray-700 text-gray-400 hover:border-gray-500'}`}
            >
              🎥 Veo AI <br /><span className="text-[10px] opacity-70 font-normal">Premium Video</span>
            </button>
            <button
              onClick={() => setVisualMode("imagen")}
              className={`p-3 rounded-xl border text-sm font-bold transition-all ${visualMode === 'imagen'
                ? 'bg-pink-600 border-pink-400 text-white shadow-lg shadow-pink-900/30'
                : 'bg-[#0F172A] border-gray-700 text-gray-400 hover:border-gray-500'}`}
            >
              🎨 Imagen 3 <br /><span className="text-[10px] opacity-70 font-normal">AI Art</span>
            </button>
            <button
              onClick={() => setVisualMode("unsplash")}
              className={`p-3 rounded-xl border text-sm font-bold transition-all ${visualMode === 'unsplash'
                ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-900/30'
                : 'bg-[#0F172A] border-gray-700 text-gray-400 hover:border-gray-500'}`}
            >
              📸 Unsplash <br /><span className="text-[10px] opacity-70 font-normal">Stock Photos</span>
            </button>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className={`w-full py-4 rounded-xl font-bold text-lg shadow-xl transition-all flex items-center justify-center gap-2 ${loading
              ? 'bg-gray-700 cursor-not-allowed text-gray-400'
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-900/20'
              }`}
          >
            {loading ? (
              <>
                <span className="animate-spin text-xl">⟳</span> Generating Magic...
              </>
            ) : (
              <>🚀 Generate Short</>
            )}
          </button>

          {error && (
            <div className="mt-4 p-3 bg-red-900/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
              {error}
            </div>
          )}
        </div>

        {/* Player / Preview Area */}
        <div className="flex justify-center">
          {script ? (
            <ShortsPlayer script={script} visualMode={visualMode} />
          ) : (
            <div className="aspect-[9/16] w-full max-w-[320px] bg-[#000] rounded-2xl border-4 border-[#333] flex flex-col items-center justify-center text-gray-600 p-8 text-center">
              <span className="text-4xl mb-4">📱</span>
              <p>Your AI Short will play here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
