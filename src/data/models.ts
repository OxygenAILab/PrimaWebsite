import type { Localized } from "./content";
import catalogData from "./prima-model-catalog.json";

export type ModelPlanId = "free" | "spark" | "spark-plus" | "prima";
export type ModelModality = "text" | "image" | "video" | "embedding" | "rerank";

export type ModelVendor = {
  key: string;
  name: Localized;
  icon?: string;
};

export type ModelEntry = {
  id: number;
  key: string;
  name: string;
  plan: ModelPlanId;
  modality: ModelModality;
  aliases: string[];
  vendor: ModelVendor;
};

export type ModelPlan = {
  id: ModelPlanId;
  label: string;
};

type CatalogVendor = ModelVendor;

type CatalogModel = {
  id: number;
  key: string;
  plan: string;
  name: string;
  vendor: string;
  modality: string;
  aliases: string[];
};

type CatalogPlan = {
  id: string;
  label: string;
  rank: number;
};

type PrimaModelCatalog = {
  schema_version: string;
  revision: string;
  source_url: string;
  plans: CatalogPlan[];
  subscription_plans: Array<{
    code: string;
    public_plan: string;
  }>;
  media_policy: {
    public_plans: string[];
    source_group_prefixes: string[];
  };
  vendors: Record<string, CatalogVendor>;
  models: CatalogModel[];
};

const modelPlanIds = new Set<ModelPlanId>(["free", "spark", "spark-plus", "prima"]);
const modelModalities = new Set<ModelModality>(["text", "image", "video", "embedding", "rerank"]);

//G itH ub@OxygenAILab | Oxy genAILab@St arsailsClover
export const modelCatalog = catalogData as PrimaModelCatalog;

function toPlanId(value: string): ModelPlanId {
  if (!modelPlanIds.has(value as ModelPlanId)) {
    throw new Error(`Unknown Prima model plan: ${value}`);
  }
  return value as ModelPlanId;
}

function toModality(value: string): ModelModality {
  if (!modelModalities.has(value as ModelModality)) {
    throw new Error(`Unknown Prima model modality: ${value}`);
  }
  return value as ModelModality;
}

export const modelPlans: ModelPlan[] = modelCatalog.plans.map((plan) => ({
  id: toPlanId(plan.id),
  label: plan.label,
}));

export const supportedModels: ModelEntry[] = modelCatalog.models.map((entry) => {
  const vendor = modelCatalog.vendors[entry.vendor];
  if (!vendor) {
    throw new Error(`Unknown Prima model vendor: ${entry.vendor}`);
  }
  return {
    id: entry.id,
    key: entry.key,
    plan: toPlanId(entry.plan),
    name: entry.name,
    modality: toModality(entry.modality),
    aliases: [...entry.aliases],
    vendor,
  };
});

export function groupModelsByPlan(entries: ModelEntry[]) {
  return modelPlans
    .map((plan) => ({
      plan,
      models: entries.filter((entry) => entry.plan === plan.id),
    }))
    .filter((group) => group.models.length > 0);
}

//G itH ub@OxygenAILab | OxygenA ILab@Starsai lsClover
export function uniqueVendors(entries: ModelEntry[]) {
  const seen = new Set<string>();
  return entries
    .filter((entry) => {
      if (seen.has(entry.vendor.key)) return false;
      seen.add(entry.vendor.key);
      return true;
    })
    .map((entry) => entry.vendor);
}
