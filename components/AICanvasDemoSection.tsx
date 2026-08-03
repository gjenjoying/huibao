"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createTimeline } from "animejs";
import { Background, Controls, Handle, Position, ReactFlow, type Edge, type Node, type NodeProps } from "@xyflow/react";
import { Bot, Check, ChevronRight, Expand, MessageSquareText, Pause, Play, RotateCcw, Send, Sparkles } from "lucide-react";
import { aiPrompts, canvasNodes } from "@/data/workflows";
import { useAnimeTimeline } from "@/hooks/useAnimeTimeline";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import type { PlaybackState } from "@/types/presentation";
import { SectionHeading } from "./SectionHeading";
import "@xyflow/react/dist/style.css";

const stageLabels = ["等待开始", "输入建模目标", "AI 理解要求", "提取业务概念", "生成数据节点", "生成规则与连线", "初始模型完成", "提出修改", "分析修改影响", "新增排除条件", "调整排序与完成"];
const keywords = ["人员", "岗位", "工资", "数据关联", "异常筛选"];

function ModelNode({ data }: NodeProps<Node<{ label: string; kind: string; generating?: boolean }>>) {
  return <div className={`flow-model-node kind-${data.kind} ${data.generating ? "generating" : ""}`}><Handle type="target" position={Position.Left} /><i /> <span>{data.label}</span>{data.generating ? <em>生成中</em> : <Check size={11} />}<Handle type="source" position={Position.Right} /></div>;
}
const nodeTypes = { model: ModelNode };

function stageForNode(id: string) { return id === "person" || id === "post" || id === "salary" ? 4 : id === "join" || id === "rule" || id === "filter" || id === "result" ? 5 : id === "exclude" ? 9 : 10; }
function nodeKind(id: string) { return ["person", "post", "salary"].includes(id) ? "data" : id === "join" ? "process" : id === "rule" ? "decision" : id === "exclude" ? "exclude" : id === "sort" ? "sort" : id === "result" ? "output" : "process"; }

export function AICanvasDemoSection({ externalRunKey, playback }: { externalRunKey: number; playback: PlaybackState }) {
  const [stage, setStage] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [scene, setScene] = useState<"idle" | "running" | "paused" | "completed">("idle");
  const [controlledRun, setControlledRun] = useState(false);
  const { replace, destroy, pause, resume } = useAnimeTimeline();
  const reduced = useReducedMotionPreference();

  const run = useCallback((controlled = false) => {
    destroy(); setStage(0); setScene("running");
    setControlledRun(controlled);
    if (reduced) { setStage(10); setScene("completed"); return; }
    const timeline = createTimeline({ autoplay: false, onComplete: () => setScene("completed") });
    [500, 1600, 2800, 4100, 5600, 7000, 8200, 9500, 10800, 12200].forEach((at, index) => timeline.call(() => setStage(index + 1), at));
    timeline.add({ duration: 13000 });
    replace(timeline).play();
  }, [destroy, reduced, replace]);
  const next = () => { destroy(); setStage((current) => { const nextStage = Math.min(10, current + 1); setScene(nextStage === 10 ? "completed" : "paused"); return nextStage; }); };
  const togglePause = () => { if (scene === "running") { pause(); setScene("paused"); } else if (scene === "paused") { resume(); setScene("running"); } };

  useEffect(() => { if (externalRunKey <= 0) return; const id = window.setTimeout(() => run(true), 0); return () => window.clearTimeout(id); }, [externalRunKey, run]);
  useEffect(() => { if (playback === "playing" || !controlledRun || scene !== "running") return; const id = window.setTimeout(() => { pause(); setScene("paused"); }, 0); return () => window.clearTimeout(id); }, [playback, controlledRun, scene, pause]);
  useEffect(() => { if (playback !== "playing" || !controlledRun || scene !== "paused") return; const id = window.setTimeout(() => { resume(); setScene("running"); }, 0); return () => window.clearTimeout(id); }, [playback, controlledRun, scene, resume]);

  const nodes = useMemo<Node[]>(() => canvasNodes.filter((node) => stage >= stageForNode(node.id)).map((node) => ({ id: node.id, type: "model", position: { x: (node.x / 100) * 650, y: (node.y / 100) * 340 }, data: { label: node.label, kind: nodeKind(node.id), generating: stage === stageForNode(node.id) } })), [stage]);
  const visibleIds = new Set(nodes.map((node) => node.id));
  const connections: [string, string][] = [["person", "join"], ["post", "join"], ["salary", "rule"], ["join", "rule"], ["rule", "filter"], ["filter", "result"], ["exclude", "filter"], ["filter", "sort"]];
  const edges: Edge[] = connections.filter(([from, to]) => visibleIds.has(from) && visibleIds.has(to)).map(([source, target]) => ({ id: `${source}-${target}`, source, target, animated: false, className: stage === 5 || stage >= 9 ? "flow-edge-ready" : "" }));
  const thinking = stage === 2 || stage === 3 || stage === 8;

  return <section id="ai-demo" className="content-section ai-demo-section snap-section">
    <div className="section-shell">
      <SectionHeading eyebrow="05 / AI 自动生成画布" title="描述监督目标，生成可验证的画布模型" description="预设脚本逐步将自然语言中的业务概念转化为数据、规则、处理和输出节点；不调用真实大模型。" aside={<div className="safe-chip"><Check /> 人工最终确认</div>} />
      <div className={`ai-demo-layout ${expanded ? "expanded" : ""}`}>
        <div className="chat-panel">
          <div className="panel-head"><span><MessageSquareText /> AI 建模助手</span><i className={thinking ? "thinking" : ""}>{thinking ? "分析处理中" : "演示模式"}</i></div>
          <div className="chat-body">
            {stage === 1 && <div className="typing-prompt">{aiPrompts.initial.slice(0, 52)}<b>▍</b></div>}
            {stage >= 2 && <div className="chat-message user"><span>纪检人员</span><p>{aiPrompts.initial}</p></div>}
            {stage >= 3 && <div className="chat-message assistant"><span><Bot size={14} /> AI助手</span><p>{stage < 6 ? "正在理解建模要求，识别数据对象、关联关系和异常筛选规则…" : "初始模型已生成，包含数据关联、规则判断和疑点输出。"}</p>{thinking && <div className="typing"><i /><i /><i /></div>}</div>}
            {stage >= 7 && <div className="chat-message user"><span>纪检人员</span><p>{aiPrompts.revision}</p></div>}
            {stage >= 8 && <div className="chat-message assistant"><span><Bot size={14} /> AI助手</span><p>{stage < 10 ? "正在分析修改影响，新增排除条件并调整异常记录的优先级…" : "模型已根据要求完成调整，请运行验证后由纪检人员确认。"}</p>{stage < 10 && <div className="typing"><i /><i /><i /></div>}</div>}
          </div>
          <div className="fake-input"><span>{stage < 7 ? "输入建模目标或业务规则…" : "继续描述需要调整的内容…"}</span><button aria-label="推进预设消息" onClick={next}><Send size={15} /></button></div>
        </div>
        <div className="canvas-panel">
          <div className="panel-head"><span><Sparkles /> 可视化模型画布</span><button onClick={() => setExpanded((value) => !value)}><Expand size={15} />{expanded ? "退出完整画布" : "查看完整画布"}</button></div>
          <div className="concept-bridge" aria-hidden="true">{stage >= 3 && stage < 5 && keywords.map((word, index) => <span key={word} style={{ animationDelay: `${index * 120}ms` }}>{word}</span>)}</div>
          <div className="canvas-area">
            {stage < 4 && <div className="canvas-empty"><Bot /><strong>{stage < 2 ? "等待建模要求" : "AI 正在理解监督目标"}</strong><span>画布节点将在此自动生成</span></div>}
            <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView fitViewOptions={{ padding: .18 }} nodesDraggable={false} nodesConnectable={false} elementsSelectable={false} panOnDrag={!reduced} zoomOnScroll={false} zoomOnPinch={false} proOptions={{ hideAttribution: true }}>
              <Background gap={18} size={1} color="rgba(127,163,191,.23)" /><Controls showInteractive={false} />
            </ReactFlow>
            {stage === 6 && <div className="canvas-toast"><Check /> 初始模型已生成</div>}
            {stage >= 10 && <div className="canvas-toast final"><Check /> 模型已根据要求完成调整</div>}
          </div>
        </div>
      </div>
      <div className="ai-demo-controls"><div className="step-state"><span>演示进度</span><div>{stageLabels.map((_, index) => <i key={index} className={index <= stage ? "done" : ""} />)}</div><strong>{stageLabels[stage]}</strong></div><div className="section-actions"><button className="button button-primary" onClick={() => run()}><Play size={16} fill="currentColor" />自动演示</button><button className="button button-ghost" onClick={next}>下一步 <ChevronRight size={16} /></button><button className="button button-ghost" disabled={scene !== "running" && scene !== "paused"} onClick={togglePause}>{scene === "paused" ? <Play size={16} /> : <Pause size={16} />}{scene === "paused" ? "继续" : "暂停"}</button><button className="button button-ghost" onClick={() => { destroy(); setStage(0); setScene("idle"); }}><RotateCcw size={16} />重新演示</button></div></div>
      <div className="compliance-note"><Sparkles size={15} /> AI 根据纪检人员提出的要求自动生成画布模型，由纪检人员进行查看、修改、验证和最终确认。</div>
    </div>
  </section>;
}
