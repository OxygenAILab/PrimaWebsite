import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(root, "src", "data", "prima-model-catalog.json");
const publicPath = path.join(root, "public", "prima-model-catalog.v1.json");
const checkOnly = process.argv.includes("--check");

function fail(message) {
  throw new Error(`[prima-model-catalog] ${message}`);
}

function validate(catalog) {
  if (catalog.schema_version !== "prima-model-catalog/v1") {
    fail(`unexpected schema_version: ${catalog.schema_version}`);
  }
  if (!catalog.revision?.trim()) fail("revision is required");
  if (!catalog.source_url?.trim()) fail("source_url is required");

  const plans = new Map();
  for (const plan of catalog.plans ?? []) {
    if (!plan.id || !plan.label || !Number.isInteger(plan.rank)) {
      fail("every plan requires id, label and integer rank");
    }
    if (plans.has(plan.id)) fail(`duplicate plan: ${plan.id}`);
    plans.set(plan.id, plan);
  }
  if (plans.size !== 4) fail(`expected 4 public plans, got ${plans.size}`);

  const subscriptionPlans = new Set();
  for (const plan of catalog.subscription_plans ?? []) {
    if (!plan.code || !plans.has(plan.public_plan)) {
      fail(`invalid subscription plan: ${JSON.stringify(plan)}`);
    }
    if (subscriptionPlans.has(plan.code)) fail(`duplicate subscription plan: ${plan.code}`);
    subscriptionPlans.add(plan.code);
  }
  if (subscriptionPlans.size === 0) fail("at least one subscription plan is required");

  const modelIds = new Set();
  const modelKeys = new Set();
  const aliases = new Set();
  const counts = new Map([...plans.keys()].map((plan) => [plan, 0]));
  for (const model of catalog.models ?? []) {
    if (!Number.isInteger(model.id) || model.id <= 0) fail(`invalid model id: ${model.id}`);
    if (!model.key?.trim() || !model.name?.trim()) fail(`model ${model.id} needs key and name`);
    if (!plans.has(model.plan)) fail(`model ${model.key} uses unknown plan ${model.plan}`);
    if (!catalog.vendors?.[model.vendor]) fail(`model ${model.key} uses unknown vendor ${model.vendor}`);
    if (model.modality !== "text") fail(`public model ${model.key} must be a text family`);
    if (!Array.isArray(model.aliases) || model.aliases.length === 0) {
      fail(`model ${model.key} needs at least one runtime alias`);
    }
    if (modelIds.has(model.id)) fail(`duplicate model id: ${model.id}`);
    if (modelKeys.has(model.key)) fail(`duplicate model key: ${model.key}`);
    modelIds.add(model.id);
    modelKeys.add(model.key);
    counts.set(model.plan, (counts.get(model.plan) ?? 0) + 1);
    for (const alias of model.aliases) {
      if (!alias?.trim()) fail(`model ${model.key} has an empty alias`);
      if (aliases.has(alias)) fail(`runtime alias ${alias} is assigned more than once`);
      aliases.add(alias);
    }
  }

  const expected = new Map([
    ["free", 6],
    ["spark", 7],
    ["spark-plus", 7],
    ["prima", 5],
  ]);
  for (const [plan, count] of expected) {
    if (counts.get(plan) !== count) fail(`plan ${plan} expected ${count} models, got ${counts.get(plan)}`);
  }
  if (catalog.models.length !== 25) fail(`expected 25 public models, got ${catalog.models.length}`);

  const mediaPlans = new Set(catalog.media_policy?.public_plans ?? []);
  if (mediaPlans.size !== plans.size) fail("media policy must cover every public plan");
  for (const plan of plans.keys()) {
    if (!mediaPlans.has(plan)) fail(`media policy omits plan ${plan}`);
  }
}

//G itH ub@OxygenAILab | OxygenA ILab@Starsai lsClover
const catalog = JSON.parse(await readFile(sourcePath, "utf8"));
validate(catalog);
const rendered = `${JSON.stringify(catalog, null, 2)}\n`;

if (checkOnly) {
  const published = await readFile(publicPath, "utf8");
  if (published !== rendered) {
    fail("public/prima-model-catalog.v1.json is stale; run npm run catalog:sync");
  }
} else {
  await mkdir(path.dirname(publicPath), { recursive: true });
  await writeFile(publicPath, rendered, "utf8");
}

console.log(
  `[prima-model-catalog] ${checkOnly ? "verified" : "published"} revision ${catalog.revision} (${catalog.models.length} models)`,
);
