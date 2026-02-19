"use client";

import ReactMarkdown from "react-markdown";
import { HiOutlineSparkles, HiOutlineUser } from "react-icons/hi";

interface ChatBubbleProps {
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

export default function ChatBubble({ role, content, timestamp }: ChatBubbleProps) {
  const isUser = role === "user";

  return (
    <div
      className={`flex gap-3 animate-fade-in ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
          isUser
            ? "bg-[rgba(108,99,255,0.2)]"
            : "bg-[rgba(168,85,247,0.2)]"
        }`}
      >
        {isUser ? (
          <HiOutlineUser className="text-[#6c63ff] text-sm" />
        ) : (
          <HiOutlineSparkles className="text-[#a855f7] text-sm" />
        )}
      </div>

      {/* Message Bubble */}
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 ${
          isUser
            ? "bg-[rgba(108,99,255,0.15)] rounded-tr-sm"
            : "bg-[rgba(255,255,255,0.05)] rounded-tl-sm"
        }`}
      >
        {isUser ? (
          <p className="text-sm leading-relaxed text-[#f0f0f5]">{content}</p>
        ) : (
          <div className="chat-markdown text-sm leading-relaxed text-[#e0e0e8]">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}

        {timestamp && (
          <p className="text-[10px] text-[#6b6b80] mt-2">
            {new Date(timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        )}
      </div>
    </div>
  );
}
