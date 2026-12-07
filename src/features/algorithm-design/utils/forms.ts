// @ts-check

import {
  formatActivitiesText,
  formatCoinsText,
  formatItemsText,
  parseActivitiesText,
  parseCoinsText,
  parseItemsText,
} from './parsers';

/** @typedef {{ [field: string]: string }} FormState */
/** @typedef {{ input: Record<string, unknown> } | { errorKey: string }} FormParseResult */

/**
 * Projects an algorithm input into the compact form state used by the rail.
 *
 * @param {string} algoId
 * @param {Record<string, any>} input
 * @returns {FormState}
 */
export function formFromInput(algoId: string, input: Record<string, unknown>): Record<string, string> {
  if (algoId === 'fibonacci-dp') {
    return { n: String(input.n) };
  }
  if (algoId === 'knapsack-01') {
    return { capacity: String(input.capacity), itemsText: formatItemsText(input.items as Array<{ name: string; weight: number; value: number }>) };
  }
  if (algoId === 'lcs') {
    return { a: String(input.a ?? ''), b: String(input.b ?? '') };
  }
  if (algoId === 'coin-change-dp') {
    return { coinsText: formatCoinsText(input.coins as number[]), amount: String(input.amount) };
  }
  if (algoId === 'activity-selection') {
    return { activitiesText: formatActivitiesText(input.activities as Array<{ name: string; start: number; end: number }>) };
  }
  if (algoId === 'fractional-knapsack') {
    return { capacity: String(input.capacity), itemsText: formatItemsText(input.items as Array<{ name: string; weight: number; value: number }>) };
  }
  return { coinsText: formatCoinsText(input.coins as number[]), amount: String(input.amount) };
}

/**
 * Validates one form and returns the engine input, or the i18n error key that
 * the rail should display. Limits mirror the algorithm engines exactly.
 *
 * @param {string} algoId
 * @param {FormState} form
 * @returns {FormParseResult}
 */
export function parseForm(algoId: string, form: Record<string, string>) {
  if (algoId === 'fibonacci-dp') {
    const n = Number(form.n);
    if (!Number.isInteger(n) || n < 1 || n > 12) return { errorKey: 'errors.invalidInput' };
    return { input: { n } };
  }

  if (algoId === 'knapsack-01') {
    const capacity = Number(form.capacity);
    const items = parseItemsText(form.itemsText, { maxItems: 6, integerWeights: true });
    if (!Number.isInteger(capacity) || capacity < 0 || capacity > 12 || !items) {
      return { errorKey: 'errors.invalidItems' };
    }
    return { input: { capacity, items } };
  }

  if (algoId === 'lcs') {
    const a = String(form.a ?? '').trim();
    const b = String(form.b ?? '').trim();
    if (a.length > 10 || b.length > 10) return { errorKey: 'errors.invalidInput' };
    return { input: { a, b } };
  }

  if (algoId === 'coin-change-dp') {
    const coins = parseCoinsText(form.coinsText, { maxCoins: 6 });
    const amount = Number(form.amount);
    if (!coins || !Number.isInteger(amount) || amount < 0 || amount > 20) {
      return { errorKey: 'errors.invalidCoins' };
    }
    return { input: { coins, amount } };
  }

  if (algoId === 'activity-selection') {
    const activities = parseActivitiesText(form.activitiesText);
    if (!activities) return { errorKey: 'errors.invalidActivities' };
    return { input: { activities } };
  }

  if (algoId === 'fractional-knapsack') {
    const capacity = Number(form.capacity);
    const items = parseItemsText(form.itemsText, { maxItems: 10, integerWeights: false });
    if (!Number.isFinite(capacity) || capacity <= 0 || !items) {
      return { errorKey: 'errors.invalidItems' };
    }
    return { input: { capacity, items } };
  }

  if (algoId === 'greedy-coin-change') {
    const coins = parseCoinsText(form.coinsText, { maxCoins: 8 });
    const amount = Number(form.amount);
    if (!coins || !Number.isInteger(amount) || amount < 0 || amount > 200) {
      return { errorKey: 'errors.invalidCoins' };
    }
    return { input: { coins, amount } };
  }

  return { errorKey: 'errors.invalidInput' };
}
