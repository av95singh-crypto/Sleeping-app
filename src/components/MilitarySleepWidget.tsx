import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BodyZone } from "../types";
import { Shield, Sparkles, CheckCircle2, ChevronRight, RefreshCw, EyeOff } from "lucide-react";

const INITIAL_ZONES: BodyZone[] = [
  {
    id: "face",
    name: "1. Unclench Face & Jaw",
    instruction: "Relax all 43 muscles in your face. Smooth your forehead, relax your eyelids, open your mouth slightly, and let your tongue rest loosely.",
    completed: false
  },
  {
    id: "shoulders",
    name: "2. Drop Shoulders & Arms",
    instruction: "Drop your shoulders as low as possible to release tension. Let your left arm go completely limp, then your right arm, down to your fingers.",
    completed: false
  },
  {
    id: "torso",
    name: "3. Soften Chest & Abdomen",
    instruction: "Exhale deeply and let your chest go soft. Release any tension in your ribcage, stomach, and lower back. Feel yourself sink.",
    completed: false
  },
  {
    id: "legs",
    name: "4. Heaviness in Legs",
    instruction: "Relax your left thigh, calf, ankle, and toes. Feel the weight sink. Now repeat on your right leg. Let both legs feel like heavy sandbags.",
    completed: false
  },
  {
    id: "mind",
    name: "5. Clear Your Mind (10s)",
    instruction: "Clear your thoughts. Picture yourself lying in a dark canoe on a calm lake under a starry sky, or repeat 'don't think, don't think' for 10 seconds.",
    completed: false
  }
];

export default function MilitarySleepWidget() {
  const [zones, setZones] = useState<BodyZone[]>(INITIAL_ZONES);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleRelaxZone = (index: number) => {
    setZones(prev => prev.map((z, idx) => idx === index ? { ...z, completed: true } : z));
    if (index < zones.length - 1) {
      setCurrentIndex(index + 1);
    } else {
      setCurrentIndex(zones.length); // Finished all
    }
  };

  const handleReset = () => {
    setZones(INITIAL_ZONES);
    setCurrentIndex(0);
  };

  const currentZone = zones[currentIndex];
  const allCompleted = currentIndex === zones.length;
  const progressPercent = (zones.filter(z => z.completed).length / zones.length) * 100;

  return (
    <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-slate-800/80 shadow-2xl flex flex-col justify-between min-h-[460px] transition-all duration-300" id="military-sleep-widget">
      <div>
        <div className="flex justify-between items-center mb-2">
          <h2 className="font-sans text-lg font-medium text-slate-100 flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-400" />
            2-to-4 Min Body Release Scan
          </h2>
          <span className="font-mono text-xs text-indigo-300 font-semibold bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/20">
            {allCompleted ? "Complete" : `${currentIndex + 1}/${zones.length}`}
          </span>
        </div>
        <p className="font-sans text-xs text-slate-400 mb-6">
          Systematic physical relaxation technique designed by flight surgeons to release body tension and induce sleep in 2 to 4 minutes.
        </p>

        {/* Progress bar */}
        <div className="w-full bg-slate-950 h-1.5 rounded-full mb-6 overflow-hidden border border-slate-800">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            className="h-full bg-indigo-500"
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* Dynamic step area */}
        <div className="relative min-h-[200px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {!allCompleted ? (
              <motion.div
                key={currentZone.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="w-full space-y-4"
              >
                <div className="bg-slate-950/40 border border-slate-800/60 p-5 rounded-xl space-y-3">
                  <h3 className="font-sans text-sm font-semibold text-slate-100 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    {currentZone.name}
                  </h3>
                  <p className="font-sans text-sm text-slate-300 leading-relaxed">
                    {currentZone.instruction}
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="completed"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full text-center space-y-4 py-4"
              >
                <div className="inline-flex p-4 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 mb-2">
                  <CheckCircle2 className="w-10 h-10 animate-pulse" />
                </div>
                <h3 className="font-sans text-base font-bold text-slate-100">
                  Full Body Tension Released
                </h3>
                <p className="font-sans text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
                  Your physical chassis is completely relaxed. Clear your thoughts. If any words creep into your mind, gently push them out. Let yourself float away.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer controls */}
      <div className="mt-6 flex gap-3">
        {allCompleted ? (
          <button
            onClick={handleReset}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 rounded-xl font-sans text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
            id="military-reset-btn"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Restart Muscle Scan
          </button>
        ) : (
          <>
            <button
              onClick={() => handleRelaxZone(currentIndex)}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/10 rounded-xl font-sans text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
              id="military-complete-btn"
            >
              I Feel Relaxed Here
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
