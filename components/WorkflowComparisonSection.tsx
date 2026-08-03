"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, ChevronRight, CirclePlay, RotateCcw } from "lucide-react";
import { getVisibleModes, modelModes } from "@/data/modelModes";
import type { ComparisonMode, ModeId } from "@/types/presentation";
import { SectionHeading } from "./SectionHeading";
import { ParticleBackdrop } from "./ParticleBackdrop";

export function WorkflowComparisonSection({ mode, externalRunKey }: { mode: ComparisonMode; externalRunKey: number }) {
  const visible = getVisibleModes(mode);
  const [selected, setSelected] = useState<ModeId>("manual");
  const [active, setActive] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const item = modelModes.find((m) => m.id === selected) ?? modelModes[0];

  const stop = useCallback(() => { if (timer.current) clearInterval(timer.current); timer.current = null; }, []);
  const play = useCallback(() => {
    stop(); setActive(0);
    timer.current = setInterval(() => setActive((current) => {
      if (current >= item.workflow.length - 1) { stop(); return current; }
      return current + 1;
    }), 1100);
  }, [item.workflow.length, stop, setActive]);

  useEffect(() => {
    if (externalRunKey <= 0) return;
    const kickoff = window.setTimeout(play, 0);
    return () => window.clearTimeout(kickoff);
  }, [externalRunKey, play]);
  useEffect(() => stop, [stop]);

  const switchMode = (id: ModeId) => { stop(); setSelected(id); setActive(0); };
  const notes = item.id === "manual" ? item.limitations ?? [] : item.strengths;
  return (
    <section id="workflow" className="content-section workflow-section snap-section">
      <div className="section-shell">
        <SectionHeading eyebrow="04 / 建模流程详细对比" title="每一步都可查看，每一次调整都有迹可循" description="逐步播放真实工作链路，观察信息如何传递、规则如何形成、结果如何验证。" />
        <div className="workflow-tabs" role="tablist">{visible.map((m) => <button role="tab" aria-selected={selected === m.id} className={`mode-${m.id} ${selected === m.id ? "active" : ""}`} key={m.id} onClick={() => switchMode(m.id)}><i />{m.name}<small>{m.slogan}</small></button>)}</div>
        <AnimatePresence mode="wait">
          <motion.div className={`workflow-stage mode-${item.id}`} key={item.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="workflow-chain particle-card"><ParticleBackdrop />
              {item.workflow.map((step, index) => <motion.div layout className={`workflow-step ${index < active ? "done" : index === active ? "active" : ""}`} key={step.title} onClick={() => setActive(index)} role="button" tabIndex={0} whileHover={{ y: -4 }} whileTap={{ scale: .98 }}>
                <span className="step-index">{index < active ? <Check size={15} /> : String(index + 1).padStart(2, "0")}</span>
                <div><strong>{step.title}</strong><p>{step.detail}</p></div>
                {index < item.workflow.length - 1 && <ChevronRight className="chain-arrow" />}
              </motion.div>)}
            </div>
            <aside className="workflow-insight particle-card"><ParticleBackdrop />
              <span className="insight-label">{item.id === "manual" ? <><AlertTriangle /> 主要问题</> : <><Check /> 核心价值</>}</span>
              <h3>{item.slogan}</h3><p>{item.summary}</p>
              <ul>{notes.map((note) => <li key={note}><i />{note}</li>)}</ul>
              {item.id === "ai" && <div className="human-confirm">AI 生成画布 · 纪检人员查看、修改、验证和最终确认</div>}
            </aside>
          </motion.div>
        </AnimatePresence>
        <div className="section-actions"><button className="button button-primary" onClick={play}><CirclePlay size={16} />逐步播放</button><button className="button button-ghost" onClick={() => { stop(); setActive(0); }}><RotateCcw size={16} />重置步骤</button></div>
      </div>
    </section>
  );
}
