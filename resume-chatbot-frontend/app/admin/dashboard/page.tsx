"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  HiOutlineCloudUpload,
  HiOutlineTrash,
  HiOutlineCheck,
  HiOutlineLogout,
  HiOutlineChat,
  HiOutlineDocumentText,
  HiOutlineChartBar,
  HiOutlineSparkles,
  HiOutlineTrendingUp,
} from "react-icons/hi";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { resumeAPI, analyticsAPI } from "@/lib/api";

interface Resume {
  id: string;
  filename: string;
  uploaded_at: string;
  is_active: boolean;
}

interface Stats {
  total_sessions: number;
  total_messages: number;
  today_sessions: number;
  today_messages: number;
  popular_questions: { question: string; count: number }[];
  daily_activity: { date: string; count: number }[];
}

interface Session {
  session_id: string;
  messages_count: number;
  last_message: string | null;
  created_at: string;
  visitor_ip: string | null;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"resumes" | "analytics" | "sessions">("resumes");
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      router.push("/admin/login");
      return;
    }
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = useCallback(async () => {
    try {
      const [resumeRes, statsRes, sessionsRes] = await Promise.allSettled([
        resumeAPI.list(),
        analyticsAPI.stats(),
        analyticsAPI.sessions(),
      ]);

      if (resumeRes.status === "fulfilled") setResumes(resumeRes.value.data.resumes);
      if (statsRes.status === "fulfilled") setStats(statsRes.value.data);
      if (sessionsRes.status === "fulfilled") setSessions(sessionsRes.value.data.sessions);
    } catch {
      toast.error("Failed to load data");
    }
  }, []);

  const handleUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Only PDF files are supported");
      return;
    }

    setIsUploading(true);
    try {
      await resumeAPI.upload(file);
      toast.success("Resume uploaded successfully!");
      loadData();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  };

  const handleActivate = async (id: string) => {
    try {
      await resumeAPI.activate(id);
      toast.success("Resume activated");
      loadData();
    } catch {
      toast.error("Failed to activate resume");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this resume?")) return;
    try {
      await resumeAPI.delete(id);
      toast.success("Resume deleted");
      loadData();
    } catch {
      toast.error("Failed to delete resume");
    }
  };

  const handleLogout = () => {
    Cookies.remove("token");
    Cookies.remove("admin");
    router.push("/admin/login");
  };

  const tabs = [
    { id: "resumes" as const, label: "Resumes", icon: HiOutlineDocumentText },
    { id: "analytics" as const, label: "Analytics", icon: HiOutlineChartBar },
    { id: "sessions" as const, label: "Sessions", icon: HiOutlineChat },
  ];

  return (
    <main className="min-h-screen">
      {/* Top Bar */}
      <div className="glass border-b border-[rgba(255,255,255,0.05)]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #6c63ff, #a855f7)" }}
            >
              <HiOutlineSparkles className="text-white text-lg" />
            </div>
            <div>
              <h1 className="font-bold text-sm">Admin Dashboard</h1>
              <p className="text-xs text-[#6b6b80]">Manage your resume & analytics</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-ghost !py-2 !px-4 text-sm flex items-center gap-2">
            <HiOutlineLogout />
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Quick Stats */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          >
            {[
              { label: "Total Chats", value: stats.total_sessions, icon: HiOutlineChat },
              { label: "Total Messages", value: stats.total_messages, icon: HiOutlineTrendingUp },
              { label: "Today Chats", value: stats.today_sessions, icon: HiOutlineSparkles },
              { label: "Today Messages", value: stats.today_messages, icon: HiOutlineChartBar },
            ].map((s, i) => (
              <div key={i} className="glass rounded-xl p-5">
                <div className="flex items-center gap-3 mb-2">
                  <s.icon className="text-[#6c63ff] text-lg" />
                  <span className="text-xs text-[#a0a0b8] font-medium">{s.label}</span>
                </div>
                <p className="text-2xl font-bold">{s.value}</p>
              </div>
            ))}
          </motion.div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                activeTab === tab.id
                  ? "bg-[rgba(108,99,255,0.15)] text-[#6c63ff]"
                  : "text-[#a0a0b8] hover:text-white hover:bg-[rgba(255,255,255,0.05)]"
              }`}
            >
              <tab.icon className="text-lg" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* ─── Resumes Tab ─── */}
          {activeTab === "resumes" && (
            <div className="space-y-6">
              {/* Upload Area */}
              <div
                className={`glass rounded-2xl p-10 text-center border-2 border-dashed transition-all duration-300 cursor-pointer ${
                  dragOver
                    ? "border-[#6c63ff] bg-[rgba(108,99,255,0.05)]"
                    : "border-[rgba(255,255,255,0.1)] hover:border-[rgba(255,255,255,0.2)]"
                }`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById("file-input")?.click()}
              >
                <input
                  id="file-input"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileInput}
                  className="hidden"
                />
                <HiOutlineCloudUpload className="text-4xl text-[#6c63ff] mx-auto mb-3" />
                <p className="text-sm font-medium mb-1">
                  {isUploading ? "Uploading..." : "Drop your resume PDF here"}
                </p>
                <p className="text-xs text-[#6b6b80]">
                  or click to browse · PDF only · Max 10MB
                </p>
                {isUploading && (
                  <div className="mt-4 w-48 h-1.5 bg-[rgba(255,255,255,0.1)] rounded-full mx-auto overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#6c63ff] to-[#a855f7] rounded-full animate-pulse" style={{ width: "60%" }} />
                  </div>
                )}
              </div>

              {/* Resume List */}
              {resumes.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-[#a0a0b8]">Uploaded Resumes</h3>
                  {resumes.map((r) => (
                    <div
                      key={r.id}
                      className={`glass rounded-xl p-4 flex items-center justify-between transition-all duration-300 ${
                        r.is_active
                          ? "border-[#6c63ff] bg-[rgba(108,99,255,0.05)]"
                          : ""
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <HiOutlineDocumentText className="text-xl text-[#6c63ff]" />
                        <div>
                          <p className="text-sm font-medium">{r.filename}</p>
                          <p className="text-xs text-[#6b6b80]">
                            {new Date(r.uploaded_at).toLocaleDateString()} ·{" "}
                            {r.is_active && (
                              <span className="text-[#22c55e] font-medium">Active</span>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {!r.is_active && (
                          <button
                            onClick={() => handleActivate(r.id)}
                            className="p-2 rounded-lg hover:bg-[rgba(34,197,94,0.1)] text-[#22c55e] transition-colors cursor-pointer"
                            title="Activate"
                          >
                            <HiOutlineCheck className="text-lg" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(r.id)}
                          className="p-2 rounded-lg hover:bg-[rgba(239,68,68,0.1)] text-[#ef4444] transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <HiOutlineTrash className="text-lg" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {resumes.length === 0 && (
                <div className="glass rounded-xl p-8 text-center">
                  <p className="text-sm text-[#a0a0b8]">
                    No resumes uploaded yet. Upload a PDF to get started!
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ─── Analytics Tab ─── */}
          {activeTab === "analytics" && stats && (
            <div className="space-y-6">
              {/* Popular Questions */}
              <div className="glass rounded-xl p-6">
                <h3 className="text-sm font-medium text-[#a0a0b8] mb-4">Top Questions</h3>
                {stats.popular_questions.length > 0 ? (
                  <div className="space-y-3">
                    {stats.popular_questions.map((q, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <p className="text-sm text-[#e0e0e8] flex-1 mr-4 truncate">{q.question}</p>
                        <span className="text-xs px-3 py-1 rounded-full bg-[rgba(108,99,255,0.15)] text-[#6c63ff] font-medium shrink-0">
                          {q.count}×
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#6b6b80]">No questions yet</p>
                )}
              </div>

              {/* Daily Activity */}
              <div className="glass rounded-xl p-6">
                <h3 className="text-sm font-medium text-[#a0a0b8] mb-4">Daily Activity (7 days)</h3>
                {stats.daily_activity.length > 0 ? (
                  <div className="flex items-end gap-2 h-32">
                    {stats.daily_activity.map((d, i) => {
                      const maxCount = Math.max(...stats.daily_activity.map((x) => x.count));
                      const height = maxCount > 0 ? (d.count / maxCount) * 100 : 0;
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-[10px] text-[#6b6b80]">{d.count}</span>
                          <div
                            className="w-full rounded-lg transition-all duration-500"
                            style={{
                              height: `${Math.max(height, 4)}%`,
                              background: "linear-gradient(to top, #6c63ff, #a855f7)",
                            }}
                          />
                          <span className="text-[10px] text-[#6b6b80]">
                            {new Date(d.date).toLocaleDateString("en", { weekday: "short" })}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-[#6b6b80]">No activity yet</p>
                )}
              </div>
            </div>
          )}

          {/* ─── Sessions Tab ─── */}
          {activeTab === "sessions" && (
            <div className="space-y-3">
              {sessions.length > 0 ? (
                sessions.map((s) => (
                  <div key={s.session_id} className="glass rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-[#6b6b80]">
                        {s.session_id.slice(0, 8)}...
                      </span>
                      <span className="text-xs text-[#a0a0b8]">
                        {new Date(s.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-[#e0e0e8] truncate">
                      {s.last_message || "No messages"}
                    </p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-[#6b6b80]">
                        {s.messages_count} messages
                      </span>
                      {s.visitor_ip && (
                        <span className="text-xs text-[#6b6b80]">
                          IP: {s.visitor_ip}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="glass rounded-xl p-8 text-center">
                  <p className="text-sm text-[#a0a0b8]">No chat sessions yet</p>
                </div>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </main>
  );
}
