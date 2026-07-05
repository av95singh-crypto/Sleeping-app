import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SleepJourney, SleepThemeId, SleepTheme } from "../types";
import { Sparkles, Play, Pause, Square, AlertCircle, RefreshCw, Volume2, Mic } from "lucide-react";

const THEMES: SleepTheme[] = [
  {
    id: "celestial",
    name: "Celestial Space",
    icon: "🪐",
    description: "Drift in a weightless vessel amongst glowing nebulae and distant starlight.",
    colorClass: "border-purple-500/25 bg-purple-950/10 text-purple-300",
    promptSuggestion: "celestial space voyage with weightless floating, quiet hum of a cabin"
  },
  {
    id: "rainforest",
    name: "Ancient Rainforest",
    icon: "🌿",
    description: "Nestled in a treehouse under a canopy of broad leaves with gentle tropical rain.",
    colorClass: "border-emerald-500/25 bg-emerald-950/10 text-emerald-300",
    promptSuggestion: "ancient rainforest canopy with warm rain pattering, soft cricket chorus"
  },
  {
    id: "cabin",
    name: "Cozy Cabin Fire",
    icon: "🏡",
    description: "A fireplace crackling softly on a stormy night, under a weighted, warm blanket.",
    colorClass: "border-amber-500/25 bg-amber-950/10 text-amber-300",
    promptSuggestion: "cozy log cabin with a soft crackling wood fireplace and distant mountain wind"
  },
  {
    id: "undersea",
    name: "Deep Ocean Abyss",
    icon: "🐋",
    description: "Submerged in a warm capsule, watching slow rhythmic tides and glowing creatures.",
    colorClass: "border-cyan-500/25 bg-cyan-950/10 text-cyan-300",
    promptSuggestion: "rhythmic ocean abyss, weightless drift inside a warm glass dome capsule"
  }
];

export default function AiJourneyWidget() {
  const [selectedTheme, setSelectedTheme] = useState<SleepThemeId>("celestial");
  const [personalization, setPersonalization] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [journey, setJourney] = useState<SleepJourney | null>(null);

  // Speech Synthesis state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      setSpeechSupported(true);
      
      const loadVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        // Filter for English or reasonable language voices
        const filtered = availableVoices.filter(v => v.lang.startsWith("en"));
        setVoices(filtered.length > 0 ? filtered : availableVoices);
        
        // Try to pick a default voice (e.g., Google US English, Premium, or just any voice)
        const def = filtered.find(v => v.name.includes("Google") || v.name.includes("Natural")) || filtered[0];
        if (def) setSelectedVoice(def.name);
      };

      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }

    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setJourney(null);
    
    // Stop any speech
    if (speechSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
    }

    const themeObj = THEMES.find(t => t.id === selectedTheme);

    try {
      const response = await fetch("/api/sleep-journey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: themeObj?.promptSuggestion || selectedTheme,
          personalization: personalization.trim()
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to generate your sleep journey.");
      }

      const data: SleepJourney = await response.json();
      setJourney(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred. Please check your network.");
    } finally {
      setLoading(false);
    }
  };

  // Browser Speech Synthesis controls
  const speakJourney = () => {
    if (!speechSupported || !journey) return;

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsSpeaking(true);
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.cancel();

    // Combine story, steps and affirmation for a seamless reading experience
    const textToRead = `${journey.title}. ... ${journey.story} ... Here are your relaxation steps. ... ${journey.guidedSteps.join(". ... ")} ... Gently repeat this affirmation in your mind: ... ${journey.affirmation}`;

    const utterance = new SpeechSynthesisUtterance(textToRead);
    
    // Attempt to set selected voice
    if (selectedVoice) {
      const voiceObj = voices.find(v => v.name === selectedVoice);
      if (voiceObj) utterance.voice = voiceObj;
    }

    // Relaxing speed parameters: very slow and deeply soothing
    utterance.rate = 0.75; 
    utterance.pitch = 0.9;

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
    setIsPaused(false);
  };

  const pauseSpeaking = () => {
    if (!speechSupported) return;
    window.speechSynthesis.pause();
    setIsSpeaking(false);
    setIsPaused(true);
  };

  const stopSpeaking = () => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-slate-800/80 shadow-2xl flex flex-col justify-between min-h-[460px] transition-all duration-300" id="ai-journey-widget">
      <div className="space-y-6">
        <div>
          <h2 className="font-sans text-lg font-medium text-slate-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            AI Personalized Bedtime Journey
          </h2>
          <p className="font-sans text-xs text-slate-400 mt-1">
            Generates custom, clinical-grade bedtime scripts based on your current emotional state or day.
          </p>
        </div>

        {!journey && !loading && (
          <div className="space-y-5" id="ai-journey-form">
            {/* Theme Selector */}
            <div className="space-y-2">
              <label className="font-sans text-xs font-semibold text-slate-300">Choose Sleep Environment</label>
              <div className="grid grid-cols-2 gap-3">
                {THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => setSelectedTheme(theme.id)}
                    className={`p-3 rounded-xl border text-left flex flex-col justify-between h-24 transition-all duration-300 hover:border-slate-600 cursor-pointer ${
                      selectedTheme === theme.id
                        ? `border-indigo-500 bg-indigo-950/10 ${theme.colorClass.split(" ")[2]}`
                        : "border-slate-800 bg-slate-950/30 text-slate-400"
                    }`}
                  >
                    <span className="text-xl">{theme.icon}</span>
                    <div>
                      <h4 className="font-sans text-xs font-semibold text-slate-200">{theme.name}</h4>
                      <p className="text-[10px] text-slate-500 truncate w-full">{theme.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Input */}
            <div className="space-y-2">
              <label htmlFor="custom-personalization" className="font-sans text-xs font-semibold text-slate-300">
                Personalization (Optional)
              </label>
              <input
                id="custom-personalization"
                type="text"
                placeholder="e.g. I have a busy mind, stressed about tomorrow's presentation"
                value={personalization}
                onChange={(e) => setPersonalization(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-all"
              />
            </div>

            <button
              onClick={handleGenerate}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-sans text-xs font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/10 cursor-pointer"
              id="ai-generate-btn"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Generate Sleep Journey
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 space-y-4" id="ai-journey-loading">
            <div className="relative flex items-center justify-center">
              <div className="w-12 h-12 rounded-full border-4 border-indigo-500/10 border-t-indigo-500 animate-spin"></div>
              <div className="absolute w-6 h-6 rounded-full bg-indigo-500/20 animate-ping"></div>
            </div>
            <div className="text-center space-y-1">
              <h3 className="font-sans text-sm font-semibold text-slate-200">Writing your sleep induction...</h3>
              <p className="font-sans text-[10px] text-slate-500 max-w-[200px]">
                Gemini is composing custom soothing imagery and muscle relaxation steps.
              </p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl flex items-start gap-3" id="ai-journey-error">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h4 className="font-sans text-xs font-semibold text-rose-300">Generation Failed</h4>
              <p className="font-sans text-[11px] text-rose-400/80 leading-relaxed">{error}</p>
              <button
                onClick={handleGenerate}
                className="flex items-center gap-1.5 font-sans text-[10px] font-bold text-rose-300 bg-rose-500/20 px-2.5 py-1 rounded-md hover:bg-rose-500/30 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                Retry Connection
              </button>
            </div>
          </div>
        )}

        {/* Render Journey Result */}
        {journey && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
            id="ai-journey-results"
          >
            {/* Title & Speech Controls */}
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="font-sans text-[10px] text-indigo-400 uppercase tracking-widest font-bold">Your Custom Path</span>
                <h3 className="font-sans text-base font-semibold text-slate-100">{journey.title}</h3>
              </div>
              
              {speechSupported && (
                <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                  {isSpeaking ? (
                    <button
                      onClick={pauseSpeaking}
                      className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-900 rounded cursor-pointer"
                      title="Pause reading"
                    >
                      <Pause className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      onClick={speakJourney}
                      className="p-1.5 text-indigo-400 hover:text-indigo-300 hover:bg-slate-900 rounded flex items-center gap-1 cursor-pointer"
                      title="Read to me"
                    >
                      <Play className="w-3.5 h-3.5 fill-indigo-400" />
                      <span className="text-[10px] font-bold pr-1">Read</span>
                    </button>
                  )}
                  {(isSpeaking || isPaused) && (
                    <button
                      onClick={stopSpeaking}
                      className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-slate-900 rounded cursor-pointer"
                      title="Stop reading"
                    >
                      <Square className="w-3.5 h-3.5 fill-rose-400" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Narrative Story */}
            <div className="bg-slate-950/40 border border-slate-800/50 p-4 rounded-xl">
              <p className="font-sans text-xs text-slate-300 leading-relaxed text-justify whitespace-pre-wrap italic">
                "{journey.story}"
              </p>
            </div>

            {/* Guided steps */}
            <div className="space-y-2">
              <h4 className="font-sans text-[11px] font-bold text-slate-400 uppercase tracking-wider">Theme Specific Muscle-Scan</h4>
              <div className="space-y-1.5">
                {journey.guidedSteps.map((step, idx) => (
                  <div key={idx} className="flex gap-2.5 items-start text-xs text-slate-300 leading-normal">
                    <span className="w-4 h-4 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-[9px] font-mono font-bold text-indigo-300 shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Affirmation */}
            <div className="border-l-2 border-emerald-500/50 pl-3 py-1">
              <p className="font-sans text-xs font-semibold text-emerald-300">
                "{journey.affirmation}"
              </p>
            </div>

            {/* Custom voice selector */}
            {speechSupported && voices.length > 0 && (
              <div className="flex justify-between items-center text-[10px] text-slate-500">
                <span className="flex items-center gap-1">
                  <Mic className="w-3 h-3" />
                  Sleep Voice Narrator:
                </span>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="bg-slate-950 text-slate-400 border border-slate-800 rounded px-1.5 py-0.5 outline-none max-w-[150px] truncate"
                  aria-label="Select voice narrator"
                >
                  {voices.map((voice) => (
                    <option key={voice.name} value={voice.name}>
                      {voice.name.replace("Google", "").replace("Microsoft", "").trim()}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={() => {
                setJourney(null);
                stopSpeaking();
              }}
              className="w-full py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl font-sans text-xs font-medium transition-all cursor-pointer"
              id="ai-reset-btn"
            >
              Configure New Journey
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
