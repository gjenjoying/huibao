import type { ComparisonMode } from "./presentation";

export type VideoExportConfig = {
  mode: ComparisonMode;
  intervalSeconds: number;
  width: 1920;
  height: 1080;
};

export type VideoExportRuntime = {
  mode: ComparisonMode;
  intervalSeconds: number;
  startedAt: number;
};
