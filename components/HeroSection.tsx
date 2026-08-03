"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createTimeline } from "animejs";
import NumberFlow from "@number-flow/react";
import { ArrowDown, ArrowRight, Play, RotateCcw, ShieldCheck, SkipForward } from "lucide-react";
import { getVisibleModes } from "@/data/modelModes";
import { useAnimeTimeline } from "@/hooks/useAnimeTimeline";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import type { ComparisonMode } from "@/types/presentation";

export function HeroSection({ mode, onStart, onCompare }: { mode: ComparisonMode; onStart: () => void; onCompare: () => void }) {
  const modes = getVisibleModes(mode);
  const [phase, setPhase] = useState(0);
  const { replace, destroy } = useAnimeTimeline();
  const reduced = useReducedMotionPreference();
  const current = useMemo(() => modes[Math.min(phase, modes.length - 1)], [modes, phase]);
  const run = useCallback(() => {
    destroy(); setPhase(0);
    if (reduced) { setPhase(modes.length - 1); return; }
    const timeline = createTimeline({ autoplay: false });
    timeline.call(() => setPhase(0), 0).call(() => setPhase(1), 3800);
    if (mode === "triple") timeline.call(() => setPhase(2), 7600);
    timeline.add({ duration: mode === "triple" ? 11200 : 7000 });
    replace(timeline).play();
  }, [destroy, mode, modes.length, reduced, replace]);
  useEffect(() => { const id = window.setTimeout(run, 0); return () => window.clearTimeout(id); }, [run]);
  const finished = phase === modes.length - 1;
  return <section id="hero" className={`hero-section snap-section hero-phase-${phase}`}>
    <div className="hero-grid" aria-hidden="true" /><div className="hero-glow hero-glow-a" /><div className="hero-glow hero-glow-b" />
    <div className="section-shell hero-inner">
      <div className="hero-kicker"><ShieldCheck size={16} /> 监督模型建设方式演进成果</div>
      <h1>监督模型<span>智能建模</span>能力升级</h1>
      <p className="hero-subtitle">沟通链路逐步缩短，模型画布逐步自动生成</p>
      <div className="hero-linkage" aria-label="建模链路压缩演示">
        <div className="link-person inspector"><i>纪</i><span>纪检人员</span></div>
        {phase === 0 && <><div className="link-path manual-path"><b>需求说明</b><b>规则确认</b><b>修改意见</b></div><div className="link-person developer"><i>开</i><span>开发人员</span></div></>}
        {phase === 1 && <div className="link-path canvas-path"><b>直接操作</b><em>◈</em></div>}
        {phase === 2 && <div className="link-path ai-path"><b>自然语言</b><em>AI</em><b>自动生成</b></div>}
        <div className={`hero-mini-canvas mode-${current.id}`}><span>数据</span><i /><span>规则</span><i /><span>结果</span></div>
      </div>
      <div className="hero-stats-focus">
        <div><small>参与人数</small><strong><NumberFlow value={current.people} /> <em>人</em></strong></div><ArrowRight />
        <div><small>完成周期</small><strong><NumberFlow value={current.days} /> <em>天</em></strong></div><ArrowRight />
        <div><small>总人天</small><strong><NumberFlow value={current.personDays} /> <em>人天</em></strong></div>
      </div>
      <div className="hero-phase-caption"><b>{current.name}</b><span>{phase === 0 ? "人找技术：沟通、等待、修改后重新调试" : phase === 1 ? "人操作工具：直接拖入、连接、验证" : "人描述目标：AI 理解并自动生成模型"}</span></div>
      <div className="hero-result"><span>升级成效</span>{mode === "triple" ? <>建模周期最长缩短约 <b>86%</b>，总人天投入最长减少约 <b>93%</b></> : <>建模周期缩短约 <b>57%</b>，总人天投入减少约 <b>79%</b></>}</div>
      <div className="hero-actions"><button className="button button-primary" onClick={onCompare}>开始对比 <ArrowDown size={17} /></button><button className="button button-ghost" onClick={onStart}><Play size={16} fill="currentColor" /> 自动演示</button><button className="button button-ghost" onClick={run}><RotateCcw size={16} />重播链路</button>{!finished && <button className="button button-ghost" onClick={() => { destroy(); setPhase(modes.length - 1); }}><SkipForward size={16} />跳过</button>}</div>
    </div>
  </section>;
}
