import { subscriptionConfigsModel } from "@src/models/subscriptionConfigs";

export const DEFAULT_SERVICE_LIMIT = 1;

// Used when no subscriptionConfigs row exists yet for a given plan SKU,
// so plan limits still work correctly before an admin seeds the config table.
const FALLBACK_LIMITS_BY_KEYWORD: [string, number][] = [
  ["premium", 5],
  ["base", 1],
];

export const resolveServiceLimit = async (subscriptionPlanId?: string | null): Promise<number> => {
  if (!subscriptionPlanId) return DEFAULT_SERVICE_LIMIT;

  const planConfig: any = await subscriptionConfigsModel.findOne({
    where: { skuId: subscriptionPlanId },
    raw: true,
  });
  if (planConfig?.serviceCount) return planConfig.serviceCount;

  const fallback = FALLBACK_LIMITS_BY_KEYWORD.find(([keyword]) => subscriptionPlanId.includes(keyword));
  return fallback ? fallback[1] : DEFAULT_SERVICE_LIMIT;
};
