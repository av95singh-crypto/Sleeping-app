import React, { useState, useEffect } from "react";
import { getAudioEngine } from "../utils/audio";
import { SoundState } from "../types";
import { Headphones, Sparkles, Waves, VolumeX, Volume2 } from "lucide-react";

export default function SoundscapeWidget() {
  const [sound, setSound] = useState<SoundState>({
    isPlaying: false,
    brownVolume: 0.5,
    thetaVolume: 0.4,
    chimesVolume: 0.3
  });

  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    // Check for web audio support
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) {
      setIsSupported(false);
    }

    return () => {
      // Cleanup audio engine on unmount
      getAudioEngine().stopAll();
    };
  }, []);

  const handleTogglePlay = async () => {
    try {
      const engine = getAudioEngine();
      if (sound.isPlaying) {
        engine.stopAll();
        setSound(prev => ({ ...prev, isPlaying: false }));
      } else {
        await engine.init();
        engine.setBrownVolume(sound.brownVolume);
        engine.setThetaVolume(sound.thetaVolume);
        engine.setChimesVolume(sound.chimesVolume);
        setSound(prev => ({ ...prev, isPlaying: true }));
      }
    } catch (e) {
      console.error(e);
      alert("Please interact with the page to start audio.");
    }
  };

  const handleVolumeChange = (type: "brown" | "theta" | "chimes", value: number) => {
    const engine = getAudioEngine();
    if (type === "brown") {
      setSound(prev => ({ ...prev, brownVolume: value }));
      if (sound.isPlaying) engine.setBrownVolume(value);
    } else if (type === "theta") {
      setSound(prev => ({ ...prev, thetaVolume: value }));
      if (sound.isPlaying) engine.setThetaVolume(value);
    } else {
      setSound(prev => ({ ...prev, chimesVolume: value }));
      if (sound.isPlaying) engine.setChimesVolume(value);
    }
  };

  if (!isSupported) {
    return (
      <div className="p-6 bg-slate-900/50 rounded-2xl border border-rose-500/30 text-rose-300 text-center" id="soundscape-unsupported">
        <p className="font-sans text-sm">Your browser doesn't support the Web Audio API. Try Chrome, Safari, or Firefox.</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl border border-slate-800/80 shadow-2xl transition-all duration-300" id="soundscape-widget">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="font-sans text-lg font-medium text-slate-100 flex items-center gap-2">
            <Headphones className="w-5 h-5 text-indigo-400" />
            Binaural Soundscape
          </h2>
          <p className="font-sans text-xs text-slate-400 mt-1">
            Synthesized frequencies designed to slow down brainwaves.
          </p>
        </div>

        <button
          onClick={handleTogglePlay}
          className={`px-5 py-2.5 rounded-full font-sans text-sm font-medium transition-all duration-300 flex items-center gap-2 cursor-pointer ${
            sound.isPlaying
              ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30"
              : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20"
          }`}
          id="soundscape-toggle-btn"
        >
          {sound.isPlaying ? (
            <>
              <VolumeX className="w-4 h-4" />
              Mute Sounds
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 animate-pulse" />
              Activate Sounds
            </>
          )}
        </button>
      </div>

      <div className="space-y-6">
        {/* Brown Noise */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-300 font-sans">
            <span className="flex items-center gap-1.5 font-medium">
              <Waves className="w-3.5 h-3.5 text-sky-400" />
              Brownian Rumbling (Deep Noise)
            </span>
            <span className="font-mono text-slate-400">{Math.round(sound.brownVolume * 100)}%</span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={sound.brownVolume}
              onChange={(e) => handleVolumeChange("brown", parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              id="slider-brown"
              aria-label="Brownian noise volume"
            />
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">
            Low-frequency rumble that calms overactive thinking & blocks out environmental distractions.
          </p>
        </div>

        {/* Binaural beats */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-300 font-sans">
            <span className="flex items-center gap-1.5 font-medium">
              <Headphones className="w-3.5 h-3.5 text-indigo-400" />
              Theta Binaural Beat (4Hz - Use Headphones)
            </span>
            <span className="font-mono text-slate-400">{Math.round(sound.thetaVolume * 100)}%</span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={sound.thetaVolume}
              onChange={(e) => handleVolumeChange("theta", parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              id="slider-theta"
              aria-label="Binaural beats volume"
            />
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">
            100Hz Left / 104Hz Right frequencies that encourage the brain to match deep 4Hz sleep states.
          </p>
        </div>

        {/* Procedural Chimes */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-300 font-sans">
            <span className="flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Ethereal Dream Chimes (Procedural)
            </span>
            <span className="font-mono text-slate-400">{Math.round(sound.chimesVolume * 100)}%</span>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={sound.chimesVolume}
              onChange={(e) => handleVolumeChange("chimes", parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              id="slider-chimes"
              aria-label="Dream chimes volume"
            />
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">
            Gentle mathematical chime strikes playing a randomized pentatonic pattern to gently anchor your mind.
          </p>
        </div>
      </div>
    </div>
  );
}
