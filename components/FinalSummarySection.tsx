"use client";

import { ArrowUp, Expand, Layers3, Play, Repeat2, ShieldCheck } from "lucide-react";
import type { ComparisonMode } from "@/types/presentation";

export function FinalSummarySection({ mode, onReplay, onTop, onToggleMode, onFullscreen }: { mode: ComparisonMode; onReplay: () => void; onTop: () => void; onToggleMode: () => void; onFullscreen: () => void }) {
  return (
    <section id="final" className="final-section snap-section">
      <div className="final-grid" /><div className="final-orbit" />
      <div className="section-shell final-inner">
        <div className="final-mark"><ShieldCheck /></div>
        <span className="eyebrow">结论 / 建模能力升级</span>
        <h2>{mode === "triple" ? <>从 <b>2人7天</b>，到 <b>1人3天</b>，再到 <b>1人1天</b></> : <>从 <b>2人7天</b>，到 <b>1人3天</b></>}</h2>
        <h3>{mode === "triple" ? "从人工开发，到画布配置，再到自然语言驱动 AI 自动建模" : "从依赖开发人员，升级为纪检人员自主建模"}</h3>
        <p>{mode === "triple" ? "系统实现了监督模型建设方式的逐级升级。首先通过可视化画布降低技术依赖，使纪检人员能够自主完成模型建设；进一步引入AI建模能力，通过自然语言自动生成和修改画布，将模型建设周期由7天缩短至1天。" : "通过可视化画布，纪检人员可以直接完成模型搭建、调整和验证，减少技术依赖和反复沟通，将建模周期由7天缩短至3天。"}</p>
        <div className="final-path"><span><BracedNumber value="2人·7天" /><small>人工开发</small></span><i>→</i><span><BracedNumber value="1人·3天" /><small>画布配置</small></span>{mode === "triple" && <><i>→</i><span className="ai"><BracedNumber value="1人·1天" /><small>AI建模</small></span></>}</div>
        <div className="final-actions"><button className="button button-primary" onClick={onReplay}><Play size={16} fill="currentColor" />重新播放</button><button className="button button-ghost" onClick={onTop}><ArrowUp size={16} />返回顶部</button><button className="button button-ghost" onClick={onToggleMode}><Repeat2 size={16} />切换对比范围</button><button className="button button-ghost" onClick={onFullscreen}><Expand size={16} />进入全屏</button></div>
        <div className="formal-note"><Layers3 /><span>模型用于辅助发现异常情况和疑点线索，结果需由纪检人员进一步核查确认。</span></div>
      </div>
    </section>
  );
}

function BracedNumber({ value }: { value: string }) { return <strong>〔 {value} 〕</strong>; }
