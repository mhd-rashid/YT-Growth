
"use client";

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSession } from "next-auth/react";
import SeoScoreCard from '@/components/SeoScoreCard';
import { analyzeSeo } from '@/lib/youtube'; // SEO Logic updated for Unicode

// Component wrapper for Suspense boundary (required for useSearchParams)
function SeoStudioContent() {
  const searchParams = useSearchParams();
  const { data: session } = useSession();

  const [videoId, setVideoId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  // Tag State: Array of objects { text: string, score?: number } for richer UI
  // Note: API expects strings, so we'll strip metadata when sending.
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [error, setError] = useState(null);

  const [currentTitleScore, setCurrentTitleScore] = useState(null);
  const [currentDescScore, setCurrentDescScore] = useState(null);

  // YouTube counts length of tags joined by commas
  const currentCharCount = tags.map(t => t.text).join(",").length;

  const [analysis, setAnalysis] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);

  // Initialize from URL params if available
  useEffect(() => {
    const paramVideoId = searchParams.get('videoId');
    const paramTitle = searchParams.get('title');
    const paramDesc = searchParams.get('description');
    const paramTags = searchParams.get('tags');

    if (paramVideoId) setVideoId(paramVideoId);
    if (paramTitle) setTitle(decodeURIComponent(paramTitle));
    if (paramDesc) setDescription(decodeURIComponent(paramDesc));
    if (paramTags) {
      const rawTags = decodeURIComponent(paramTags).split(",").map(t => t.trim()).filter(Boolean);
      // Initial tags don't have scores unless we analyze them, for now just text
      let parsedTags = rawTags.map(t => ({ text: t, score: null }));

      // Self-Healing: Ensure Top 3 tags contain the Title Keyword
      // If we have a title, find a matching tag and move it to index 0
      if (paramTitle) {
        const decodedTitle = decodeURIComponent(paramTitle).toLowerCase();
        const matchIndex = parsedTags.findIndex(t => decodedTitle.includes(t.text.toLowerCase()));

        if (matchIndex > 0) { // If match exists but not at top
          const match = parsedTags[matchIndex];
          parsedTags.splice(matchIndex, 1);
          parsedTags.unshift(match);
        } else if (matchIndex === -1) {
          // Support Unicode (Malayalam, etc) by using property escapes including Marks
          const words = text.split(/\s+/).map(w => w.replace(/[^\p{L}\p{N}\p{M}]/gu, '')).filter(w => w.length > 3);
          if (words.length > 0) {
            const bestKeyword = words.reduce((a, b) => a.length >= b.length ? a : b, "");
            parsedTags.unshift({ text: bestKeyword, score: 99 });
          }
        }
      }

      setTags(parsedTags);
    }
  }, [searchParams]);

  // Real-time analysis
  useEffect(() => {
    // Extract simple string array for analysis
    const simpleTags = tags.map(t => t.text);
    const result = analyzeSeo(title, description, simpleTags);
    setAnalysis(result);

    // Update inline scores based on local heuristics (scaled to 100)
    // Title & Desc are out of 40 in local analysis
    if (result.subScores) {
      // Scale 0-35 to 0-100
      setCurrentTitleScore(Math.round((result.subScores.title / 35) * 100));
      // Scale 0-35 to 0-100
      setCurrentDescScore(Math.round((result.subScores.description / 35) * 100));
    }
  }, [title, description, tags]);

  const handleOptimize = async () => {
    if (!title) return alert("Please enter a title first!");

    setLoading(true);
    setAiResult(null);

    const simpleTags = tags.map(t => t.text).join(", ");

    try {
      const res = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, tags: simpleTags })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setAiResult(data);

      if (data.current_title_score) setCurrentTitleScore(data.current_title_score);
      if (data.current_description_score) setCurrentDescScore(data.current_description_score);

      // Update existing tags with scores if returned
      if (data.rated_existing_tags) {
        setTags(prevTags => prevTags.map(t => {
          const rated = data.rated_existing_tags.find(r => r.tag.toLowerCase() === t.text.toLowerCase());
          return rated ? { ...t, score: rated.score } : t;
        }));
      }
    } catch (e) {
      alert("Optimization failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!videoId) return;
    if (!window.confirm("Are you sure you want to update this video on YouTube?")) return;

    setPublishing(true);
    try {
      const token = session?.accessToken;
      const simpleTags = tags.map(t => t.text);

      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          videoId,
          title,
          description,
          tags: simpleTags
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to publish");

      alert("Video updated successfully! 🚀");
    } catch (e) {
      alert("Publish Error: " + e.message);
    } finally {
      setPublishing(false);
    }
  };

  // --- Tag Management Logic ---

  const addTag = (tagText, score = null) => {
    setError(null);
    const cleanText = tagText.trim();
    if (!cleanText) return;
    if (tags.some(t => t.text.toLowerCase() === cleanText.toLowerCase())) return; // Dupe check

    // Check limit
    // We add 1 char for comma if it's not the first tag
    const addedLength = cleanText.length + (tags.length > 0 ? 1 : 0);

    if (currentCharCount + addedLength > 500) {
      setError(`Adding "${cleanText}" (${cleanText.length} chars) would exceed the 500 character limit.`);
      return;
    }

    setTags([...tags, { text: cleanText, score }]);
    setTagInput("");
  };

  const removeTag = (tagText) => {
    setTags(tags.filter(t => t.text !== tagText));
  };

  const handleTagInputKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const applyTitle = (text) => {
    setTitle(text);

    // Auto-sync tags to satisfy Triangulation check (Keyword in Title must be in Top 3 Tags)
    // 1. Try to find a matching tag from AI suggestions
    let match = null;
    if (aiResult && aiResult.tags) {
      match = aiResult.tags.find(t => text.toLowerCase().includes((t.tag || t).toLowerCase()));
    }

    // 2. Fallback: Extract longest word > 3 chars
    let tagText = match ? (match.tag || match) : "";
    if (!tagText) {
      // Support Unicode (Malayalam, etc) by using property escapes including Marks
      const words = text.split(/\s+/).map(w => w.replace(/[^\p{L}\p{N}\p{M}]/gu, '')).filter(w => w.length > 3);
      if (words.length > 0) {
        tagText = words.reduce((a, b) => a.length >= b.length ? a : b, "");
      }
    }

    if (tagText) {
      setTags(prev => {
        // Remove if exists (to re-add at top)
        const clean = prev.filter(t => t.text.toLowerCase() !== tagText.toLowerCase());
        // Prepend new/moved tag
        return [{ text: tagText, score: 99 }, ...clean];
      });
    }
  };
  const applyDescription = (text) => setDescription(text);

  const calculateLocalTagScore = (tagText, index) => {
    let score = 50;
    if (!tagText) return 0;
    const lowerTag = tagText.toLowerCase();
    const lowerTitle = title.toLowerCase();
    const lowerDesc = description.toLowerCase();
    if (lowerTitle.includes(lowerTag)) score += 20;
    if (lowerDesc.includes(lowerTag)) score += 10;
    if (tagText.includes(" ")) score += 10;
    if (index === 0) score += 10;
    return Math.min(100, score);
  };

  return (
    <div className="container animate-in pb-20">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold gradient-text">SEO Studio</h1>
          <p className="text-gray-400 text-sm">Optimize your video metadata before you publish.</p>
        </div>
        <div className="flex gap-4">
          {videoId && (
            <button
              onClick={handlePublish}
              disabled={publishing || loading}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg transition-all flex items-center gap-2 ${publishing
                ? 'bg-red-900 cursor-not-allowed text-red-200'
                : 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/20 hover:shadow-red-900/40'
                }`}
            >
              {publishing ? "Publishing..." : "📺 Publish to YouTube"}
            </button>
          )}

          <button
            onClick={handleOptimize}
            disabled={loading}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg transition-all flex items-center gap-2 ${loading
              ? 'bg-gray-700 cursor-not-allowed text-gray-400'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-900/20 hover:shadow-blue-900/40'
              }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                Optimizing...
              </>
            ) : (
              <>✨ Optimize with AI</>
            )}
          </button>
        </div>
      </header>

      {/* AI Results (Displayed at Top) */}
      {aiResult && (
        <div className="mb-8 bg-gradient-to-br from-indigo-900/20 to-blue-900/10 border border-indigo-500/30 rounded-2xl p-6 animate-in fade-in slide-in-from-top-4 shadow-2xl">
          <div className="flex justify-between items-start mb-6">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <span className="text-xl">🤖</span> Optimization Suggestions
            </h3>
            <button onClick={() => setAiResult(null)} className="text-gray-400 hover:text-white transition-colors">✕</button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Output: Titles & Thumbnails */}
            <div className="space-y-6">
              {/* Titles */}
              <div>
                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">Viral Title Ideas</h4>
                <div className="space-y-2">
                  {aiResult.titles.map((t, i) => (
                    <div key={i} className="group flex items-center justify-between p-3 bg-[#0F172A]/50 border border-indigo-500/20 rounded-lg hover:border-indigo-500/50 transition-colors cursor-pointer" onClick={() => applyTitle(t.text || t)}>
                      <div className="flex items-center gap-3">
                        <div className={`text-xs font-bold px-2 py-1 rounded ${(t.score || 0) >= 90 ? 'bg-green-500/20 text-green-400' :
                          (t.score || 0) >= 70 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'
                          }`}>
                          {t.score || "-"}
                        </div>
                        <span className="text-sm text-gray-200">{t.text || t}</span>
                      </div>
                      <span className="opacity-0 group-hover:opacity-100 text-[10px] text-blue-400 font-bold uppercase tracking-wider">APPLY</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Thumbnails */}
              <div>
                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-3">Thumbnail Concepts</h4>
                <div className="space-y-3">
                  {aiResult.thumbnails.map((t, i) => (
                    <div key={i} className="p-3 bg-[#0F172A]/50 border border-dashed border-gray-700 rounded-lg flex gap-3 text-sm text-gray-300">
                      <span className="text-indigo-500 font-bold">{i + 1}.</span>
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Output: Description */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Optimized Description</h4>
                <button onClick={() => applyDescription(aiResult.description)} className="text-[10px] text-blue-400 font-bold hover:text-white transition-colors uppercase tracking-wider">APPLY</button>
              </div>
              <div className="p-4 bg-[#0F172A]/50 border border-indigo-500/20 rounded-lg text-sm text-gray-300 leading-relaxed whitespace-pre-wrap h-full max-h-[400px] overflow-y-auto">
                {aiResult.description}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Editor Column */}
        <div className="space-y-6">
          <div className="bg-[#1E293B] border border-gray-700/50 rounded-2xl p-6 space-y-6 shadow-xl">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-bold text-gray-300">Video Title</label>
                {currentTitleScore && (
                  <span className={`text-xs font-bold px-2 py-1 rounded ${currentTitleScore >= 70 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    Score: {currentTitleScore}/100
                  </span>
                )}
              </div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#0F172A] border border-gray-700 text-white focus:outline-none focus:border-blue-500 transition-colors placeholder-gray-600"
                placeholder="Enter your video title..."
              />
              <div className="text-xs text-right mt-1 text-gray-500">{title.length} / 100</div>
              {analysis && analysis.checks.filter(c => !c.passed && c.message.includes("CRITICAL") && (c.message.includes("Title") || c.message.includes("tags"))).map((err, i) => (
                <div key={i} className="mt-2 text-xs font-bold text-red-400 bg-red-900/20 p-2 rounded border border-red-500/30 flex items-center gap-2">
                  <span>⚠️</span> {err.message}
                </div>
              ))}
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-bold text-gray-300">Description</label>
                {currentDescScore && (
                  <span className={`text-xs font-bold px-2 py-1 rounded ${currentDescScore >= 70 ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    Score: {currentDescScore}/100
                  </span>
                )}
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#0F172A] border border-gray-700 text-white focus:outline-none focus:border-blue-500 transition-colors h-40 placeholder-gray-600 resize-none"
                placeholder="Write a keyword-rich description..."
              />
              <div className="text-xs text-right mt-1 text-gray-500">{description.length} chars</div>
            </div>
          </div>

          {/* VidIQ Style Tag Manager */}
          <div className="bg-[#1E293B] border border-gray-700/50 rounded-2xl p-6 shadow-xl relative">
            {/* Error Banner */}
            {error && (
              <div className="absolute top-2 left-2 right-2 bg-red-900/90 text-white text-xs p-3 rounded-lg flex justify-between items-center shadow-lg border border-red-500/50 z-10 animate-in fade-in slide-in-from-top-2">
                <span>{error}</span>
                <button onClick={() => setError(null)} className="ml-2 hover:bg-white/20 rounded p-1">✕</button>
              </div>
            )}

            <div className="flex justify-between items-center mb-4">
              <label className="block text-sm font-bold text-gray-300">Tags</label>
              <span className={`text-xs ${currentCharCount > 450 ? (currentCharCount >= 500 ? 'text-red-500 font-bold' : 'text-yellow-500') : 'text-gray-500'}`}>
                {currentCharCount} / 500
              </span>
            </div>

            {/* Active Tags Area */}
            <div className={`bg-[#0F172A] border rounded-xl p-4 min-h-[100px] mb-4 transition-colors ${error ? 'border-red-500/50' : 'border-gray-700'}`}>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag, i) => {
                  const displayScore = tag.score || calculateLocalTagScore(tag.text, i);
                  return (
                    <div key={i} className="group flex items-center bg-[#1E293B] text-gray-200 text-xs rounded overflow-hidden border border-gray-600 hover:border-gray-500 transition-colors">
                      {/* Score Indicator */}
                      <span className={`px-2 py-1.5 font-bold border-r border-gray-600 ${displayScore >= 70 ? 'text-green-400 bg-green-400/10' : 'text-yellow-500 bg-yellow-500/10'}`}>
                        {displayScore}
                      </span>
                      <span className="px-2 py-1.5">{tag.text}</span>
                      <button
                        onClick={() => removeTag(tag.text)}
                        className="pr-2 pl-1 py-1.5 hover:text-red-400 transition-colors"
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* Inline Input */}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagInputKeyDown}
              placeholder={tags.length === 0 ? "Type a tag and press Enter..." : "Add another tag..."}
              className="mt-3 w-full bg-transparent border-none focus:ring-0 text-sm text-white placeholder-gray-600"
            />
          </div>

          {/* AI Recommended Tags (VidIQ Style) */}
          {aiResult && aiResult.tags && (
            <div className="animate-in fade-in">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Recommended</h4>
                <button onClick={() => {
                  const simpleTags = tags.map(t => t.text.toLowerCase());
                  const newTags = aiResult.tags.filter(t => !simpleTags.includes((t.tag || t).toLowerCase()));

                  const toAdd = [];
                  let simulatedLen = currentCharCount;
                  let hitLimit = false;

                  for (const t of newTags) {
                    const txt = t.tag || t;
                    const len = txt.length + (toAdd.length > 0 || tags.length > 0 ? 1 : 0);
                    if (simulatedLen + len <= 500) {
                      toAdd.push({ text: txt, score: t.score || null });
                      simulatedLen += len;
                    } else {
                      hitLimit = true;
                    }
                  }

                  if (toAdd.length > 0) {
                    setTags(prev => [...prev, ...toAdd]);
                  }

                  if (hitLimit) {
                    setError(`Some tags were skipped because they would exceed the 500 character limit.`);
                  }
                }} className="text-[10px] text-blue-400 hover:text-white transition-colors uppercase font-bold">Add All</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {aiResult.tags
                  .filter(t => !tags.some(active => active.text === (t.tag || t))) // Filter out already added
                  .map((t, i) => (
                    <button
                      key={i}
                      onClick={() => addTag(t.tag || t, t.score)}
                      className="group flex items-center gap-2 text-xs px-2 py-1.5 rounded bg-[#0F172A] border border-gray-700 hover:border-blue-500 text-gray-300 hover:text-white transition-all"
                    >
                      {/* Score */}
                      <span className={`font-bold ${(t.score || 0) >= 80 ? 'text-green-400' : 'text-blue-400'
                        }`}>{t.score || '+'}</span>
                      <span>{t.tag || t}</span>
                      <span className="text-gray-500 group-hover:text-blue-400 text-[10px] ml-1">+</span>
                    </button>
                  ))}
                {aiResult.tags.filter(t => !tags.some(active => active.text.toLowerCase() === (t.tag || t).toLowerCase())).length === 0 && (
                  <button
                    onClick={async () => {
                      setLoading(true); // Re-use loading or add specific state if preferred
                      const simpleTags = tags.map(t => t.text).join(", ");
                      try {
                        const res = await fetch('/api/optimize', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ title, description, tags: simpleTags, type: 'tags' })
                        });
                        const data = await res.json();
                        if (data.error) throw new Error(data.error);

                        // Merge new tags, might replace existing recommendations completely since they are "new"
                        if (data.tags) {
                          setAiResult(prev => ({
                            ...prev,
                            tags: data.tags
                          }));
                        }
                      } catch (e) {
                        alert("Failed to generate more tags: " + e.message);
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 hover:text-indigo-300 transition-all text-xs font-bold border border-indigo-500/30"
                  >
                    {loading ? (
                      <span className="animate-spin text-lg">⟳</span>
                    ) : (
                      <span className="text-lg">⚡</span>
                    )}
                    Generate More Tags
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results / Helper Column (Titles, Description, Score) */}
      <div className="space-y-6">
        {/* Real-time Score */}
        <SeoScoreCard analysis={analysis} />

        {/* AI Results */}

      </div>
    </div>
  );
}

export default function SeoStudio() {
  return (
    <Suspense fallback={<div className="text-white p-10">Loading Studio...</div>}>
      <SeoStudioContent />
    </Suspense>
  )
}
