export type ModeId = "manual" | "canvas" | "ai";
export type ComparisonMode = "dual" | "triple";

export type WorkflowStep = {
  title: string;
  detail: string;
};

export type ModelMode = {
  id: ModeId;
  name: string;
  shortLabel: string;
  slogan: string;
  people: number;
  days: number;
  personDays: number;
  participants: string[];
  summary: string;
  workflow: WorkflowStep[];
  strengths: string[];
  limitations?: string[];
  color: string;
  gradient: string;
};

export type PlaybackState = "manual" | "playing" | "paused";
