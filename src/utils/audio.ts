// Web Audio API Sleep Synthesizer for 2-Minute Sleep AI
// Generates deep sleep-inducing sounds: Brown Noise, Theta Binaural Beats, and Procedural Dream Chimes.

class SleepAudioEngine {
  private ctx: AudioContext | null = null;
  
  // Node references
  private brownSource: AudioBufferSourceNode | null = null;
  private brownGain: GainNode | null = null;
  
  private leftOsc: OscillatorNode | null = null;
  private rightOsc: OscillatorNode | null = null;
  private binauralGain: GainNode | null = null;
  
  private chimesGain: GainNode | null = null;
  private chimeTimerId: any = null;
  
  // Pentatonic scale (C, D, E, G, A across octaves 4 and 5)
  private readonly chimeScale = [
    261.63, 293.66, 329.63, 392.00, 440.00, // C4 - A4
    523.25, 587.33, 659.25, 783.99, 880.00, // C5 - A5
    1046.50, 1174.66, 1318.51, 1567.98, 1760.00 // C6 - A6
  ];

  constructor() {}

  // Initialize and start audio context on user interaction
  public async init() {
    if (this.ctx) return;

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) {
      throw new Error("Web Audio API is not supported in this browser");
    }

    this.ctx = new AudioContextClass();
    
    // Resume context if suspended (browser security)
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }

    // Set up main buses
    this.brownGain = this.ctx.createGain();
    this.brownGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.brownGain.connect(this.ctx.destination);

    this.binauralGain = this.ctx.createGain();
    this.binauralGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.binauralGain.connect(this.ctx.destination);

    this.chimesGain = this.ctx.createGain();
    this.chimesGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.chimesGain.connect(this.ctx.destination);

    // Initialize Brown Noise & Binaural Beats
    this.startBrownNoise();
    this.startBinauralBeats();
    this.startDreamChimesLoop();
  }

  // Generate 10 seconds of brown noise buffer and play on loop
  private startBrownNoise() {
    if (!this.ctx || !this.brownGain) return;

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = 10 * sampleRate; // 10 seconds
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Brownian integration filter
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // Amplify slightly for presence
    }

    this.brownSource = this.ctx.createBufferSource();
    this.brownSource.buffer = buffer;
    this.brownSource.loop = true;
    this.brownSource.connect(this.brownGain);
    this.brownSource.start(0);
  }

  // Generate Theta Binaural Beats: 100Hz Left, 104Hz Right -> 4Hz Theta beat
  private startBinauralBeats() {
    if (!this.ctx || !this.binauralGain) return;

    // Left Ear Oscillator (100 Hz Sine)
    this.leftOsc = this.ctx.createOscillator();
    this.leftOsc.type = "sine";
    this.leftOsc.frequency.setValueAtTime(100, this.ctx.currentTime);

    // Right Ear Oscillator (104 Hz Sine)
    this.rightOsc = this.ctx.createOscillator();
    this.rightOsc.type = "sine";
    this.rightOsc.frequency.setValueAtTime(104, this.ctx.currentTime);

    // Pans
    const leftPanner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    const rightPanner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

    if (leftPanner && rightPanner) {
      leftPanner.pan.setValueAtTime(-1, this.ctx.currentTime);
      rightPanner.pan.setValueAtTime(1, this.ctx.currentTime);

      this.leftOsc.connect(leftPanner);
      leftPanner.connect(this.binauralGain);

      this.rightOsc.connect(rightPanner);
      rightPanner.connect(this.binauralGain);
    } else {
      // Fallback if StereoPanner is not supported
      this.leftOsc.connect(this.binauralGain);
      this.rightOsc.connect(this.binauralGain);
    }

    this.leftOsc.start(0);
    this.rightOsc.start(0);
  }

  // Starts a procedural scheduler loop for gentle pentatonic chiming
  private startDreamChimesLoop() {
    const playNextChime = () => {
      // Trigger a random chime every 3.5 to 8 seconds
      const delay = 3500 + Math.random() * 4500;
      this.chimeTimerId = setTimeout(() => {
        this.triggerSingleChime();
        playNextChime();
      }, delay);
    };
    playNextChime();
  }

  // Create and play a mathematically synthesisized bell/chime
  private triggerSingleChime() {
    if (!this.ctx || !this.chimesGain) return;

    // Select random frequency from pentatonic scale
    const freq = this.chimeScale[Math.floor(Math.random() * this.chimeScale.length)];
    const now = this.ctx.currentTime;

    // Carrier Oscillator
    const carrier = this.ctx.createOscillator();
    carrier.type = "sine";
    carrier.frequency.setValueAtTime(freq, now);

    // FM Modulator (adds a subtle metalic chime vibration)
    const modulator = this.ctx.createOscillator();
    modulator.type = "sine";
    modulator.frequency.setValueAtTime(freq * 1.5, now);

    const modGain = this.ctx.createGain();
    modGain.gain.setValueAtTime(freq * 0.2, now);

    // Dynamic Volume Envelope for slow, glassy attack and ultra-long exponential decay
    const chimeNode = this.ctx.createGain();
    chimeNode.gain.setValueAtTime(0, now);
    chimeNode.gain.linearRampToValueAtTime(0.3, now + 0.15); // Glassy attack
    chimeNode.gain.exponentialRampToValueAtTime(0.0001, now + 4.5); // Warm, fading tail

    // Lowpass filter to smooth the resonance
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq * 3, now);
    filter.Q.setValueAtTime(1.5, now);

    // Connections
    modulator.connect(modGain);
    modGain.connect(carrier.frequency);

    carrier.connect(filter);
    filter.connect(chimeNode);
    chimeNode.connect(this.chimesGain);

    // Start & Stop
    modulator.start(now);
    carrier.start(now);

    modulator.stop(now + 5.0);
    carrier.stop(now + 5.0);
  }

  // Volume controls (normalized 0 to 1)
  public setBrownVolume(volume: number) {
    if (this.ctx && this.brownGain) {
      this.brownGain.gain.setTargetAtTime(volume * 0.8, this.ctx.currentTime, 0.2);
    }
  }

  public setThetaVolume(volume: number) {
    if (this.ctx && this.binauralGain) {
      this.binauralGain.gain.setTargetAtTime(volume * 0.35, this.ctx.currentTime, 0.2);
    }
  }

  public setChimesVolume(volume: number) {
    if (this.ctx && this.chimesGain) {
      this.chimesGain.gain.setTargetAtTime(volume * 0.5, this.ctx.currentTime, 0.2);
    }
  }

  // Fade out and stop all audio
  public stopAll() {
    if (this.chimeTimerId) {
      clearTimeout(this.chimeTimerId);
      this.chimeTimerId = null;
    }

    if (this.ctx) {
      const now = this.ctx.currentTime;
      this.brownGain?.gain.setTargetAtTime(0, now, 0.15);
      this.binauralGain?.gain.setTargetAtTime(0, now, 0.15);
      this.chimesGain?.gain.setTargetAtTime(0, now, 0.15);
    }
  }

  public async close() {
    this.stopAll();
    if (this.ctx) {
      await this.ctx.close();
      this.ctx = null;
    }
  }
}

// Single active instance
let instance: SleepAudioEngine | null = null;

export function getAudioEngine(): SleepAudioEngine {
  if (!instance) {
    instance = new SleepAudioEngine();
  }
  return instance;
}
