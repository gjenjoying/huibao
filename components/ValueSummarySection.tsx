"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Bot, Braces, Check, X } from "lucide-react";
import { getVisibleModes } from "@/data/modelModes";
import type { ComparisonMode } from "@/types/presentation";
import { SectionHeading } from "./SectionHeading";
import { ParticleBackdrop } from "./ParticleBackdrop";

export function ValueSummarySection({ mode }: { mode: ComparisonMode }) {
  const modes = getVisibleModes(mode);
  return (
    <section id="values" className="content-section value-section snap-section">
      <div className="section-shell">
        <SectionHeading eyebrow={`${mode === "triple" ? "06" : "05"} / 能力价值总结`} title="不是简单提速，而是建模能力的逐级升级" description="工具改变操作方式，AI 进一步降低表达与配置之间的转换成本。" />
        <div className={`value-stairs cols-${modes.length}`}><AnimatePresence mode="popLayout">{modes.map((item, index) => {
          const points = item.id === "manual" ? item.limitations ?? [] : item.strengths;
          return <motion.article className={`value-card particle-card mode-${item.id}`} key={item.id} layout initial={{ opacity: 0, y: 35 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: .2 }} transition={{ delay: index * .15 }} whileHover={{ y: -7, transition: { duration: .22 } }} style={{ "--step": index } as React.CSSProperties}>
            <ParticleBackdrop />
            <div className="value-level"><span>LEVEL 0{index + 1}</span><ArrowUpRight /></div>
            <div className="value-icon">{item.id === "manual" ? <Braces /> : item.id === "canvas" ? <span className="node-icon large"><i /><i /><i /></span> : <Bot />}</div>
            <span className="value-mode">{item.name}</span><h3>{item.slogan}</h3><p>{item.summary}</p>
            <ul>{points.map((point) => <li key={point}>{item.id === "manual" ? <X /> : <Check />}{point}</li>)}</ul>
            {item.id === "ai" && <div className="final-authority"><Check /> 纪检人员保留最终确认权</div>}
          </motion.article>;
        })}</AnimatePresence></div>
        <div className="capability-ladder"><span>能力阶梯</span><div><i>开发实现能力</i><b /><i>业务自主配置能力</i>{mode === "triple" && <><b /><i className="ai">自然语言驱动能力</i></>}</div></div>
      </div>
    </section>
  );
}
