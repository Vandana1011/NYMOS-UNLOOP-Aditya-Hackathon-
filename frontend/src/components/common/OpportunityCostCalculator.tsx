import { useState } from "react";
import { Calculator } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/Input";

interface OpportunityCostCalculatorProps {
  defaultPrice?: number;
}

/**
 * Neutral Opportunity-cost calculator (R1 · R3 · R5 Frontend Lead deliverable).
 * Compares advertised price against user-supplied hourly earnings or budget
 * without ever recommending to buy or avoid the item.
 */
export function OpportunityCostCalculator({ defaultPrice }: OpportunityCostCalculatorProps) {
  const { t } = useTranslation();
  const [price, setPrice] = useState(defaultPrice ? String(defaultPrice) : "");
  const [hourlyRate, setHourlyRate] = useState("");
  const [monthlyBudget, setMonthlyBudget] = useState("");

  const numericPrice = Number.parseFloat(price);
  const numericHourly = Number.parseFloat(hourlyRate);
  const numericBudget = Number.parseFloat(monthlyBudget);

  const hoursRequired =
    Number.isFinite(numericPrice) && numericPrice > 0 && Number.isFinite(numericHourly) && numericHourly > 0
      ? (numericPrice / numericHourly).toFixed(1)
      : null;

  const budgetPct =
    Number.isFinite(numericPrice) && numericPrice > 0 && Number.isFinite(numericBudget) && numericBudget > 0
      ? ((numericPrice / numericBudget) * 100).toFixed(1)
      : null;

  return (
    <div className="rounded-2xl border border-[#E5D9DD] bg-white p-5">
      <div className="flex items-start gap-3">
        <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EED6DF]/75 text-[#681332]">
          <Calculator className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-display text-base font-bold text-[#251C21]">
            {t("opportunityCost.title")}
          </h3>
          <p className="mt-0.5 text-xs text-[#665860]">{t("opportunityCost.subtitle")}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="occ-price" className="mb-1 block text-xs font-medium text-[#251C21]">
            {t("opportunityCost.priceLabel")}
          </label>
          <Input
            id="occ-price"
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="occ-hourly" className="mb-1 block text-xs font-medium text-[#251C21]">
            {t("opportunityCost.hourlyLabel")}
          </label>
          <Input
            id="occ-hourly"
            type="number"
            min="0"
            value={hourlyRate}
            onChange={(e) => setHourlyRate(e.target.value)}
            className="tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="occ-budget" className="mb-1 block text-xs font-medium text-[#251C21]">
            {t("opportunityCost.budgetLabel")}
          </label>
          <Input
            id="occ-budget"
            type="number"
            min="0"
            value={monthlyBudget}
            onChange={(e) => setMonthlyBudget(e.target.value)}
            className="tabular-nums"
          />
        </div>
      </div>

      {(hoursRequired || budgetPct) && (
        <div className="mt-4 flex flex-wrap gap-2.5">
          {hoursRequired && (
            <span className="tabular-nums rounded-xl bg-[#F5E8ED] px-3.5 py-2 text-sm font-semibold text-[#681332]">
              {t("opportunityCost.hoursResult", { hours: hoursRequired })}
            </span>
          )}
          {budgetPct && (
            <span className="tabular-nums rounded-xl bg-[#F8F4EE] px-3.5 py-2 text-sm font-semibold text-[#251C21]">
              {t("opportunityCost.budgetResult", { pct: budgetPct })}
            </span>
          )}
        </div>
      )}

      <p className="mt-3 text-xs text-[#665860]">{t("opportunityCost.note")}</p>
    </div>
  );
}
