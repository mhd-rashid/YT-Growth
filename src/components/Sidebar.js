
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";
import { useEffect, useState } from "react";

const navItems = [
  {
    name: "Home", href: "/", icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
    )
  },
  {
    name: "New Chat", href: "/chat", icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
    )
  },
  {
    name: "Keywords", href: "/tags", icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
    )
  },
  {
    name: "Optimize", href: "/seo-studio", icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
    )
  },
  {
    name: "Script Writer", href: "/script-writer", icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
    )
  },
  {
    name: "Trend Hunter", href: "/trends", icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
    )
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [recentChats, setRecentChats] = useState([]);

  useEffect(() => {
    // Function to load chat from local storage
    const loadChatHistory = () => {
      const saved = localStorage.getItem("yt_seo_chat_history");
      if (saved) {
        try {
          const messages = JSON.parse(saved);
          // Find the first user message to use as a "Title"
          const firstUserMsg = messages.find(m => m.role === 'user');
          if (firstUserMsg) {
            setRecentChats([firstUserMsg.content.substring(0, 30) + "..."]);
          } else {
            setRecentChats([]);
          }
        } catch (e) {
          console.error("Error parsing chat history for sidebar", e);
        }
      } else {
        setRecentChats([]);
      }
    };

    loadChatHistory();

    // Listen for storage events (if tabs change) or custom events could be added
    window.addEventListener('storage', loadChatHistory);
    // Simple interval to check for changes since we are in the same tab but Sidebar is separate component
    const interval = setInterval(loadChatHistory, 2000);

    return () => {
      window.removeEventListener('storage', loadChatHistory);
      clearInterval(interval);
    };
  }, []);

  return (
    <aside className="w-64 sidebar-panel h-screen flex flex-col pt-8 pb-6 border-r border-[#1E293B] bg-[#0B0E14]">

      {/* Logo - Professional & Minimal */}
      <div className="px-8 mb-10 flex items-center gap-3">
        <div className="relative">
          <div className="absolute -inset-1 bg-blue-500 rounded-full opacity-20 blur-sm"></div>
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold relative z-10 shadow-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
          </div>
        </div>
        <div>
          <span className="text-lg font-bold text-white tracking-tight">YT Growth</span>
          <div className="text-[10px] text-gray-500 font-medium tracking-wider uppercase">Pro Dashboard</div>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 px-4 flex flex-col gap-1.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive
                ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
                : "text-gray-400 hover:text-gray-100 hover:bg-[#1E293B]"
                }`}
            >
              <span className={`transition-colors ${isActive ? "text-white" : "text-gray-500 group-hover:text-gray-300"}`}>{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          );
        })}

        {/* Professional Upgrade Card */}
        <div className="mt-8 px-2 mx-2 p-4 rounded-2xl bg-gradient-to-br from-[#1E293B] to-[#0F172A] border border-[#334155]/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
            <svg className="w-16 h-16 text-blue-500" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <h4 className="text-white font-semibold text-sm mb-1 relative z-10">Upgrade to Pro</h4>
          <p className="text-xs text-gray-400 mb-3 relative z-10 leading-relaxed">Unlock advanced SEO tools & unlimited audits.</p>
          <button className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors relative z-10 shadow-lg shadow-blue-900/20">
            Get Started
          </button>
        </div>

        {/* History Section - Dynamic from LocalStorage */}
        <div className="mt-8 px-4">
          <h3 className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mb-4 px-2">Recent Chats</h3>

          {recentChats.length > 0 ? (
            <div className="flex flex-col gap-0.5 border-l border-[#1E293B] ml-2 pl-2">
              {recentChats.map((item, i) => (
                <Link href="/chat" key={i}>
                  <div className="group flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-white/5 cursor-pointer transition-colors">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 transition-colors shrink-0"></div>
                    <span className="truncate text-xs font-medium opacity-80 group-hover:opacity-100">{item}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="px-4 text-xs text-gray-600 italic">No recent chats</div>
          )}
        </div>

      </nav>

      {/* User Profile - Compact */}
      <div className="mt-auto px-6 pt-4 border-t border-[#1E293B]">
        {session ? (
          <div className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-[#1E293B] cursor-pointer transition-colors" onClick={() => signOut()}>
            {session.user?.image ? (
              <img src={session.user.image} alt="User" className="w-9 h-9 rounded-full ring-2 ring-[#0B0E14]" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white shadow-inner">
                {session.user?.name?.charAt(0)}
              </div>
            )}
            <div className="overflow-hidden flex-1">
              <div className="text-sm font-semibold text-gray-200 truncate">{session.user?.name}</div>
              <div className="text-[10px] text-gray-500 font-medium">Free Plan • Basic</div>
            </div>
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          </div>
        ) : (
          <button onClick={() => signIn("google")} className="w-full btn-primary text-sm py-2.5 shadow-lg shadow-blue-900/20">
            Sign In with Google
          </button>
        )}
      </div>
    </aside>
  );
}
