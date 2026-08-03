"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Bot, Braces, Check, MessageSquareText, UserRound } from "lucide-react";
import { getVisibleModes } from "@/data/modelModes";
import { manualMessages } from "@/data/workflows";
import type { ComparisonMode, ModelMode } from "@/types/presentation";
import { SectionHeading } from "./SectionHeading";
import { ParticleBackdrop } from "./ParticleBackdrop";

function ManualVisual() {
  return <div className="mini-process manual-process"><span className="actor"><UserRound />纪检人员</span><div className="message-stream">{manualMessages.slice(0, 4).map((m, i) => <motion.i key={m} initial={{ opacity: 0, x: i % 2 ? 10 : -10 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: i * .16 }} viewport={{ once: false }}>{m}</motion.i>)}</div><span className="actor"><Braces />开发人员</span></div>;
}
function CanvasVisual() {
  return <div className="mini-process canvas-process"><span className="actor"><UserRound />纪检人员</span><ArrowRight /><div className="mini-canvas"><i>数据</i><i>关联</i><i>规则</i><i>结果</i><svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M14 18 L45 18 L75 42 L92 42" /></svg></div></div>;
}
function AIVisual() {
  return <div className="mini-process ai-process"><div className="ai-chat"><span><MessageSquareText />描述目标</span><i>正在生成…</i></div><ArrowRight /><div className="ai-orb"><Bot /></div><ArrowRight /><div className="mini-canvas"><i>数据</i><i>关联</i><i>规则</i><i>结果</i></div></div>;
}

function EvolutionCard({ item, index }: { item: ModelMode; index: number }) {
  return (
    <motion.article className={`evolution-card particle-card mode-${item.id}`} layout initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: .25 }} transition={{ delay: index * .16 }} whileHover={{ y: -7, transition: { duration: .22 } }}>
      <ParticleBackdrop />
      <div className="card-topline"><span>阶段 0{index + 1}</span><i>{item.slogan}</i></div>
      <div className="evolution-title"><span className="mode-icon">{item.id === "manual" ? <Braces /> : item.id === "canvas" ? <span className="node-icon"><i /><i /><i /></span> : <Bot />}</span><div><h3>{item.name}</h3><p>{item.participants.join(" + ")}</p></div></div>
      <div className="evolution-visual">{item.id === "manual" ? <ManualVisual /> : item.id === "canvas" ? <CanvasVisual /> : <AIVisual />}</div>
      <p className="evolution-summary">{item.summary}</p>
      <div className="mode-metrics"><span><b>{item.people}</b> 人<small>参与人数</small></span><span><b>{item.days}</b> 天<small>完成周期</small></span><span><b>{item.personDays}</b> 人天<small>总投入</small></span></div>
      {index > 0 && <span className="upgrade-arrow"><ArrowRight /></span>}
    </motion.article>
  );
}

export function EvolutionSection({ mode }: { mode: ComparisonMode }) {
  const modes = getVisibleModes(mode);
  return (
    <section id="evolution" className="content-section snap-section">
      <div className="section-shell">
        <SectionHeading eyebrow="01 / 建模方式演进" title="建模主体回归业务，操作门槛持续降低" description="从跨角色协作到业务人员自主配置，再由 AI 将自然语言直接转化为可视化画布。" />
        <div className={`evolution-grid cols-${modes.length}`}><AnimatePresence mode="popLayout">{modes.map((item, i) => <EvolutionCard key={item.id} item={item} index={i} />)}</AnimatePresence></div>
        <motion.div className="evolution-conclusion" layout><span><Check size={16} /> 能力路径</span><strong>{mode === "triple" ? "依赖开发人员 → 业务人员自主配置 → AI辅助业务人员自动建模" : "依赖开发人员 → 业务人员自主配置"}</strong></motion.div>
      </div>
    </section>
  );
}
