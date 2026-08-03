import type { ModeId } from "@/types/presentation";

export const raceStages: Record<ModeId, string[]> = {
  manual: ["数据收集与整理", "梳理监督业务规则", "沟通模型需求", "配置与开发", "开发与调试", "验证结果", "修改并完成"],
  canvas: ["选择数据并配置画布", "搭建规则与判断逻辑", "运行验证并完成"],
  ai: ["描述要求", "生成画布", "对话修改", "调整画布", "验证确认"],
};

export const manualMessages = ["需求说明", "规则确认", "开发实现", "结果验证", "修改意见", "重新调试"];

export const aiPrompts = {
  initial: "请根据人员岗位、工资和相关业务数据，建立异常情况识别模型，关联人员岗位信息与工资发放记录，对明显偏离岗位标准的情况进行筛选。",
  revision: "增加特殊岗位津贴排除条件，并将异常金额较大的记录优先显示。",
};

export const canvasNodes = [
  { id: "person", label: "人员信息", x: 6, y: 16, detail: "建模所需的人员基础信息" },
  { id: "post", label: "岗位信息", x: 6, y: 48, detail: "岗位类别与标准信息" },
  { id: "salary", label: "工资数据", x: 6, y: 80, detail: "虚构演示用工资发放记录" },
  { id: "join", label: "数据关联", x: 38, y: 30, detail: "按抽象标识关联多类数据" },
  { id: "rule", label: "规则判断", x: 38, y: 64, detail: "识别偏离岗位标准的情况" },
  { id: "filter", label: "异常筛选", x: 68, y: 34, detail: "筛选需要人工进一步核查的数据" },
  { id: "result", label: "疑点结果", x: 88, y: 51, detail: "为人工核查提供参考" },
  { id: "exclude", label: "特殊岗位排除", x: 62, y: 76, detail: "排除符合特殊岗位津贴条件的记录", revision: true },
  { id: "sort", label: "异常金额排序", x: 82, y: 80, detail: "优先显示异常金额较大的记录", revision: true },
];
