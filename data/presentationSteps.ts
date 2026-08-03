export const presentationSteps = [
  { id: "hero", label: "开场", dwell: 6000 },
  { id: "evolution", label: "方式演进", dwell: 8500 },
  { id: "race", label: "流程竞速", dwell: 15000, action: "race" },
  { id: "metrics", label: "核心指标", dwell: 8000 },
  { id: "workflow", label: "流程对比", dwell: 13500, action: "workflow" },
  { id: "ai-demo", label: "AI生成", dwell: 17000, action: "ai" },
  { id: "values", label: "能力价值", dwell: 7500 },
  { id: "final", label: "最终结论", dwell: 10000 },
] as const;

export const dualPresentationSteps = presentationSteps.filter((step) => step.id !== "ai-demo");
