import type { Plan, Price } from './types';

export type Interval = Price['interval'];

export const priceFor = (plan: Plan, interval: Interval) =>
  plan.prices.find((p) => p.interval === interval) ?? null;

/** Plans that can be bought at this interval, cheapest tier first. */
export const plansFor = (plans: Plan[], interval: Interval) =>
  plans.filter((p) => priceFor(p, interval)).sort((a, b) => a.rank - b.rank);

/**
 * The yearly saving, as a whole percent, shared by every plan; null when plans
 * disagree, a price is missing or there is no saving, so the page never
 * promises a discount that a plan doesn't have.
 */
export function yearlySavingPercent(plans: Plan[]): number | null {
  const savings = new Set<number>();
  for (const plan of plans) {
    const month = priceFor(plan, 'month');
    const year = priceFor(plan, 'year');
    if (!month || !year || month.currency !== year.currency) return null;
    savings.add(Math.round((1 - year.amountMinor / (month.amountMinor * 12)) * 100));
  }
  const [only] = savings;
  return savings.size === 1 && only !== undefined && only > 0 ? only : null;
}

/** Finds the plan and price a Paddle price id belongs to. */
export function findPrice(plans: Plan[], priceId: string): { plan: Plan; price: Price } | null {
  for (const plan of plans) {
    const price = plan.prices.find((p) => p.priceId === priceId);
    if (price) return { plan, price };
  }
  return null;
}
