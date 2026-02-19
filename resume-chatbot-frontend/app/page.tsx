"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { HiOutlineSparkles, HiOutlineChat, HiOutlineShieldCheck, HiOutlineLightningBolt, HiOutlineCode } from "react-icons/hi";
import Navbar from "@/components/Navbar";

const features = [
  {
    icon: HiOutlineSparkles,
    title: "AI-Powered Answers",
    desc: "Powered by advanced LLM that understands every detail of the resume.",
  },
  {
    icon: HiOutlineLightningBolt,
    title: "Instant Responses",
    desc: "Get real-time, contextual answers about skills, experience, and projects.",
  },
  {
    icon: HiOutlineShieldCheck,
    title: "Smart Filtering",
    desc: "Relevance detection ensures only professional questions are answered.",
  },
  {
    icon: HiOutlineCode,
    title: "Embeddable Widget",
    desc: "Easily integrate into any website with a simple iframe embed code.",
  },
];

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-20">
        {/* Hero */}
        <section className="relative overflow-hidden">
          {/* Background glow */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-20 blur-[120px]"
            style={{
              background: "radial-gradient(circle, #6c63ff 0%, #a855f7 50%, transparent 70%)",
            }}
          />

          <div className="max-w-5xl mx-auto px-6 py-24 md:py-36 text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full text-sm text-[#a0a0b8] mb-8">
                <HiOutlineSparkles className="text-[#6c63ff]" />
                AI-Powered Resume Assistant
              </div>

              <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6">
                Chat with my{" "}
                <span className="gradient-text">Resume</span>
              </h1>

              <p className="text-lg md:text-xl text-[#a0a0b8] max-w-2xl mx-auto mb-10 leading-relaxed">
                Have questions about my skills, experience, or projects? My AI assistant
                knows everything about my professional background and is ready to help.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link href="/chat">
                  <button className="btn-primary text-lg px-8 py-4 flex items-center gap-3 animate-pulse-glow">
                    <HiOutlineChat className="text-xl" />
                    Start Chatting
                  </button>
                </Link>
                <Link href="/admin/login">
                  <button className="btn-ghost text-lg px-8 py-4">
                    Admin Panel
                  </button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="max-w-6xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How it <span className="gradient-text">Works</span>
            </h2>
            <p className="text-[#a0a0b8] text-lg max-w-xl mx-auto">
              A seamless AI experience built for professional interactions.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="glass glass-hover rounded-2xl p-6 cursor-default transition-all duration-300 group"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
                  style={{
                    background: "linear-gradient(135deg, rgba(108,99,255,0.2), rgba(168,85,247,0.2))",
                  }}
                >
                  <f.icon className="text-[#6c63ff] text-xl" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-[#a0a0b8] leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-4xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass rounded-3xl p-12 text-center glow-border"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to <span className="gradient-text">Learn More</span>?
            </h2>
            <p className="text-[#a0a0b8] text-lg mb-8 max-w-lg mx-auto">
              Ask anything about my professional background. The AI assistant is
              available 24/7.
            </p>
            <Link href="/chat">
              <button className="btn-primary text-lg px-10 py-4">
                Ask a Question →
              </button>
            </Link>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[rgba(255,255,255,0.05)] py-8 text-center text-sm text-[#6b6b80]">
          <p>Powered by ResumeAI — AI-Powered Resume Assistant</p>
        </footer>
      </main>
    </>
  );
}
