import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateOpportunityCost,
  formatINR,
  parsePositivePriceString,
} from './opportunityCost';

test('parsePositivePriceString parses INR formats cleanly and rejects invalid inputs', () => {
  assert.equal(parsePositivePriceString('₹2,499'), '2499');
  assert.equal(parsePositivePriceString('INR 1,299.50'), '1299.50');
  assert.equal(parsePositivePriceString('Rs. 499'), '499');
  assert.equal(parsePositivePriceString('0'), '');
  assert.equal(parsePositivePriceString('-500'), '');
  assert.equal(parsePositivePriceString('free'), '');
  assert.equal(parsePositivePriceString(null), '');
});

test('calculateOpportunityCost computes exact trade-offs when all valid inputs are provided', () => {
  const result = calculateOpportunityCost({
    productPrice: '2500',
    quantity: '2',
    dailySpending: '500',
    monthlySavingsGoal: '20000',
    availableBudget: '4000',
    alternativeGoal: 'Train ticket',
  });

  assert.equal(result.hasErrors, false);
  assert.equal(result.totalPurchaseCost, 5000);
  assert.equal(result.equivalentDailySpendingDays, 10);
  assert.equal(result.percentOfMonthlySavingsGoal, 25);
  assert.equal(result.remainingShoppingBudget, -1000);
  assert.equal(result.alternativeGoal, 'Train ticket');
});

test('calculateOpportunityCost formats INR values accurately', () => {
  assert.equal(formatINR(2499), '₹2,499');
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatINR(1299.5), '₹1,299.50');
  assert.equal(formatINR(-1000), '-₹1,000');
  assert.equal(formatINR(Number.NaN), '—');
});

test('calculateOpportunityCost hides derived values when optional fields are blank', () => {
  const result = calculateOpportunityCost({
    productPrice: '1500',
    quantity: '',
    dailySpending: '',
    monthlySavingsGoal: '',
    availableBudget: '',
    alternativeGoal: '',
  });

  assert.equal(result.hasErrors, false);
  assert.equal(result.totalPurchaseCost, 1500);
  assert.equal(result.equivalentDailySpendingDays, null);
  assert.equal(result.percentOfMonthlySavingsGoal, null);
  assert.equal(result.remainingShoppingBudget, null);
  assert.equal(result.alternativeGoal, null);
});

test('calculateOpportunityCost rejects negative values, invalid strings, and division by zero', () => {
  const result = calculateOpportunityCost({
    productPrice: '-100',
    quantity: '0',
    dailySpending: '0',
    monthlySavingsGoal: '0',
    availableBudget: 'abc',
    alternativeGoal: '   ',
  });

  assert.equal(result.hasErrors, true);
  assert.match(result.errors.productPrice ?? '', /negative/i);
  assert.match(result.errors.quantity ?? '', /at least 1/i);
  assert.match(result.errors.dailySpending ?? '', /greater than zero/i);
  assert.match(result.errors.monthlySavingsGoal ?? '', /greater than zero/i);
  assert.match(result.errors.availableBudget ?? '', /valid number/i);
  assert.equal(result.totalPurchaseCost, null);
  assert.equal(result.equivalentDailySpendingDays, null);
  assert.equal(result.percentOfMonthlySavingsGoal, null);
  assert.equal(result.remainingShoppingBudget, null);
});

test('calculateOpportunityCost rejects fractional quantity values', () => {
  const result = calculateOpportunityCost({
    productPrice: '1000',
    quantity: '1.5',
    dailySpending: '',
    monthlySavingsGoal: '',
    availableBudget: '',
    alternativeGoal: '',
  });

  assert.equal(result.hasErrors, true);
  assert.match(result.errors.quantity ?? '', /whole number/i);
  assert.equal(result.totalPurchaseCost, null);
});
