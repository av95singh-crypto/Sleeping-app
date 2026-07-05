export interface SleepJourney {
  title: string;
  story: string;
  guidedSteps: string[];
  affirmation: string;
}

export type SleepThemeId = "celestial" | "rainforest" | "cabin" | "undersea" | "fireplace";

export interface SleepTheme {
  id: SleepThemeId;
  name: string;
  icon: string;
  description: string;
  colorClass: string;
  promptSuggestion: string;
}

export interface SoundState {
  isPlaying: boolean;
  brownVolume: number;
  thetaVolume: number;
  chimesVolume: number;
}

export interface BodyZone {
  id: string;
  name: string;
  instruction: string;
  completed: boolean;
}
