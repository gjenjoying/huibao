"use client";

import { AnimatePresence, motion } from "framer-motion";
import NumberFlow from "@number-flow/react";
import { useState } from "react";
import { ArrowDownRight, Gauge, UsersRound } from "lucide-react";
import { getVisibleModes } from "@/data/modelModes";
import type { ComparisonMode, ModelMode } from "@/types/presentation";
import { SectionHeading } from "./SectionHeading";
import { ParticleBackdrop } from "./ParticleBackdrop";

const metricRows = [
  { label: "建模主体", values: { manual: "纪检＋开发", canvas: "纪检人员", ai: "纪检人员" } },
  { label: "建模方式", values: { manual: "沟通与开发", canvas: "可视化配置", ai: "自然语言生成画布" } },
  { label: "修改方式", values: { manual: "重新沟通调试", canvas: "直接修改画布", ai: "对话或画布修改" } },
  { label: "技术依赖", values: { manual: "高", canvas: "低", ai: "更低" } },
] as const;

function ModeMetricCard({ item, index }: { item: ModelMode; index: number }) {
  return (
    <motion.article layout className={`metric-mode-card particle-card mode-${item.id}`} initial={{ opacity: 0, scale: .96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: false, amount: .35 }} transition={{ delay: index * .15 }} whileHover={{ y: -6, transition: { duration: .22 } }}>
      <ParticleBackdrop />
      <div className="metric-card-head"><i /> <strong>{item.name}</strong><span>{item.slogan}</span></div>
      <div className="big-metrics">
        <div><strong>{item.people}</strong><span>人</span><small>参与人数</small></div>
        <div><strong>{item.days}</strong><span>天</span><small>完成周期</small></div>
        <div><strong>{item.personDays}</strong><span>人天</span><small>总投入</small></div>
      </div>
      <div className="metric-bars">
        <span><i>周期</i><em><motion.b initial={{ width: 0 }} whileInView={{ width: `${(item.days / 7) * 100}%` }} viewport={{ once: false }} /></em><small>{item.days}/7</small></span>
        <span><i>人天</i><em><motion.b initial={{ width: 0 }} whileInView={{ width: `${(item.personDays / 14) * 100}%` }} viewport={{ once: false }} /></em><small>{item.personDays}/14</small></span>
      </div>
    </motion.article>
  );
}

export function MetricsSection({ mode }: { mode: ComparisonMode }) {
  const modes = getVisibleModes(mode);
  const [focus, setFocus] = useState(modes[0].id);
  const selected = modes.find((item) => item.id === focus) ?? modes[0];
  const baseline = modes[0];
  const reduction = (value: number, original: number) => Math.round((1 - value / original) * 100);
  return (
    <section id="metrics" className="content-section metrics-section snap-section">
      <div className="section-shell">
        <SectionHeading eyebrow="03 / 核心指标对比" title="从 14 人天，压缩到 3 人天，再到 1 人天" description="数字不仅体现速度，更体现业务人员自主建模能力和技术依赖程度的变化。" />
        <div className={`metric-transform mode-${selected.id}`}>
          <div className="transform-copy"><span>建设方式连续升级</span><strong>{selected.name}</strong><p>{selected.slogan}</p></div>
          <div className="transform-numbers">
            <div><small>参与人数</small><b><NumberFlow value={selected.people} />人</b><em>{selected.id === "manual" ? "基线" : `减少约 ${reduction(selected.people, baseline.people)}%`}</em></div>
            <div><small>完成周期</small><b><NumberFlow value={selected.days} />天</b><em>{selected.id === "manual" ? "基线" : `缩短约 ${reduction(selected.days, baseline.days)}%`}</em></div>
            <div className="person-day-transform"><small>总人天</small><b><NumberFlow value={selected.personDays} />人天</b><em>{selected.id === "manual" ? "基线" : `减少约 ${reduction(selected.personDays, baseline.personDays)}%`}</em><span><i style={{ width: `${(selected.personDays / baseline.personDays) * 100}%` }} /></span></div>
          </div>
          <div className="transform-tabs">{modes.map((item) => <button key={item.id} className={focus === item.id ? "active" : ""} onClick={() => setFocus(item.id)}>{item.shortLabel}</button>)}</div>
        </div>
        <div className={`metrics-grid cols-${modes.length}`}><AnimatePresence mode="popLayout">{modes.map((item, i) => <ModeMetricCard item={item} index={i} key={item.id} />)}</AnimatePresence></div>
        <div className={`efficiency-grid ${mode}`}>
          <div className="efficiency-card particle-card canvas-eff"><ParticleBackdrop /><span><Gauge /> 画布 vs 手工</span><strong>约 4.7<small>倍</small></strong><p>人天效率提升</p><ul><li>人数减少约 50%</li><li>周期缩短约 57%</li><li>人天投入减少约 79%</li></ul></div>
          {mode === "triple" && <div className="efficiency-card particle-card ai-eff featured"><ParticleBackdrop /><span><Gauge /> AI vs 手工</span><strong>约 14<small>倍</small></strong><p>人天效率提升</p><ul><li>人数减少约 50%</li><li>周期缩短约 86%</li><li>人天投入减少约 93%</li></ul></div>}
          {mode === "triple" && <div className="efficiency-card particle-card step-eff"><ParticleBackdrop /><span><ArrowDownRight /> AI vs 画布</span><strong>约 3<small>倍</small></strong><p>人天效率提升</p><ul><li>人数保持 1 人不变</li><li>周期缩短约 67%</li><li>人天投入减少约 67%</li></ul></div>}
        </div>
        <div className="metric-detail-table" role="table" aria-label="建模方式详细指标">
          <div className="metric-table-row table-head" role="row"><span role="columnheader">能力维度</span>{modes.map((item) => <span role="columnheader" key={item.id}>{item.name}</span>)}</div>
          {metricRows.map((row) => <div className="metric-table-row" role="row" key={row.label}><span role="cell">{row.label}</span>{modes.map((item) => <span role="cell" key={item.id}>{row.values[item.id]}</span>)}</div>)}
        </div>
        <p className="data-note"><UsersRound size={14} /> 计算依据：2人 × 7天 = 14人天；1人 × 3天 = 3人天；1人 × 1天 = 1人天。百分比均为约数。</p>
      </div>
    </section>
  );
}
