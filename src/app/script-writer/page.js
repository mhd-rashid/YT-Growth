"use client";

import { useState } from "react";

export default function ScriptWriter() {
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("Professional");
  const [language, setLanguage] = useState("English");
  const [script, setScript] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!topic) return alert("Please enter a topic!");
    setLoading(true);
    setScript(null);

    try {
      // Re-using the optimize endpoint for simplicity
      // Mapping: title->topic, description->audience, tags->tone
      const res = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "script",
          title: topic,
          description: audience,
          tags: tone,
          language: language
        }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setScript(data);
    } catch (e) {
      alert("Script Generation Failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-in pb-20">
      <header className="mb-8">
        <h1 className="text-2xl font-bold gradient-text">AI Script Writer</h1>
        <p className="text-gray-400 text-sm">Generate viral-worthy scripts in seconds.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#1E293B] border border-gray-700/50 rounded-2xl p-6 space-y-4 shadow-xl">
            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">Video Topic</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#0F172A] border border-gray-700 text-white focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Ex: How to bake a cake..."
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-300 mb-2">Target Audience</label>
              <textarea
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#0F172A] border border-gray-700 text-white focus:outline-none focus:border-blue-500 transition-colors h-24 resize-none"
                placeholder="Ex: Beginners, Tech Enthusiasts..."
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Tone</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#0F172A] border border-gray-700 text-white focus:outline-none focus:border-blue-500 transition-colors text-sm"
                >
                  <option>Professional</option>
                  <option>Funny / Entertaining</option>
                  <option>Hype / Energetic</option>
                  <option>Storytelling</option>
                  <option>Educational</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#0F172A] border border-gray-700 text-white focus:outline-none focus:border-blue-500 transition-colors text-sm"
                >
                  <option>English</option>
                  <option>Malayalam</option>
                  <option>Hindi</option>
                  <option>Arabic</option>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className={`w-full py-3 rounded-xl font-bold shadow-lg transition-all flex justify-center items-center gap-2 ${loading
                ? "bg-gray-700 cursor-not-allowed text-gray-400"
                : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-purple-900/20"
                }`}
            >
              {loading ? "Writing Script..." : "✨ Generate Script"}
            </button>
          </div>
        </div>

        {/* Output Column */}
        <div className="lg:col-span-2">
          {script ? (
            <div className="bg-[#1E293B] border border-gray-700/50 rounded-2xl p-8 shadow-xl animate-in fade-in space-y-8">
              {/* Hook */}
              <div className="bg-red-500/10 border-l-4 border-red-500 p-4 rounded-r-lg">
                <h3 className="text-red-400 font-bold text-xs uppercase tracking-wider mb-2">The Hook (0-15s)</h3>
                <p className="text-gray-200 text-lg font-medium leading-relaxed">{script.hook}</p>
              </div>

              {/* Intro */}
              <div>
                <h3 className="text-blue-400 font-bold text-xs uppercase tracking-wider mb-2">Intro</h3>
                <p className="text-gray-300 leading-relaxed">{script.intro}</p>
              </div>

              {/* Sections */}
              <div className="space-y-6">
                {script.sections.map((sec, i) => (
                  <div key={i} className="bg-[#0F172A] rounded-xl p-6 border border-gray-700/50">
                    <h4 className="text-purple-400 font-bold mb-3 text-lg">{i + 1}. {sec.title}</h4>
                    <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{sec.content}</p>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <div className="bg-green-500/10 border-l-4 border-green-500 p-4 rounded-r-lg">
                <h3 className="text-green-400 font-bold text-xs uppercase tracking-wider mb-2">Call To Action</h3>
                <p className="text-gray-200 font-medium">{script.cta}</p>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-gray-700 rounded-2xl p-10 min-h-[400px]">
              <span className="text-4xl mb-4">📝</span>
              <p>Ready to write? Enter your topic on the left.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
