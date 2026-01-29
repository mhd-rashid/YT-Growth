
"use client";

import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [proMode, setProMode] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const messagesEndRef = useRef(null);

  // Load from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("yt_seo_chat_history");
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load chat history", e);
      }
    }
  }, []);

  // Save to LocalStorage on change
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem("yt_seo_chat_history", JSON.stringify(messages));
    }
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleClearChat = () => {
    if (confirm("Are you sure you want to clear your chat history?")) {
      setMessages([]);
      localStorage.removeItem("yt_seo_chat_history");
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          proMode: proMode
        }),
      });

      const data = await response.json();

      if (data.error) {
        setMessages(prev => [...prev, { role: "model", content: `❌ Error: ${data.error}` }]);
      } else {
        setMessages(prev => [...prev, { role: "model", content: data.response }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: "model", content: "❌ Connection failed. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (content, idx) => {
    navigator.clipboard.writeText(content);
    setCopiedId(idx);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAttach = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-2rem)] relative max-w-5xl mx-auto">

      {/* Header Actions */}
      {messages.length > 0 && (
        <div className="absolute top-0 right-4 z-20">
          <button
            onClick={handleClearChat}
            className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1 bg-gray-900/50 px-3 py-1.5 rounded-full border border-gray-800 transition-colors"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            Clear Chat
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {showToast && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-4 py-2 rounded-full text-sm shadow-xl border border-gray-700 animate-in fade-in slide-in-from-top-2 z-50">
          🚀 Image Analysis coming in V2!
        </div>
      )}

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6 pb-40 lg:pt-10">
        {messages.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500 mt-20">
            <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-4 text-blue-500">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
            </div>
            <h2 className="text-xl font-bold text-white mb-2">AI Growth Coach</h2>
            <p>Ask me anything about YouTube SEO, Titles, or Strategy.</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} group hover:z-10`}>
            <div className={`relative max-w-[90%] md:max-w-[85%] px-6 py-4 rounded-2xl text-sm leading-relaxed shadow-lg ${msg.role === 'user'
                ? 'bg-[#3B82F6] text-white rounded-br-none'
                : 'bg-[#1E293B] text-gray-200 rounded-bl-none border border-gray-700/50'
              }`}>

              {/* Copy Button */}
              {msg.role === 'model' && (
                <button
                  onClick={() => handleCopy(msg.content, idx)}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-all border border-gray-600/30 z-20"
                  title="Copy to clipboard"
                >
                  {copiedId === idx ? (
                    <svg className="w-3.5 h-3.5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                  )}
                </button>
              )}

              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  p: ({ node, ...props }) => <p className="mb-3 last:mb-0" {...props} />,
                  ul: ({ node, ...props }) => <ul className="list-disc ml-5 mb-3 space-y-1" {...props} />,
                  ol: ({ node, ...props }) => <ol className="list-decimal ml-5 mb-3 space-y-1" {...props} />,
                  li: ({ node, ...props }) => <li className="pl-1" {...props} />,
                  h1: ({ node, ...props }) => <h1 className="text-2xl font-bold text-white mt-6 mb-3 border-b border-gray-700 pb-2" {...props} />,
                  h2: ({ node, ...props }) => <h2 className="text-xl font-bold text-white mt-5 mb-3" {...props} />,
                  h3: ({ node, ...props }) => <h3 className="text-lg font-bold text-blue-400 mt-4 mb-2" {...props} />,
                  strong: ({ node, ...props }) => <strong className="font-bold text-white" {...props} />,
                  blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-blue-500 pl-4 py-1 my-4 bg-blue-900/10 rounded-r italic" {...props} />,
                  code: ({ node, inline, ...props }) => inline
                    ? <code className="bg-gray-800 text-pink-400 px-1.5 py-0.5 rounded text-xs font-mono" {...props} />
                    : <div className="my-4 rounded-lg overflow-hidden bg-[#0F1119] border border-gray-800"><code className="block p-4 overflow-x-auto font-mono text-xs text-blue-300" {...props} /></div>,
                  table: ({ node, ...props }) => <div className="overflow-x-auto my-4 rounded-lg border border-gray-700"><table className="min-w-full divide-y divide-gray-700" {...props} /></div>,
                  thead: ({ node, ...props }) => <thead className="bg-gray-800/50" {...props} />,
                  tbody: ({ node, ...props }) => <tbody className="divide-y divide-gray-800 bg-gray-900/20" {...props} />,
                  tr: ({ node, ...props }) => <tr className="hover:bg-white/5 transition-colors" {...props} />,
                  th: ({ node, ...props }) => <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider" {...props} />,
                  td: ({ node, ...props }) => <td className="px-4 py-3 whitespace-normal text-sm text-gray-300" {...props} />,
                }}
              >
                {msg.content}
              </ReactMarkdown>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-[#1E293B] px-5 py-4 rounded-2xl rounded-bl-none border border-gray-700/50 flex gap-2 items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-100"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-200"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Floating Input Area - Centered at Bottom */}
      <div className="absolute bottom-6 left-0 right-0 px-4">
        <div className="w-full max-w-3xl mx-auto">
          <div className={`bg-[#1E293B] border rounded-2xl p-4 shadow-2xl relative focus-within:ring-2 transition-all ${proMode ? 'border-blue-500/50 ring-blue-500/20' : 'border-gray-700 ring-gray-700/50'
            }`}>

            {/* Input Field */}
            <textarea
              placeholder={proMode ? "Ask a complex question for Deep Analysis..." : "How can I help you grow?"}
              className="w-full bg-transparent text-white placeholder-gray-500 outline-none text-base mb-10 resize-none max-h-32"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />

            {/* Bottom Bar inside Input */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setProMode(!proMode)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${proMode
                      ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-blue-900/20'
                      : 'bg-[#2C3545] hover:bg-[#384255] text-gray-400 hover:text-white'
                    }`}
                >
                  <svg className={`w-3.5 h-3.5 ${proMode ? 'animate-pulse' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  {proMode ? 'Pro Mode ON' : 'Pro Mode'}
                </button>
                <button
                  onClick={handleAttach}
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-transparent hover:bg-white/5 rounded-lg text-xs font-medium text-gray-400 transition-colors"
                >
                  <span>+</span> Attach
                </button>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[10px] text-gray-600 hidden sm:block">Press Enter to send</span>
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || loading}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${input.trim() && !loading ? "bg-[#3B82F6] hover:bg-blue-600 text-white cursor-pointer" : "bg-gray-700 text-gray-500 cursor-not-allowed"
                    }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                </button>
              </div>
            </div>

          </div>
          <div className="text-center text-xs text-gray-600 mt-3">
            Gemini AI can make mistakes. Check important info.
          </div>
        </div>
      </div>
    </div>
  );
}
