import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import SoundscapeWidget from "./components/SoundscapeWidget";
import BreathingWidget from "./components/BreathingWidget";
import MilitarySleepWidget from "./components/MilitarySleepWidget";
import AiJourneyWidget from "./components/AiJourneyWidget";
import { Sparkles, Wind, Shield, Headphones, Moon, MoonStar, Star, HeartHandshake, EyeOff } from "lucide-react";

type SleepTab = "breath-sound" | "military" | "ai-journey";

export default function App() {
  const [activeTab, setActiveTab] = useState<SleepTab>("breath-sound");
  const [stars, setStars] = useState<{ id: number; top: number; left: number; size: number; delay: number }[]>([]);
  const [showSleepPrep, setShowSleepPrep] = useState(true);

  // Generate background starry night effect
  useEffect(() => {
    const generatedStars = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      top: Math.random() * 100,
      left: Math.random() * 100,
      size: Math.random() * 2 + 1,
      delay: Math.random() * 5
    }));
    setStars(generatedStars);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 text-slate-100 flex flex-col relative overflow-hidden" id="app-root">
      {/* Background Starry Night Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-40">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white/70 animate-pulse"
            style={{
              top: `${star.top}%`,
              left: `${star.left}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: `${star.delay}s`,
              animationDuration: `${3 + Math.random() * 4}s`
            }}
          />
        ))}
        {/* Soft Ambient Radial Glows */}
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/2 -right-40 w-[600px] h-[600px] bg-teal-500/5 rounded-full blur-[140px]"></div>
      </div>

      {/* Main Container */}
      <div className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 md:py-12 flex flex-col justify-between z-10 relative">
        
        {/* Top Header */}
        <header className="text-center mb-8 space-y-2 relative" id="main-header">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-950/40 border border-indigo-500/20 rounded-full text-indigo-300 text-xs font-medium backdrop-blur-md">
            <MoonStar className="w-3.5 h-3.5" />
            <span>Scientifically Grounded Sleep Inducers</span>
          </div>
          
          <h1 className="font-sans text-3xl md:text-4xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2 mt-2">
            2-Minute Sleep AI
          </h1>
          <p className="font-sans text-xs md:text-sm text-slate-400 max-w-lg mx-auto">
            Gently anchor your nervous system, release physical tension, and ease overactive thinking to transition into deep sleep in our 2-to-4 minute wind-down routines.
          </p>
        </header>

        {/* Preparation Checklist banner */}
        <AnimatePresence>
          {showSleepPrep && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8 p-4 bg-indigo-950/20 border border-indigo-500/10 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 backdrop-blur-sm"
              id="prep-banner"
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 shrink-0">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-sans text-xs font-bold text-slate-200">How to Fall Asleep in 4 Minutes (Normal Routine):</h3>
                  <p className="font-sans text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    Dim your display, plug in headphones, activate our <strong>Binaural Soundscape</strong> to block external noise, then complete our default <strong>4-Min Guided Breathing</strong> or <strong>AI Bedtime Journey</strong>.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSleepPrep(false)}
                className="text-[10px] font-bold text-slate-400 hover:text-slate-200 bg-slate-900/40 hover:bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg transition-all cursor-pointer shrink-0"
                id="close-prep-btn"
              >
                Let's Begin
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tab Selection Row */}
        <div className="flex justify-center mb-8" id="tab-navigation">
          <div className="flex bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800/80 max-w-md w-full grid grid-cols-3">
            <button
              onClick={() => setActiveTab("breath-sound")}
              className={`py-2.5 px-2 rounded-xl text-xs font-semibold flex flex-col md:flex-row items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
                activeTab === "breath-sound"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/15"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
              }`}
              id="tab-breath-sound-btn"
            >
              <Wind className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Breath & Audio</span>
              <span className="sm:hidden text-[10px]">Breathing</span>
            </button>
            
            <button
              onClick={() => setActiveTab("military")}
              className={`py-2.5 px-2 rounded-xl text-xs font-semibold flex flex-col md:flex-row items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
                activeTab === "military"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/15"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
              }`}
              id="tab-military-btn"
            >
              <Shield className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Body Release</span>
              <span className="sm:hidden text-[10px]">Military</span>
            </button>
            
            <button
              onClick={() => setActiveTab("ai-journey")}
              className={`py-2.5 px-2 rounded-xl text-xs font-semibold flex flex-col md:flex-row items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
                activeTab === "ai-journey"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/15"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
              }`}
              id="tab-ai-journey-btn"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Bedtime</span>
              <span className="sm:hidden text-[10px]">AI Journey</span>
            </button>
          </div>
        </div>

        {/* Tab Panels */}
        <div className="flex-1 relative" id="tab-panels-stage">
          <AnimatePresence mode="wait">
            {activeTab === "breath-sound" && (
              <motion.div
                key="breath-sound"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                <BreathingWidget />
                <SoundscapeWidget />
              </motion.div>
            )}

            {activeTab === "military" && (
              <motion.div
                key="military"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="max-w-xl mx-auto w-full"
              >
                <MilitarySleepWidget />
              </motion.div>
            )}

            {activeTab === "ai-journey" && (
              <motion.div
                key="ai-journey"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="max-w-2xl mx-auto w-full"
              >
                <AiJourneyWidget />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <footer className="text-center mt-12 text-[11px] text-slate-500 font-sans flex flex-col md:flex-row justify-between items-center gap-2 border-t border-slate-900 pt-6" id="main-footer">
          <p>© 2026 Sleep Lab. All rights reserved. Grounded in neuro-acoustic research.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-400 transition-all cursor-pointer">Terms of Peace</span>
            <span className="hover:text-slate-400 transition-all cursor-pointer">Sleep Science</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
