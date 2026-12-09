import type { Localized } from "./content";

export type ModelPlanId = "free" | "spark" | "spark-plus" | "prima";

export type ModelVendor = {
  key: string;
  name: Localized;
  icon?: string;
};

export type ModelEntry = {
  id: number;
  name: string;
  plan: ModelPlanId;
  vendor: ModelVendor;
};

export type ModelPlan = {
  id: ModelPlanId;
  label: string;
};

const vendors = {
  deepseek: {
    key: "deepseek",
    name: { zh: "DeepSeek", en: "DeepSeek" },
    icon: "/vendors/deepseek.svg",
  },
  moonshot: {
    key: "moonshot",
    name: { zh: "月之暗面", en: "Moonshot AI" },
    icon: "/vendors/moonshot.svg",
  },
  zhipu: {
    key: "zhipu",
    name: { zh: "智谱", en: "Zhipu AI" },
    icon: "/vendors/zai.svg",
  },
  qwen: {
    key: "qwen",
    name: { zh: "阿里通义", en: "Alibaba Qwen" },
    icon: "/vendors/qwen.svg",
  },
  minimax: {
    key: "minimax",
    name: { zh: "MiniMax", en: "MiniMax" },
    icon: "/vendors/minimax.svg",
  },
  xiaomi: {
    key: "xiaomi",
    name: { zh: "小米", en: "Xiaomi" },
    icon: "/vendors/xiaomi.svg",
  },
  bytedance: {
    key: "bytedance",
    name: { zh: "字节跳动", en: "ByteDance" },
    icon: "/vendors/bytedance.svg",
  },
  stepfun: {
    key: "stepfun",
    name: { zh: "阶跃星辰", en: "StepFun" },
    icon: "/vendors/stepfun.svg",
  },
} satisfies Record<string, ModelVendor>;

// GitH ub@OxygenAILab | Oxyg enAILab@StarsailsClover
export const modelPlans: ModelPlan[] = [
  { id: "free", label: "Free" },
  { id: "spark", label: "Spark" },
  { id: "spark-plus", label: "Spark+" },
  { id: "prima", label: "Prima" },
];

export const supportedModels: ModelEntry[] = [
  { id: 1, plan: "free", name: "DeepSeek V3.2", vendor: vendors.deepseek },
  { id: 2, plan: "free", name: "Kimi K2.5", vendor: vendors.moonshot },
  { id: 3, plan: "free", name: "GLM 5.3 Flash", vendor: vendors.zhipu },
  { id: 4, plan: "free", name: "Qwen3.8 Flash", vendor: vendors.qwen },
  { id: 5, plan: "free", name: "MiniMax M3.1 Flash", vendor: vendors.minimax },
  { id: 6, plan: "free", name: "MiMo V2.6 Flash", vendor: vendors.xiaomi },
  { id: 7, plan: "spark", name: "Doubao Seed 2.1 Turbo", vendor: vendors.bytedance },
  { id: 8, plan: "spark", name: "DeepSeek V4.1 Flash", vendor: vendors.deepseek },
  { id: 9, plan: "spark", name: "MiniMax M3", vendor: vendors.minimax },
  { id: 10, plan: "spark", name: "MiMo V2.6 Pro", vendor: vendors.xiaomi },
  { id: 11, plan: "spark", name: "Doubao Seed Code", vendor: vendors.bytedance },
  { id: 12, plan: "spark", name: "Kimi K2.7 Code", vendor: vendors.moonshot },
  { id: 13, plan: "spark", name: "MiniMax M2.7", vendor: vendors.minimax },
  { id: 14, plan: "spark-plus", name: "DeepSeek V4 Pro", vendor: vendors.deepseek },
  { id: 15, plan: "spark-plus", name: "GLM 5.3", vendor: vendors.zhipu },
  { id: 16, plan: "spark-plus", name: "Qwen3.8 Max", vendor: vendors.qwen },
  { id: 17, plan: "spark-plus", name: "Kimi K3.1 Pro", vendor: vendors.moonshot },
  { id: 18, plan: "spark-plus", name: "MiniMax M4", vendor: vendors.minimax },
  { id: 19, plan: "spark-plus", name: "Doubao Seed 2.1 Pro", vendor: vendors.bytedance },
  { id: 20, plan: "spark-plus", name: "GLM 5.2", vendor: vendors.zhipu },
  { id: 21, plan: "prima", name: "Qwen4 Max", vendor: vendors.qwen },
  { id: 22, plan: "prima", name: "GLM 5.4", vendor: vendors.zhipu },
  { id: 23, plan: "prima", name: "Kimi K3", vendor: vendors.moonshot },
  { id: 24, plan: "prima", name: "Kimi K3.1 Pro Highspeed", vendor: vendors.moonshot },
  { id: 25, plan: "prima", name: "Step 5 Preview", vendor: vendors.stepfun },
];

export function groupModelsByPlan(entries: ModelEntry[]) {
  return modelPlans
    .map((plan) => ({
      plan,
      models: entries.filter((entry) => entry.plan === plan.id),
    }))
    .filter((group) => group.models.length > 0);
}

//G itHub@Oxygen AILab | OxygenA ILab@Starsai lsClover
export function uniqueVendors(entries: ModelEntry[]) {
  const seen = new Set<string>();
  return entries.filter((entry) => {
    if (seen.has(entry.vendor.key)) return false;
    seen.add(entry.vendor.key);
    return true;
  }).map((entry) => entry.vendor);
}
