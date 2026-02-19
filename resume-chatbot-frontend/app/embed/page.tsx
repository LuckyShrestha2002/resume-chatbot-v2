"use client";

import { useState, useRef, useEffect } from "react";
import { HiOutlinePaperAirplane, HiOutlineSparkles } from "react-icons/hi";
import { v4 as uuidv4 } from "uuid";
import ReactMarkdown from "react-markdown";
import TypingIndicator from "@/components/TypingIndicator";
import { chatAPI } from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const SUGGESTED = [
  "What skills do they have?",
  "Tell me about their experience",
  "What projects have they built?",
];

export default function EmbedChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(uuidv4());
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const send = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg || isLoading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: msg, timestamp: new Date().toISOString() },
    ]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await chatAPI.send(msg, sessionId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.reply, timestamp: new Date().toISOString() },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Connection error. Please try again.", timestamp: new Date().toISOString() },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="flex flex-col h-screen"
      style={{
        background: "#0a0a0f",
        fontFamily: "'Inter', system-ui, sans-serif",
        color: "#f0f0f5",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 px-4 py-3"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.02)" }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #6c63ff, #a855f7)" }}
        >
          <HiOutlineSparkles className="text-white text-sm" />
        </div>
        <div>
          <p className="text-xs font-semibold">Resume AI</p>
          <p className="text-[10px]" style={{ color: "#22c55e" }}>● Online</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !isLoading && (
          <div className="text-center py-8">
            <p className="text-xs mb-4" style={{ color: "#a0a0b8" }}>
              Ask about skills, experience, or projects
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {SUGGESTED.map((q, i) => (
                <button
                  key={i}
                  onClick={() => send(q)}
                  className="px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "#a0a0b8",
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            <div
              className="max-w-[80%] rounded-xl px-3 py-2 text-xs leading-relaxed"
              style={{
                background: msg.role === "user" ? "rgba(108,99,255,0.15)" : "rgba(255,255,255,0.05)",
              }}
            >
              {msg.role === "assistant" ? (
                <div className="chat-markdown">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div
            className="inline-block rounded-xl"
            style={{ background: "rgba(255,255,255,0.05)" }}
          >
            <TypingIndicator />
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="px-3 py-3" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask a question..."
            className="flex-1 px-3 py-2 rounded-lg text-xs outline-none"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#f0f0f5",
            }}
            disabled={isLoading}
          />
          <button
            onClick={() => send()}
            disabled={!input.trim() || isLoading}
            className="p-2 rounded-lg cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #6c63ff, #a855f7)",
              opacity: !input.trim() || isLoading ? 0.5 : 1,
            }}
          >
            <HiOutlinePaperAirplane className="text-white text-sm rotate-90" />
          </button>
        </div>
      </div>
    </div>
  );
}
