import type {
  OpportunityCostErrors,
  OpportunityCostInputs,
  OpportunityCostResult,
} from '@/src/types/decision';

/**
 * Deterministic client-side Opportunity-Cost Calculator.
 *
 * Truthfulness & privacy rules:
 * - Pure arithmetic only; never uses an LLM or external service.
 * - Personal financial inputs stay strictly local in browser memory.
 * - Never assumes income, savings, or budget defaults.
 * - Shows a calculation ONLY when all required inputs for it are valid.
 * - Rejects negative numbers, non-finite values, invalid strings, and division by zero.
 */

const INR_FORMATTER_WHOLE = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const INR_FORMATTER_DECIMALS = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(value: number): string {
  if (!Number.isFinite(value)) return '—';
  const isWhole = Math.abs(value - Math.round(value)) < 0.005;
  return isWhole ? INR_FORMATTER_WHOLE.format(value) : INR_FORMATTER_DECIMALS.format(value);
}

export function formatDecimal(value: number, maxFractionDigits = 2): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
}

/**
 * Extracts a positive numeric price from a raw string such as "₹2,499", "INR 1,299.50", or "999".
 * Returns null when the string cannot be cleanly parsed to a positive finite number.
 */
export function parsePositivePriceString(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  const cleaned = raw.replace(/[₹,\s]/g, '').replace(/^(?:inr|rs\.?)/i, '');
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return '';
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return '';
  return cleaned;
}

interface ParsedField {
  value: number | null;
  error?: string;
}

function parseOptionalNumber(
  raw: string,
  options: {
    label: string;
    requirePositive?: boolean;
    requirePositiveInt?: boolean;
    allowZero?: boolean;
  },
): ParsedField {
  const trimmed = raw.trim().replace(/[₹,\s]/g, '');
  if (trimmed.length === 0) {
    return {value: null};
  }

  // Reject malformed strings like "12abc", "--5", "Infinity", "NaN".
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return {value: null, error: `Enter a valid number for ${options.label}.`};
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return {value: null, error: `Enter a finite number for ${options.label}.`};
  }

  if (parsed < 0) {
    return {value: null, error: `${options.label} cannot be negative.`};
  }

  if (options.requirePositiveInt) {
    if (!Number.isInteger(parsed) || parsed <= 0) {
      return {value: null, error: `${options.label} must be a whole number of at least 1.`};
    }
    return {value: parsed};
  }

  if (options.requirePositive && parsed === 0) {
    return {value: null, error: `${options.label} must be greater than zero.`};
  }

  if (!options.allowZero && parsed === 0) {
    return {value: null, error: `${options.label} must be greater than zero.`};
  }

  return {value: parsed};
}

export function calculateOpportunityCost(inputs: OpportunityCostInputs): OpportunityCostResult {
  const errors: OpportunityCostErrors = {};

  const priceField = parseOptionalNumber(inputs.productPrice, {
    label: 'Product price',
    allowZero: true,
  });
  if (priceField.error) errors.productPrice = priceField.error;

  const quantityField = parseOptionalNumber(inputs.quantity, {
    label: 'Quantity',
    requirePositiveInt: true,
  });
  if (quantityField.error) errors.quantity = quantityField.error;

  const dailyField = parseOptionalNumber(inputs.dailySpending, {
    label: 'Daily spending',
    requirePositive: true,
  });
  if (dailyField.error) errors.dailySpending = dailyField.error;

  const savingsField = parseOptionalNumber(inputs.monthlySavingsGoal, {
    label: 'Monthly savings goal',
    requirePositive: true,
  });
  if (savingsField.error) errors.monthlySavingsGoal = savingsField.error;

  const budgetField = parseOptionalNumber(inputs.availableBudget, {
    label: 'Available shopping budget',
    allowZero: true,
  });
  if (budgetField.error) errors.availableBudget = budgetField.error;

  const parsedPrice = priceField.value;
  // When quantity is left blank, treat as 1 only if product price itself is validly entered.
  const quantityIsEmpty = inputs.quantity.trim().length === 0;
  const parsedQuantity =
    quantityField.value !== null
      ? quantityField.value
      : quantityIsEmpty && !quantityField.error && parsedPrice !== null
        ? 1
        : null;

  const totalPurchaseCost =
    parsedPrice !== null && parsedQuantity !== null ? parsedPrice * parsedQuantity : null;

  const equivalentDailySpendingDays =
    totalPurchaseCost !== null && dailyField.value !== null && dailyField.value > 0
      ? totalPurchaseCost / dailyField.value
      : null;

  const percentOfMonthlySavingsGoal =
    totalPurchaseCost !== null && savingsField.value !== null && savingsField.value > 0
      ? (totalPurchaseCost / savingsField.value) * 100
      : null;

  const remainingShoppingBudget =
    totalPurchaseCost !== null && budgetField.value !== null
      ? budgetField.value - totalPurchaseCost
      : null;

  const trimmedAlt = inputs.alternativeGoal.trim();

  return {
    errors,
    hasErrors: Object.keys(errors).length > 0,
    parsedPrice,
    parsedQuantity,
    totalPurchaseCost,
    equivalentDailySpendingDays,
    percentOfMonthlySavingsGoal,
    remainingShoppingBudget,
    alternativeGoal: trimmedAlt.length > 0 ? trimmedAlt : null,
  };
}
