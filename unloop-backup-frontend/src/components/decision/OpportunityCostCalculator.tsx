import {Calculator, RotateCcw} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import type {OpportunityCostInputs} from '@/src/types/decision';
import {
  calculateOpportunityCost,
  formatDecimal,
  formatINR,
  parsePositivePriceString,
} from '@/src/utils/opportunityCost';

interface OpportunityCostCalculatorProps {
  prefillPrice: string | null;
}

/**
 * Interactive deterministic Opportunity-Cost Calculator.
 * Keeps all personal financial inputs strictly local in browser memory
 * and never sends them to the backend or an LLM.
 */
export function OpportunityCostCalculator({prefillPrice}: OpportunityCostCalculatorProps) {
  const initialPrice = useMemo(() => parsePositivePriceString(prefillPrice), [prefillPrice]);

  const [inputs, setInputs] = useState<OpportunityCostInputs>({
    productPrice: initialPrice,
    quantity: '1',
    dailySpending: '',
    monthlySavingsGoal: '',
    availableBudget: '',
    alternativeGoal: '',
  });
  const [userEditedPrice, setUserEditedPrice] = useState(false);

  useEffect(() => {
    if (!userEditedPrice) {
      setInputs((prev) => ({
        ...prev,
        productPrice: initialPrice,
      }));
    }
  }, [initialPrice, userEditedPrice]);

  const result = useMemo(() => calculateOpportunityCost(inputs), [inputs]);

  const handleChange = (field: keyof OpportunityCostInputs, value: string) => {
    if (field === 'productPrice') {
      setUserEditedPrice(true);
    }
    setInputs((prev) => ({...prev, [field]: value}));
  };

  const handleReset = () => {
    setUserEditedPrice(false);
    setInputs({
      productPrice: initialPrice,
      quantity: '1',
      dailySpending: '',
      monthlySavingsGoal: '',
      availableBudget: '',
      alternativeGoal: '',
    });
  };

  const hasAnyResult =
    result.totalPurchaseCost !== null ||
    result.equivalentDailySpendingDays !== null ||
    result.percentOfMonthlySavingsGoal !== null ||
    result.remainingShoppingBudget !== null;

  return (
    <section
      aria-labelledby="opportunity-cost-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5D5DA]/80 pb-4">
        <div className="space-y-1">
          <div className="flex items-start gap-2.5 text-[#681332]">
            <Calculator className="mt-1 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <h2
              id="opportunity-cost-heading"
              className="font-editorial text-[1.45rem] font-medium leading-tight text-[#251C21]"
            >
              Opportunity-Cost Calculator
            </h2>
          </div>
          <p className="font-body text-[13px] leading-relaxed text-[#5C4A52]">
            All inputs are optional and stay strictly on your device. No financial figures are
            assumed or sent to the server.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-3 font-body text-[12.5px] font-medium text-[#5C4A52] transition-colors hover:border-[#681332]/40 hover:text-[#681332]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        {/* Inputs */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-start">
          <div>
            <label
              htmlFor="calc-product-price"
              className="flex min-h-[20px] items-end font-body text-[13px] font-medium text-[#251C21] sm:min-h-[38px]"
            >
              Product price (₹)
            </label>
            <input
              id="calc-product-price"
              type="text"
              inputMode="decimal"
              value={inputs.productPrice}
              onChange={(e) => handleChange('productPrice', e.target.value)}
              placeholder="e.g. 2499"
              aria-invalid={Boolean(result.errors.productPrice)}
              aria-describedby={result.errors.productPrice ? 'calc-product-price-err' : undefined}
              className="mt-1 h-10 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3 font-body text-[14px] text-[#251C21] lining-nums tabular-nums focus:border-[#681332] focus:outline-none focus:ring-2 focus:ring-[#681332]/20"
            />
            {result.errors.productPrice && (
              <p
                id="calc-product-price-err"
                role="alert"
                className="mt-1 font-body text-[12px] text-[#8C1D40]"
              >
                {result.errors.productPrice}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="calc-quantity"
              className="flex min-h-[20px] items-end font-body text-[13px] font-medium text-[#251C21] sm:min-h-[38px]"
            >
              Quantity
            </label>
            <input
              id="calc-quantity"
              type="text"
              inputMode="numeric"
              value={inputs.quantity}
              onChange={(e) => handleChange('quantity', e.target.value)}
              placeholder="1"
              aria-invalid={Boolean(result.errors.quantity)}
              aria-describedby={result.errors.quantity ? 'calc-quantity-err' : undefined}
              className="mt-1 h-10 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3 font-body text-[14px] text-[#251C21] lining-nums tabular-nums focus:border-[#681332] focus:outline-none focus:ring-2 focus:ring-[#681332]/20"
            />
            {result.errors.quantity && (
              <p
                id="calc-quantity-err"
                role="alert"
                className="mt-1 font-body text-[12px] text-[#8C1D40]"
              >
                {result.errors.quantity}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="calc-daily-spending"
              className="flex min-h-[20px] items-end font-body text-[13px] font-medium leading-snug text-[#251C21] sm:min-h-[38px]"
            >
              <span>
                Daily spending (₹) <span className="font-normal text-[#78656E]">(optional)</span>
              </span>
            </label>
            <input
              id="calc-daily-spending"
              type="text"
              inputMode="decimal"
              value={inputs.dailySpending}
              onChange={(e) => handleChange('dailySpending', e.target.value)}
              placeholder="e.g. 500"
              aria-invalid={Boolean(result.errors.dailySpending)}
              aria-describedby={result.errors.dailySpending ? 'calc-daily-err' : undefined}
              className="mt-1 h-10 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3 font-body text-[14px] text-[#251C21] lining-nums tabular-nums focus:border-[#681332] focus:outline-none focus:ring-2 focus:ring-[#681332]/20"
            />
            {result.errors.dailySpending && (
              <p
                id="calc-daily-err"
                role="alert"
                className="mt-1 font-body text-[12px] text-[#8C1D40]"
              >
                {result.errors.dailySpending}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="calc-savings-goal"
              className="flex min-h-[20px] items-end font-body text-[13px] font-medium leading-snug text-[#251C21] sm:min-h-[38px]"
            >
              <span>
                Monthly savings goal (₹){' '}
                <span className="font-normal text-[#78656E]">(optional)</span>
              </span>
            </label>
            <input
              id="calc-savings-goal"
              type="text"
              inputMode="decimal"
              value={inputs.monthlySavingsGoal}
              onChange={(e) => handleChange('monthlySavingsGoal', e.target.value)}
              placeholder="e.g. 10000"
              aria-invalid={Boolean(result.errors.monthlySavingsGoal)}
              aria-describedby={result.errors.monthlySavingsGoal ? 'calc-savings-err' : undefined}
              className="mt-1 h-10 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3 font-body text-[14px] text-[#251C21] lining-nums tabular-nums focus:border-[#681332] focus:outline-none focus:ring-2 focus:ring-[#681332]/20"
            />
            {result.errors.monthlySavingsGoal && (
              <p
                id="calc-savings-err"
                role="alert"
                className="mt-1 font-body text-[12px] text-[#8C1D40]"
              >
                {result.errors.monthlySavingsGoal}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="calc-available-budget"
              className="flex min-h-[20px] items-end font-body text-[13px] font-medium leading-snug text-[#251C21] sm:min-h-[38px]"
            >
              <span>
                Available shopping budget (₹){' '}
                <span className="font-normal text-[#78656E]">(optional)</span>
              </span>
            </label>
            <input
              id="calc-available-budget"
              type="text"
              inputMode="decimal"
              value={inputs.availableBudget}
              onChange={(e) => handleChange('availableBudget', e.target.value)}
              placeholder="e.g. 5000"
              aria-invalid={Boolean(result.errors.availableBudget)}
              aria-describedby={result.errors.availableBudget ? 'calc-budget-err' : undefined}
              className="mt-1 h-10 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3 font-body text-[14px] text-[#251C21] lining-nums tabular-nums focus:border-[#681332] focus:outline-none focus:ring-2 focus:ring-[#681332]/20"
            />
            {result.errors.availableBudget && (
              <p
                id="calc-budget-err"
                role="alert"
                className="mt-1 font-body text-[12px] text-[#8C1D40]"
              >
                {result.errors.availableBudget}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="calc-alternative-goal"
              className="flex min-h-[20px] items-end font-body text-[13px] font-medium leading-snug text-[#251C21] sm:min-h-[38px]"
            >
              <span>
                Alternative purchase or goal{' '}
                <span className="font-normal text-[#78656E]">(optional)</span>
              </span>
            </label>
            <input
              id="calc-alternative-goal"
              type="text"
              maxLength={120}
              value={inputs.alternativeGoal}
              onChange={(e) => handleChange('alternativeGoal', e.target.value)}
              placeholder="e.g. Weekend train ticket"
              className="mt-1 h-10 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3 font-body text-[14px] text-[#251C21] focus:border-[#681332] focus:outline-none focus:ring-2 focus:ring-[#681332]/20"
            />
          </div>
        </div>

        {/* Deterministic Output */}
        <div
          aria-live="polite"
          className="rounded-xl border border-[#E5D5DA] bg-[#F8F4EE] p-5"
        >
          <p className="font-body text-[12px] font-semibold uppercase tracking-[0.08em] text-[#78656E]">
            Calculated trade-offs
          </p>

          {!hasAnyResult ? (
            <p className="mt-3 font-body text-[13.5px] leading-relaxed text-[#5C4A52]">
              Enter a valid product price (and any optional figures you choose) to calculate exact
              opportunity-cost trade-offs.
            </p>
          ) : (
            <dl className="mt-3 divide-y divide-[#E5D5DA]">
              {result.totalPurchaseCost !== null && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3 first:pt-0">
                  <dt className="font-body text-[13.5px] text-[#5C4A52]">Total purchase cost</dt>
                  <dd className="font-body text-[1.25rem] font-semibold text-[#681332] lining-nums tabular-nums">
                    {formatINR(result.totalPurchaseCost)}
                  </dd>
                </div>
              )}

              {result.equivalentDailySpendingDays !== null && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                  <dt className="font-body text-[13.5px] text-[#5C4A52]">
                    Equivalent daily spending
                  </dt>
                  <dd className="font-body text-[1.1rem] font-semibold text-[#251C21] lining-nums tabular-nums">
                    {formatDecimal(result.equivalentDailySpendingDays, 1)}{' '}
                    {Math.abs(result.equivalentDailySpendingDays - 1) < 0.05 ? 'day' : 'days'}
                  </dd>
                </div>
              )}

              {result.percentOfMonthlySavingsGoal !== null && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                  <dt className="font-body text-[13.5px] text-[#5C4A52]">
                    Share of monthly savings goal
                  </dt>
                  <dd className="font-body text-[1.1rem] font-semibold text-[#251C21] lining-nums tabular-nums">
                    {formatDecimal(result.percentOfMonthlySavingsGoal, 1)}%
                  </dd>
                </div>
              )}

              {result.remainingShoppingBudget !== null && (
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                  <dt className="font-body text-[13.5px] text-[#5C4A52]">
                    Remaining shopping budget
                  </dt>
                  <dd
                    className={`font-body text-[1.1rem] font-semibold lining-nums tabular-nums ${
                      result.remainingShoppingBudget < 0 ? 'text-[#8C1D40]' : 'text-[#251C21]'
                    }`}
                  >
                    {formatINR(result.remainingShoppingBudget)}
                  </dd>
                </div>
              )}
            </dl>
          )}

          {result.alternativeGoal && result.totalPurchaseCost !== null && (
            <p className="mt-4 border-t border-[#E5D5DA] pt-3 font-body text-[13px] leading-relaxed text-[#5C4A52]">
              Alternative goal noted: <span className="font-medium text-[#251C21]">{result.alternativeGoal}</span>{' '}
              — weigh whether <span className="lining-nums tabular-nums font-medium">{formatINR(result.totalPurchaseCost)}</span>{' '}
              serves that goal better today.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
