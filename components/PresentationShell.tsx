"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PresentationHeader } from "./PresentationHeader";
import { HeroSection } from "./HeroSection";
import { EvolutionSection } from "./EvolutionSection";
import { RaceComparisonSection } from "./RaceComparisonSection";
import { MetricsSection } from "./MetricsSection";
import { WorkflowComparisonSection } from "./WorkflowComparisonSection";
import { AICanvasDemoSection } from "./AICanvasDemoSection";
import { ValueSummarySection } from "./ValueSummarySection";
import { FinalSummarySection } from "./FinalSummarySection";
import { VideoExportDialog } from "./VideoExportDialog";
import { dualPresentationSteps, presentationSteps } from "@/data/presentationSteps";
import type { ComparisonMode, PlaybackState } from "@/types/presentation";
import type { VideoExportConfig } from "@/types/videoExport";
import { useVideoExporter } from "@/hooks/useVideoExporter";

export function PresentationShell() {
  const [mode, setMode] = useState<ComparisonMode>("triple");
  const [playback, setPlayback] = useState<PlaybackState>("manual");
  const [stepIndex, setStepIndex] = useState(0);
  const [raceRunKey, setRaceRunKey] = useState(0);
  const [workflowRunKey, setWorkflowRunKey] = useState(0);
  const [aiRunKey, setAiRunKey] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [isPreparingExport, setIsPreparingExport] = useState(false);
  const [playbackIntervalMs, setPlaybackIntervalMs] = useState<number | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const steps = useMemo(() => mode === "triple" ? presentationSteps : dualPresentationSteps, [mode]);

  const clearTimer = useCallback(() => { if (timeout.current) clearTimeout(timeout.current); timeout.current = null; }, []);
  const handleCaptureEnded = useCallback(() => { clearTimer(); setPlayback("manual"); setPlaybackIntervalMs(null); setIsPreparingExport(false); }, [clearTimer]);
  const { runtime: exportRuntime, elapsedSeconds: exportElapsedSeconds, start: startVideoExport, stop: stopVideoExport } = useVideoExporter(handleCaptureEnded);
  const scrollTo = useCallback((id: string, behavior: ScrollBehavior = "smooth") => {
    const section = document.getElementById(id);
    if (!section) return;
    const offset = Math.max(0, Math.min(section.getBoundingClientRect().height - window.innerHeight, 48));
    window.scrollTo({ top: Math.max(0, section.offsetTop + offset), behavior });
  }, []);

  const resetAnimations = useCallback(() => {
    clearTimer(); setResetKey((k) => k + 1); setRaceRunKey(0); setWorkflowRunKey(0); setAiRunKey(0); setStepIndex(0);
  }, [clearTimer]);

  const startAuto = useCallback(() => {
    resetAnimations(); setPlaybackIntervalMs(null); window.scrollTo({ top: 0, behavior: "smooth" }); setPlayback("playing");
  }, [resetAnimations]);

  const pause = useCallback(() => { clearTimer(); setPlayback("paused"); }, [clearTimer]);
  const manual = useCallback(() => { clearTimer(); setPlayback("manual"); }, [clearTimer]);

  useEffect(() => {
    if (playback !== "playing") return;
    const step = steps[stepIndex];
    if (!step) return;
    scrollTo(step.id, exportRuntime ? "auto" : "smooth");
    const action = "action" in step ? step.action : undefined;
    const actionTimer = window.setTimeout(() => {
      if (action === "race") setRaceRunKey((k) => k + 1);
      if (action === "workflow") setWorkflowRunKey((k) => k + 1);
      if (action === "ai") setAiRunKey((k) => k + 1);
    }, 0);
    const configuredDwell = playbackIntervalMs ?? step.dwell;
    const dwell = action === "race" ? Math.max(configuredDwell, 14000) : action === "ai" ? Math.max(configuredDwell, 13000) : action === "workflow" ? Math.max(configuredDwell, 10000) : configuredDwell;
    timeout.current = setTimeout(() => {
      if (stepIndex < steps.length - 1) setStepIndex((i) => i + 1);
      else {
        setPlayback("paused");
        setPlaybackIntervalMs(null);
        if (exportRuntime) stopVideoExport();
      }
    }, dwell);
    return () => { window.clearTimeout(actionTimer); clearTimer(); };
  }, [playback, stepIndex, steps, scrollTo, clearTimer, playbackIntervalMs, exportRuntime, stopVideoExport]);

  useEffect(() => {
    const stopForUser = () => { if (playback === "playing" && !exportRuntime) manual(); };
    const stopForKeyboard = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) stopForUser();
    };
    window.addEventListener("wheel", stopForUser, { passive: true });
    window.addEventListener("touchstart", stopForUser, { passive: true });
    window.addEventListener("keydown", stopForKeyboard);
    return () => { window.removeEventListener("wheel", stopForUser); window.removeEventListener("touchstart", stopForUser); window.removeEventListener("keydown", stopForKeyboard); };
  }, [playback, manual, exportRuntime]);

  useEffect(() => {
    const update = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const changeMode = (next: ComparisonMode) => {
    if (exportRuntime) return;
    if (next === mode) return;
    setMode(next); setPlayback("manual"); resetAnimations(); window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const toggleFullscreen = async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch { /* 浏览器拒绝全屏时保持当前状态 */ }
  };
  const progress = playback === "playing" ? (stepIndex + 1) / steps.length : 0;
  const beginVideoExport = async (config: VideoExportConfig) => {
    const shouldEnterFullscreen = !document.fullscreenElement;
    let enteredFullscreen = false;
    try {
      // 必须由点击事件直接触发，浏览器才会允许自动进入全屏。
      if (shouldEnterFullscreen) {
        await document.documentElement.requestFullscreen().catch(() => undefined);
        enteredFullscreen = Boolean(document.fullscreenElement);
      }
      setIsPreparingExport(true);
      setShowExportDialog(false);
      setMode(config.mode);
      resetAnimations();
      setPlaybackIntervalMs(config.intervalSeconds * 1000);
      window.scrollTo({ top: 0, behavior: "auto" });
      // 确保纯演示界面已经绘制，再唤起“共享当前标签页”选择器。
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      await startVideoExport(config);
      setPlayback("paused");
      timeout.current = setTimeout(() => {
        timeout.current = null;
        setPlayback("playing");
      }, 700);
    } catch (error) {
      setIsPreparingExport(false);
      if (enteredFullscreen && document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
      throw error;
    }
  };
  const stopAndSaveVideo = () => {
    clearTimer();
    setPlayback("paused");
    setPlaybackIntervalMs(null);
    stopVideoExport();
  };

  return (
    <div className={`presentation-root ${(exportRuntime || isPreparingExport) ? "video-export-active" : ""}`}>
      <PresentationHeader mode={mode} playback={playback} progress={progress} currentLabel={steps[stepIndex]?.label ?? ""} isFullscreen={isFullscreen} exportRuntime={exportRuntime} exportElapsedSeconds={exportElapsedSeconds} onModeChange={changeMode} onPlay={startAuto} onPause={pause} onReplay={startAuto} onManual={manual} onFullscreen={toggleFullscreen} onExport={() => setShowExportDialog(true)} onStopExport={stopAndSaveVideo} />
      <main>
        <HeroSection mode={mode} onStart={startAuto} onCompare={() => scrollTo("evolution")} />
        <EvolutionSection mode={mode} />
        <RaceComparisonSection key={`race-${mode}-${resetKey}`} mode={mode} externalRunKey={raceRunKey} playback={playback} />
        <MetricsSection mode={mode} />
        <WorkflowComparisonSection key={`workflow-${mode}-${resetKey}`} mode={mode} externalRunKey={workflowRunKey} />
        {mode === "triple" && <AICanvasDemoSection key={`ai-${resetKey}`} externalRunKey={aiRunKey} playback={playback} />}
        <ValueSummarySection mode={mode} />
        <FinalSummarySection mode={mode} onReplay={startAuto} onTop={() => scrollTo("hero")} onToggleMode={() => changeMode(mode === "triple" ? "dual" : "triple")} onFullscreen={toggleFullscreen} />
      </main>
      {showExportDialog && <VideoExportDialog currentMode={mode} onClose={() => setShowExportDialog(false)} onStart={beginVideoExport} />}
    </div>
  );
}
