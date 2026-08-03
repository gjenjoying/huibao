"use client";

import { Download, Expand, Minimize2, MousePointer2, Pause, Play, RotateCcw, Square } from "lucide-react";
import type { ComparisonMode, PlaybackState } from "@/types/presentation";
import type { VideoExportRuntime } from "@/types/videoExport";

type Props = {
  mode: ComparisonMode;
  playback: PlaybackState;
  progress: number;
  currentLabel: string;
  isFullscreen: boolean;
  exportRuntime: VideoExportRuntime | null;
  exportElapsedSeconds: number;
  onModeChange: (mode: ComparisonMode) => void;
  onPlay: () => void;
  onPause: () => void;
  onReplay: () => void;
  onManual: () => void;
  onFullscreen: () => void;
  onExport: () => void;
  onStopExport: () => void;
};

function formatDuration(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function PresentationHeader(props: Props) {
  const { mode, playback, progress, currentLabel, isFullscreen, exportRuntime, exportElapsedSeconds } = props;
  const isExporting = Boolean(exportRuntime);
  return (
    <header className="presentation-header">
      <div className="header-brand" aria-label="监督模型智能建模能力升级">
        <span className="brand-mark"><span /></span>
        <span className="brand-copy"><b>监督模型</b><small>智能建模能力升级</small></span>
      </div>

      <div className="header-center">
        <div className="mode-switch" role="group" aria-label="对比范围">
          <button disabled={isExporting} className={mode === "dual" ? "active" : ""} onClick={() => props.onModeChange("dual")}>双模式</button>
          <button disabled={isExporting} className={mode === "triple" ? "active" : ""} onClick={() => props.onModeChange("triple")}>三模式</button>
        </div>
        <div className="playback-state" aria-live="polite">
          <i className={playback === "playing" ? "live" : ""} />
          {isExporting ? `视频导出 · ${currentLabel}` : playback === "playing" ? `自动演示 · ${currentLabel}` : playback === "paused" ? "演示已暂停" : "手动浏览"}
        </div>
      </div>

      <div className="header-actions" aria-label="演示控制">
        <button className="icon-button primary" onClick={props.onPlay} aria-label="自动演示" title="自动演示" disabled={isExporting}><Play size={16} fill="currentColor" /></button>
        <button className="icon-button" onClick={props.onPause} aria-label="暂停" title="暂停" disabled={playback !== "playing" || isExporting}><Pause size={16} /></button>
        <button className="icon-button" onClick={props.onReplay} aria-label="重新播放" title="重新播放" disabled={isExporting}><RotateCcw size={16} /></button>
        <button className="icon-button desktop-only" onClick={props.onManual} aria-label="手动浏览" title="手动浏览" disabled={isExporting}><MousePointer2 size={16} /></button>
        <span className="action-divider" />
        {isExporting ? <button className="export-header-button recording" onClick={props.onStopExport} aria-label="停止并保存视频"><i /><Square size={13} fill="currentColor" />停止并保存 <b>{formatDuration(exportElapsedSeconds)}</b></button> : <button className="export-header-button" onClick={props.onExport}><Download size={15} />导出视频</button>}
        <button className="icon-button" onClick={props.onFullscreen} aria-label={isFullscreen ? "退出全屏" : "进入全屏"} title={isFullscreen ? "退出全屏" : "进入全屏"}>
          {isFullscreen ? <Minimize2 size={17} /> : <Expand size={17} />}
        </button>
      </div>
      <span className="header-progress" style={{ transform: `scaleX(${progress})` }} />
    </header>
  );
}
