"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createTimeline } from "animejs";
import { Check, Flag, MessageCircleMore, Pause, Play, RotateCcw, TimerReset } from "lucide-react";
import { getVisibleModes } from "@/data/modelModes";
import { manualMessages, raceStages } from "@/data/workflows";
import { useAnimeTimeline } from "@/hooks/useAnimeTimeline";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import type { ComparisonMode, ModelMode, PlaybackState } from "@/types/presentation";
import { SectionHeading } from "./SectionHeading";

const finishTimes = { manual: 12000, canvas: 7600, ai: 3600 } as const;

function RaceTrack({ item, elapsed }: { item: ModelMode; elapsed: number }) {
  const progress = Math.min(100, (elapsed / finishTimes[item.id]) * 100);
  const finished = progress >= 100;
  const stages = raceStages[item.id];
  const activeStage = Math.min(stages.length - 1, Math.floor((progress / 100) * stages.length));
  const messageIndex = Math.min(manualMessages.length - 1, Math.floor((elapsed / finishTimes.manual) * manualMessages.length));
  return <article className={`race-track mode-${item.id} ${finished ? "finished" : ""}`}>
    <div className="race-track-head">
      <div className="race-name"><i /><strong>{item.name}</strong><span>{item.slogan}</span></div>
      <div className="race-status">{finished ? <><Check size={15} /> 已完成</> : elapsed > 0 ? `第 ${activeStage + 1} 阶段 · ${stages[activeStage]}` : "等待开始"}</div>
    </div>
    <div className="race-activity" aria-live="polite">
      {item.id === "manual" && elapsed > 0 && !finished && <><span className="role-chip inspector">纪检人员</span><b className="race-message">{manualMessages[messageIndex]}</b><span className="role-chip developer">开发人员</span></>}
      {item.id === "canvas" && elapsed > 0 && !finished && <b className="race-message canvas-message">节点拖入 · 吸附 · 连线 · 验证</b>}
      {item.id === "ai" && elapsed > 0 && !finished && <b className="race-message ai-message">自然语言 → AI理解 → 自动生成画布</b>}
      {finished && <b className="finish-metrics">{item.people}人 · {item.days}天 · {item.personDays}人天</b>}
    </div>
    <div className="race-lane">
      <div className="lane-base" />
      <div className="lane-progress" style={{ width: `${progress}%` }} />
      {stages.map((stage, i) => { const x = ((i + 1) / stages.length) * 100; const done = progress >= x; return <div className={`race-checkpoint ${done ? "done" : ""} ${i === activeStage && !finished ? "active" : ""}`} key={stage} style={{ left: `${x}%` }}><i>{done ? <Check size={10} /> : i + 1}</i><span>{stage}</span></div>; })}
      <div className="race-runner" style={{ left: `${progress}%` }}><span>{item.id === "manual" ? <MessageCircleMore /> : item.id === "canvas" ? "画布" : "AI"}</span></div><Flag className="finish-flag" />
    </div>
  </article>;
}

export function RaceComparisonSection({ mode, externalRunKey, playback }: { mode: ComparisonMode; externalRunKey: number; playback: PlaybackState }) {
  const [elapsed, setElapsed] = useState(0);
  const [scene, setScene] = useState<"idle" | "running" | "paused" | "completed">("idle");
  const [controlledRun, setControlledRun] = useState(false);
  const { replace, destroy, pause, resume } = useAnimeTimeline();
  const reduced = useReducedMotionPreference();
  const modes = useMemo(() => getVisibleModes(mode), [mode]);

  const start = useCallback((controlled = false) => {
    destroy(); setElapsed(0); setScene("running");
    setControlledRun(controlled);
    if (reduced) { setElapsed(finishTimes.manual); setScene("completed"); return; }
    const timeline = createTimeline({ autoplay: false, onUpdate: (self) => setElapsed(Math.min(self.currentTime, finishTimes.manual)), onComplete: () => setScene("completed") });
    timeline.add({ duration: finishTimes.manual });
    replace(timeline).play();
  }, [destroy, reduced, replace]);
  const togglePause = () => {
    if (scene === "running") { pause(); setScene("paused"); }
    if (scene === "paused") { resume(); setScene("running"); }
  };

  useEffect(() => { if (externalRunKey <= 0) return; const id = window.setTimeout(() => start(true), 0); return () => window.clearTimeout(id); }, [externalRunKey, start]);
  useEffect(() => { if (playback === "playing" || !controlledRun || scene !== "running") return; const id = window.setTimeout(() => { pause(); setScene("paused"); }, 0); return () => window.clearTimeout(id); }, [playback, controlledRun, scene, pause]);
  useEffect(() => { if (playback !== "playing" || !controlledRun || scene !== "paused") return; const id = window.setTimeout(() => { resume(); setScene("running"); }, 0); return () => window.clearTimeout(id); }, [playback, controlledRun, scene, resume]);
  useEffect(() => {
    const visibility = () => { if (document.hidden) pause(); };
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, [pause]);

  const allDone = elapsed >= finishTimes.manual;
  return <section id="race" className="content-section race-section snap-section">
    <div className="section-shell">
      <SectionHeading eyebrow="02 / 流程竞速对比" title="同一建模任务，不同建设方式" description="同一起点同步出发：手工建模需要往返确认，画布建模直接操作，AI 建模由描述自动转化为模型。" aside={<div className="duration-chip"><TimerReset /> 完整竞速约 12 秒</div>} />
      <div className="race-board" data-scene={scene}>
        <div className="race-scale"><span>第1天</span><i /><span>第3天</span><i /><span>第7天</span></div>
        <div className="race-tracks">{modes.map((item) => <RaceTrack item={item} elapsed={elapsed} key={item.id} />)}</div>
        <div className={`race-result ${allDone ? "show" : ""}`}><span>总人天投入</span><strong>{mode === "triple" ? "14人天 → 3人天 → 1人天" : "14人天 → 3人天"}</strong><small>{mode === "triple" ? "从 2人7天，到 1人3天，再到 1人1天" : "从 2人7天，到 1人3天"}</small></div>
      </div>
      <div className="section-actions"><button className="button button-primary" onClick={() => start()}><Play size={16} fill="currentColor" />{scene === "idle" ? "开始竞速" : "重新播放"}</button><button className="button button-ghost" disabled={scene !== "running" && scene !== "paused"} onClick={togglePause}>{scene === "paused" ? <Play size={16} /> : <Pause size={16} />}{scene === "paused" ? "继续" : "暂停"}</button><button className="button button-ghost" onClick={() => start()}><RotateCcw size={16} />重置</button></div>
    </div>
  </section>;
}
