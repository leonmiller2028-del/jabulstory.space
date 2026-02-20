"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { USERNAMES } from "@/lib/gameData";

interface ChatMessage {
  id: string;
  username: string;
  message: string;
  timestamp: number;
  isVip: boolean;
}

const CHAT_MESSAGES = [
  "LFG!! just hit 50x on crash 🚀🚀",
  "anyone else getting rekt on dice? 😭",
  "jabul to the moon",
  "just deposited 10k tokens lets goooo",
  "mines is rigged change my mind",
  "bro i just hit 100x im shaking rn",
  "gg wp",
  "what's the best strategy for crash?",
  "always cashout at 2x trust me bro",
  "i love this site fr fr",
  "who wants to do a giveaway?",
  "just lost everything... depositing more",
  "THE PUMP IS REAL",
  "slots are paying today 🎰",
  "i called 1.00x crash LMAOOO",
  "new ath on my balance lesgooo",
  "anyone know the seed for this round?",
  "this is better than stake ngl",
  "jabul tokens >>> everything",
  "im up 50k today no cap 🧢",
  "diamond hands only 💎",
  "crash is literally free money",
  "ok maybe not free money 💀",
  "who else is degen gambling at 3am",
  "VIP rewards are insane fr",
];

export default function ChatBox() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isOpen, setIsOpen] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const addMessage = useCallback(() => {
    const msg: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      username: USERNAMES[Math.floor(Math.random() * USERNAMES.length)],
      message: CHAT_MESSAGES[Math.floor(Math.random() * CHAT_MESSAGES.length)],
      timestamp: Date.now(),
      isVip: Math.random() > 0.7,
    };
    setMessages((prev) => [...prev, msg].slice(-50));
  }, []);

  useEffect(() => {
    const initial = Array.from({ length: 10 }, () => ({
      id: Math.random().toString(36).substr(2, 9),
      username: USERNAMES[Math.floor(Math.random() * USERNAMES.length)],
      message: CHAT_MESSAGES[Math.floor(Math.random() * CHAT_MESSAGES.length)],
      timestamp: Date.now() - Math.random() * 60000,
      isVip: Math.random() > 0.7,
    }));
    setMessages(initial);
  }, []);

  useEffect(() => {
    const interval = setInterval(addMessage, 2000 + Math.random() * 3000);
    return () => clearInterval(interval);
  }, [addMessage]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const msg: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      username: "You",
      message: input,
      timestamp: Date.now(),
      isVip: true,
    };
    setMessages((prev) => [...prev, msg].slice(-50));
    setInput("");
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-4 bottom-4 z-50 bg-surface-700 hover:bg-surface-600 text-white p-3 rounded-full shadow-xl transition-all hover:scale-110"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed right-0 top-16 bottom-0 w-72 bg-surface-800/95 backdrop-blur-sm border-l border-surface-700/30 z-40 flex flex-col hidden xl:flex">
      <div className="flex items-center justify-between p-3 border-b border-surface-700/30">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand animate-pulse" />
          <span className="text-sm font-semibold">Live Chat</span>
          <span className="text-[10px] bg-surface-700 text-surface-500 px-1.5 py-0.5 rounded-full">
            {(1247 + messages.length).toLocaleString()}
          </span>
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-surface-500 hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.map((msg) => (
          <div key={msg.id} className="animate-fade-in">
            <div className="flex items-start gap-2">
              <div
                className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-[8px] font-bold mt-0.5 ${
                  msg.isVip
                    ? "bg-gradient-to-br from-accent-yellow to-accent-orange"
                    : "bg-gradient-to-br from-accent-purple to-accent-blue"
                }`}
              >
                {msg.username[0]}
              </div>
              <div className="min-w-0">
                <span
                  className={`text-[11px] font-semibold mr-1 ${
                    msg.username === "You"
                      ? "text-brand"
                      : msg.isVip
                        ? "text-accent-yellow"
                        : "text-surface-500"
                  }`}
                >
                  {msg.isVip && msg.username !== "You" && "⭐ "}
                  {msg.username}
                </span>
                <span className="text-[11px] text-white/80 break-words">
                  {msg.message}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-surface-700/30">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type a message..."
            className="flex-1 bg-surface-700 text-white text-xs rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-brand/50 placeholder-surface-500"
          />
          <button
            onClick={handleSend}
            className="bg-brand hover:bg-brand-dark text-surface-900 p-2 rounded-lg transition-colors"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
