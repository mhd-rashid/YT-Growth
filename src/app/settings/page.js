
"use client";

import { useState, useEffect } from 'react';

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [channelId, setChannelId] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem("yt_api_key");
    const storedChannel = localStorage.getItem("yt_channel_id");
    if (storedKey) setApiKey(storedKey);
    if (storedChannel) setChannelId(storedChannel);
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem("yt_api_key", apiKey);
    localStorage.setItem("yt_channel_id", channelId);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="container animate-in">
      <header className="mb-8">
        <h1 className="text-2xl font-bold gradient-text">Settings</h1>
        <p className="text-muted">Configure your YouTube API connection.</p>
      </header>

      <div className="glass-panel p-6 max-w-2xl">
        <form onSubmit={handleSave} className="flex flex-col gap-6">
          <div>
            <label className="block text-sm font-bold mb-2">YouTube Data API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full p-3 rounded bg-[var(--background)] border border-[var(--border)] focus:outline-none focus:border-[var(--primary)]"
              placeholder="Enter your API Key..."
            />
            <p className="text-xs text-muted mt-1">
              Required to fetch real channel data. <a href="https://console.cloud.google.com/apis/credentials" target="_blank" className="text-[var(--primary)] hover:underline">Get one here</a>.
            </p>
          </div>

          <div>
            <label className="block text-sm font-bold mb-2">Channel ID</label>
            <input
              type="text"
              value={channelId}
              onChange={(e) => setChannelId(e.target.value)}
              className="w-full p-3 rounded bg-[var(--background)] border border-[var(--border)] focus:outline-none focus:border-[var(--primary)]"
              placeholder="e.g., UC1234567890..."
            />
            <p className="text-xs text-muted mt-1">
              Your YouTube Channel ID (starts with UC).
            </p>
          </div>

          <div className="flex items-center justify-between">
            <button type="submit" className="btn-primary">
              Save Configuration
            </button>
            {saved && <span className="text-green-400 font-bold animate-pulse">Saved Successfully!</span>}
          </div>
        </form>
      </div>
    </div>
  );
}
