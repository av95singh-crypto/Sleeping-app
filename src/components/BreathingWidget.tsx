import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Wind, Play, Pause, RotateCcw, ShieldCheck } from "lucide-react";

type BreathingTechnique = "478" | "coherent";

interface TechniqueDetails {
  name: string;
  description: string;
  steps: { state: "inhale" | "hold" | "exhale"; duration: number; text: string; color: string }[];
}

const TECHNIQUES: Record<BreathingTechnique, TechniqueDetails> = {
  "478": {
    name: "4-7-8 Dr. Weil Method",
    description: "Acts as a natural tranquilizer for the nervous system. Promotes rapid sleep.",
    steps: [
      { state: "inhale", duration: 4, text: "Breathe in through nose...", color: "from-teal-500/30 to-teal-400/10 border-teal-500" },
      { state: "hold", duration: 7, text: "Hold your breath...", color: "from-indigo-500/30 to-indigo-400/10 border-indigo-500" },
      { state: "exhale", duration: 8, text: "Sigh out slowly through mouth...", color: "from-sky-500/30 to-sky-400/10 border-sky-500" }
    ]
  },
  "coherent": {
    name: "Coherent Equalizer (5-5)",
    description: "Balances heart rate variability and blood pressure for calm, restorative relaxation.",
    steps: [
      { state: "inhale", duration: 5, text: "Inhale slowly...", color: "from-teal-500/30 to-teal-400/10 border-teal-500" },
      { state: "exhale", duration: 5, text: "Exhale gently...", color: "from-sky-500/30 to-sky-400/10 border-sky-500" }
    ]
  }
};

export default function BreathingWidget() {
  const [technique, setTechnique] = useState<BreathingTechnique>("478");
  const [sessionDuration, setSessionDuration] = useState(240); // 4 minutes default for natural civilian sleep
  const [isActive, setIsActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TECHNIQUES["478"].steps[0].duration);
  const [sessionTimeLeft, setSessionTimeLeft] = useState(240); // 4 minutes session timer
  const [completedCycles, setCompletedCycles] = useState(0);

  const timerRef = useRef<any>(null);
  const sessionTimerRef = useRef<any>(null);

  const currentTechnique = TECHNIQUES[technique];
  const currentStep = currentTechnique.steps[stepIndex];

  // Handle step completion
  useEffect(() => {
    if (!isActive) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Move to next step
          const nextIndex = (stepIndex + 1) % currentTechnique.steps.length;
          setStepIndex(nextIndex);
          
          // If we rolled over to 0, a cycle completed
          if (nextIndex === 0) {
            setCompletedCycles((c) => c + 1);
          }
          
          return currentTechnique.steps[nextIndex].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, stepIndex, technique]);

  // Handle session timer (2 minutes total)
  useEffect(() => {
    if (!isActive) return;

    sessionTimerRef.current = setInterval(() => {
      setSessionTimeLeft((prev) => {
        if (prev <= 1) {
          setIsActive(false);
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
    };
  }, [isActive]);

  const handleStartStop = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setStepIndex(0);
    setTimeLeft(currentTechnique.steps[0].duration);
    setSessionTimeLeft(sessionDuration);
    setCompletedCycles(0);
    if (timerRef.current) clearInterval(timerRef.current);
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
  };

  const handleTechniqueChange = (tech: BreathingTechnique) => {
    setIsActive(false);
    setTechnique(tech);
    setStepIndex(0);
    setTimeLeft(TECHNIQUES[tech].steps[0].duration);
    setCompletedCycles(0);
    setSessionTimeLeft(sessionDuration);
    if (timerRef.current) clearInterval(timerRef.current);
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
  };

  const handleDurationChange = (durationSecs: number) => {
    setIsActive(false);
    setSessionDuration(durationSecs);
    setSessionTimeLeft(durationSecs);
    setStepIndex(0);
    setTimeLeft(currentTechnique.steps[0].duration);
    setCompletedCycles(0);
    if (timerRef.current) clearInterval(timerRef.current);
    if (sessionTimerRef.current) clearInterval(sessionTimerRef.current);
  };

  // Determine circle scale based on breathing state
  const getScale = () => {
    if (!isActive) return 1.0;
    if (currentStep.state === "inhale") {
      // Scale from 1.0 up to 1.75 as inhale progresses
      const duration = currentStep.duration;
      const progress = (duration - timeLeft) / duration;
      return 1.0 + progress * 0.75;
    } else if (currentStep.state === "hold") {
      return 1.75; // Stay expanded during hold
    } else {
      // Scale down from 1.75 to 1.0 as exhale progresses
      const duration = currentStep.duration;
      const progress = (duration - timeLeft) / duration;
      return 1.75 - progress * 0.75;
    }
  };

  // Formatter for session minutes
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-slate-800/80 shadow-2xl flex flex-col items-center justify-between min-h-[460px] transition-all duration-300" id="breathing-widget">
      {/* Header Controls */}
      <div className="w-full text-center space-y-3">
        <div className="flex justify-between items-center gap-2">
          <h2 className="font-sans text-base sm:text-lg font-medium text-slate-100 flex items-center gap-2">
            <Wind className="w-5 h-5 text-teal-400 shrink-0" />
            <span>{sessionDuration / 60}-Min Breathing Routine</span>
          </h2>
          <div className="flex items-center gap-1.5">
            <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[10px]" title="Select Session Duration">
              {[120, 240, 480].map((dur) => (
                <button
                  key={dur}
                  onClick={() => handleDurationChange(dur)}
                  className={`px-2 py-0.5 rounded font-semibold cursor-pointer transition-all ${
                    sessionDuration === dur
                      ? "bg-teal-500 text-slate-950"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {dur / 60}m
                </button>
              ))}
            </div>
            <div className="bg-slate-800/60 px-2.5 py-1 rounded-full border border-slate-700/50 flex items-center gap-1.5" id="session-timer-badge">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="font-mono text-xs font-semibold text-emerald-300">{formatTime(sessionTimeLeft)}</span>
            </div>
          </div>
        </div>

        {/* Breathing cycle selector */}
        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => handleTechniqueChange("478")}
            className={`py-1.5 px-3 rounded-lg font-sans text-xs font-medium transition-all duration-200 cursor-pointer ${
              technique === "478"
                ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
            id="btn-tech-478"
          >
            4-7-8 Sleep Method
          </button>
          <button
            onClick={() => handleTechniqueChange("coherent")}
            className={`py-1.5 px-3 rounded-lg font-sans text-xs font-medium transition-all duration-200 cursor-pointer ${
              technique === "coherent"
                ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30"
                : "text-slate-400 hover:text-slate-200"
            }`}
            id="btn-tech-coherent"
          >
            Coherent 5-5 Rate
          </button>
        </div>
        <p className="font-sans text-xs text-slate-400 max-w-sm mx-auto">
          {currentTechnique.description}
        </p>
      </div>

      {/* Main Breathing Circle Stage */}
      <div className="relative my-8 flex items-center justify-center w-64 h-64" id="breathing-stage">
        {/* Outer ambient glow based on state */}
        <div className="absolute inset-0 bg-indigo-500/5 rounded-full blur-3xl animate-pulse"></div>

        {/* Dynamic expanding circle */}
        <motion.div
          animate={{ scale: getScale() }}
          transition={{ duration: isActive && currentStep.state !== "hold" ? 1 : 0.4, ease: "linear" }}
          className={`w-32 h-32 rounded-full border-2 bg-gradient-to-b shadow-[0_0_50px_rgba(20,184,166,0.15)] flex flex-col items-center justify-center text-center transition-all duration-500 ${currentStep.color}`}
          id="expanding-breathing-ring"
        >
          {/* Internal ripple ring */}
          {isActive && currentStep.state === "inhale" && (
            <span className="absolute inset-0 rounded-full border border-teal-400/20 animate-ping opacity-60"></span>
          )}
        </motion.div>

        {/* Text cues overlay */}
        <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none select-none z-10 space-y-1">
          <AnimatePresence mode="wait">
            <motion.span
              key={currentStep.state}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.3 }}
              className={`font-sans text-xs uppercase tracking-widest font-bold ${
                currentStep.state === "inhale" ? "text-teal-300" : currentStep.state === "hold" ? "text-indigo-300" : "text-sky-300"
              }`}
            >
              {currentStep.state}
            </motion.span>
          </AnimatePresence>
          
          <span className="font-mono text-3xl font-extrabold text-white leading-none">
            {timeLeft}
          </span>
          
          <span className="font-sans text-[10px] text-slate-400">
            seconds
          </span>
        </div>
      </div>

      {/* Live Guide text and Controls */}
      <div className="w-full text-center space-y-5">
        <div className="h-6">
          <p className="font-sans text-sm font-medium text-slate-200">
            {isActive ? currentStep.text : "Click start to begin breathing cycle"}
          </p>
        </div>

        {/* Controls */}
        <div className="flex justify-center items-center gap-4">
          <button
            onClick={handleReset}
            className="p-3 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 transition-all cursor-pointer"
            id="breathing-reset-btn"
            title="Reset timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={handleStartStop}
            className={`px-8 py-3 rounded-full font-sans text-sm font-semibold flex items-center gap-2 border shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer ${
              isActive
                ? "bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20"
                : "bg-teal-500 text-slate-950 border-teal-400 hover:bg-teal-400 shadow-teal-500/10"
            }`}
            id="breathing-start-btn"
          >
            {isActive ? (
              <>
                <Pause className="w-4 h-4 fill-current" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                {sessionTimeLeft === sessionDuration ? "Start Session" : "Resume"}
              </>
            )}
          </button>
        </div>

        {sessionTimeLeft === 0 ? (
          <div className="flex items-center justify-center gap-1.5 text-emerald-400 font-sans text-xs animate-bounce" id="breathing-success">
            <ShieldCheck className="w-4 h-4" />
            <span>{sessionDuration / 60} minutes complete. Your mind and body are prepared for deep sleep.</span>
          </div>
        ) : (
          <div className="text-[11px] text-slate-500 font-sans" id="cycles-count">
            Completed: <span className="font-semibold text-slate-400">{completedCycles} cycles</span>
          </div>
        )}
      </div>
    </div>
  );
}
