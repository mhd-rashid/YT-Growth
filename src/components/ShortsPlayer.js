"use client";

import { useState, useEffect, useRef } from 'react';

export default function ShortsPlayer({ script, visualMode }) {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [ttsReady, setTtsReady] = useState(true);

  const synthRef = useRef(null);
  const timeoutRef = useRef(null);

  const scenes = script.scenes || [];
  const currentScene = scenes[currentSceneIndex];

  // Initialize Speech Synthesis
  useEffect(() => {
    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis;
    }
    return () => {
      cancelSpeech();
    };
  }, []);

  const cancelSpeech = () => {
    if (synthRef.current) synthRef.current.cancel();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const playScene = (index) => {
    if (index >= scenes.length) {
      setIsPlaying(false);
      setCurrentSceneIndex(0); // Reset to start
      return;
    }

    setCurrentSceneIndex(index);
    const scene = scenes[index];

    // Create Utterance
    const utterance = new SpeechSynthesisUtterance(scene.text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Attempt to pick a decent voice (fallback to default)
    const voices = synthRef.current.getVoices();
    const preferredVoice = voices.find(v => v.name.includes("Google") || v.lang === 'en-US');
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onend = () => {
      // Move to next scene automatically
      playScene(index + 1);
    };

    synthRef.current.speak(utterance);
  };

  const togglePlay = () => {
    if (isPlaying) {
      cancelSpeech();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      playScene(currentSceneIndex);
    }
  };

  // Helper to get visual URL based on mode
  const getVisualUrl = (scene) => {
    if (!scene) return "";

    if (visualMode === 'veo') {
      // For Veo, we expect a generated signed URL in the scene object
      return scene.videoUrl || scene.imageUrl || "https://placehold.co/1080x1920/1a1a1a/FFF?text=Generating+Veo...";
    }

    if (visualMode === 'imagen') {
      return scene.imageUrl || `https://placehold.co/1080x1920/222/FFF?text=${encodeURIComponent(scene.visual_keyword)}`;
    }

    // Unsplash Default
    return `https://source.unsplash.com/1080x1920/?${encodeURIComponent(scene.visual_keyword)}`;
  };

  if (!currentScene) return null;

  return (
    <div className="relative aspect-[9/16] w-full max-w-[340px] bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-gray-800">
      {/* Visual Layer */}
      <div className="absolute inset-0 bg-gray-900">
        {visualMode === 'veo' || visualMode === 'unsplash' ? (
          // Note: Unsplash Source is deprecated for video, using image for MVP "Stock" feel or if we had a stock video API
          // Ideally this would be an <video> tag if we had a URL.
          // We will use <img> for Unsplash/Imagen/Veo placeholders for now unless Veo returns MP4.
          <img
            src={getVisualUrl(currentScene)}
            alt={currentScene.visual_keyword}
            className="w-full h-full object-cover animate-in fade-in zoom-in duration-1000" // Ken Burns effect
            key={currentSceneIndex} // Force re-render for animation
          />
        ) : (
          <img
            src={getVisualUrl(currentScene)}
            alt="AI Generated"
            className="w-full h-full object-cover"
          />
        )}

        {/* Simple Ken Burns Animation CSS would improve this static image feel */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/80"></div>
      </div>

      {/* Text Overlay (Karaoke) */}
      <div className="absolute top-[20%] left-6 right-6 bottom-[30%] flex items-center justify-center">
        <h2 className="text-3xl font-black text-white text-center drop-shadow-lg leading-tight p-4 bg-black/40 rounded-xl backdrop-blur-sm">
          {currentScene.text}
        </h2>
      </div>

      {/* Controls */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4 z-10 px-4">
        <button
          onClick={togglePlay}
          className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-black hover:scale-105 transition-transform shadow-xl"
        >
          {isPlaying ? "⏸" : "▶"}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 gap-1 flex p-1">
        {scenes.map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${i <= currentSceneIndex ? 'bg-white' : 'bg-gray-600/50'}`}
          />
        ))}
      </div>
    </div>
  );
}
