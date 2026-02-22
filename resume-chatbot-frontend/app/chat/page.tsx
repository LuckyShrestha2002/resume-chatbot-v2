"use client";

import { useState, useRef, useEffect } from "react";
import { HiOutlinePaperAirplane, HiOutlineSparkles } from "react-icons/hi";
import { v4 as uuidv4 } from "uuid";
import Navbar from "@/components/Navbar";
import ChatBubble from "@/components/ChatBubble";
import TypingIndicator from "@/components/TypingIndicator";
import { chatAPI } from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const SUGGESTED_QUESTIONS = [
  "What are the key skills?",
  "Tell me about work experience",
  "What is the educational background?",
  "What certifications do they have?",
  "Tell me about their projects",
  "What technologies are used?",
  "Are they familiar with Docker and Jenkins?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Get or create session ID
    let sid = sessionStorage.getItem("chat_session_id");
    if (!sid) {
      sid = uuidv4();
      sessionStorage.setItem("chat_session_id", sid);
    }
    setSessionId(sid);

    // Load previous messages if any
    const loadHistory = async () => {
      try {
        const res = await chatAPI.history(sid!);
        if (res.data.messages && res.data.messages.length > 0) {
          setMessages(res.data.messages);
        }
      } catch {
        // No history, start fresh
      }
    };
    loadHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const sendMessage = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: msg,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await chatAPI.send(msg, sessionId);
      const aiMessage: Message = {
        role: "assistant",
        content: res.data.reply,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch {
      const errorMessage: Message = {
        role: "assistant",
        content:
          "I apologize, but I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-20 flex flex-col">
        <div className="flex-1 max-w-4xl w-full mx-auto flex flex-col px-4 md:px-6">
          {/* Chat Container */}
          <div className="flex-1 flex flex-col glass rounded-2xl mt-4 mb-4 overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-3 px-6 py-4 border-b border-[rgba(255,255,255,0.05)]">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #6c63ff, #a855f7)",
                }}
              >
                <HiOutlineSparkles className="text-white text-lg" />
              </div>
              <div>
                <h2 className="font-semibold text-sm">Resume AI Assistant</h2>
                <p className="text-xs text-[#22c55e] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-[#22c55e] rounded-full inline-block" />
                  Online
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6" style={{ maxHeight: "calc(100vh - 260px)" }}>
              {messages.length === 0 && !isLoading && (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 animate-float"
                    style={{
                      background: "linear-gradient(135deg, rgba(108,99,255,0.2), rgba(168,85,247,0.2))",
                    }}
                  >
                    <HiOutlineSparkles className="text-[#6c63ff] text-2xl" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">
                    Hi there! 👋
                  </h3>
                  <p className="text-sm text-[#a0a0b8] max-w-sm mb-8">
                    I&apos;m an AI assistant that can answer questions about the resume
                    owner&apos;s professional background. Try one of these to get started:
                  </p>

                  {/* Suggested Questions */}
                  <div className="flex flex-wrap justify-center gap-2 max-w-lg">
                    {SUGGESTED_QUESTIONS.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(q)}
                        className="glass glass-hover rounded-xl px-4 py-2 text-sm text-[#a0a0b8] hover:text-white transition-all duration-300 cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <ChatBubble
                  key={i}
                  role={msg.role}
                  content={msg.content}
                  timestamp={msg.timestamp}
                />
              ))}

              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[rgba(168,85,247,0.2)] flex items-center justify-center shrink-0">
                    <HiOutlineSparkles className="text-[#a855f7] text-sm" />
                  </div>
                  <div className="bg-[rgba(255,255,255,0.05)] rounded-2xl rounded-tl-sm">
                    <TypingIndicator />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 md:px-6 py-4 border-t border-[rgba(255,255,255,0.05)]">
              <div className="flex gap-3 items-center">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about skills, experience, projects..."
                  className="input-glass flex-1"
                  disabled={isLoading}
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || isLoading}
                  className="btn-primary !p-3 !rounded-xl flex items-center justify-center"
                >
                  <HiOutlinePaperAirplane className="text-lg rotate-90" />
                </button>
              </div>
              <p className="text-[10px] text-[#6b6b80] mt-2 text-center">
                Powered by AI · Only answers questions about the resume owner
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
