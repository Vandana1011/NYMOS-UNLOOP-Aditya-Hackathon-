import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  OFFICIAL_PORTALS,
  R3_DEMO_CLAIMS,
  type DemoClaimRecord,
  type TrustedAuthority,
} from "@/mocks/r3-demo-data";
import { cn } from "@/lib/utils";

const QUICK_SEARCH_TERMS = [
  "7 days",
  "immunity",
  "sugar",
  "dark spots",
  "hair oil",
  "buy 2 get 2",
  "miracle weight loss",
];

function StatusPill({ status }: { status: DemoClaimRecord["status"] }) {
  if (status === "supported") {
    return (
      <Badge tone="supported">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Supported by evidence
      </Badge>
    );
  }
  if (status === "likely_misleading") {
    return (
      <Badge tone="misleading">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        Likely misleading
      </Badge>
    );
  }
  if (status === "no_evidence") {
    return (
      <Badge tone="neutral">
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        No evidence found
      </Badge>
    );
  }
  return (
    <Badge tone="verify">
      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      Needs verification
    </Badge>
  );
}

export function R3EvidenceDemoPage() {
  const [query, setQuery] = useState("");
  const [authorityFilter, setAuthorityFilter] = useState<"ALL" | TrustedAuthority>("ALL");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return R3_DEMO_CLAIMS.filter((item) => {
      if (authorityFilter !== "ALL" && item.authority !== authorityFilter) return false;
      if (!q) return true;
      const haystack = [item.claim, item.product, item.category, ...item.searchKeywords]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, authorityFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21] sm:text-3xl">
            Evidence Lookup — Trusted Source Check
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#665860]">
            Check sample health and product claims against trusted reference bodies (FSSAI,
            CDSCO, ASCI). When no match exists, UNLOOP explicitly shows{" "}
            <strong className="text-[#251C21]">“No evidence found”</strong> — never guessing.
          </p>
        </div>
        <Link
          to="/demo/r3/diary"
          className={buttonVariants({ variant: "primary", size: "sm" })}
        >
          Next: Diary & Weekly Summary
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Trusted source directory */}
      <div className="grid gap-3 md:grid-cols-3">
        {(Object.keys(OFFICIAL_PORTALS) as TrustedAuthority[]).map((key) => {
          const portal = OFFICIAL_PORTALS[key];
          return (
            <Card key={key} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-extrabold text-[#681332]">
                    {portal.name}
                  </p>
                  <p className="text-xs font-medium text-[#251C21]">{portal.fullName}</p>
                </div>
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#665860]">{portal.focus}</p>
              <a
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#681332] hover:underline"
              >
                Visit official portal
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </Card>
          );
        })}
      </div>

      {/* Interactive Claim Search */}
      <Card className="p-5">
        <label htmlFor="r3-claim-search" className="mb-2 block text-sm font-bold text-[#251C21]">
          Search a health or product claim
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#665860]"
              aria-hidden="true"
            />
            <Input
              id="r3-claim-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try: immunity, 7 days, sugar, hair oil, or miracle weight loss…"
              className="pl-10"
            />
          </div>
          {query && (
            <Button variant="outline" size="md" onClick={() => setQuery("")}>
              Clear
            </Button>
          )}
        </div>

        {/* Quick demo chips */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-[#665860]">Try sample:</span>
          {QUICK_SEARCH_TERMS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => setQuery(term)}
              className="rounded-full border border-[#E5D9DD] bg-[#F8F4EE] px-2.5 py-1 text-xs font-medium text-[#681332] transition-colors hover:bg-[#EED6DF]"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Source filter pills */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E5D9DD] pt-4">
          {(["ALL", "FSSAI", "CDSCO", "ASCI"] as const).map((auth) => (
            <button
              key={auth}
              type="button"
              onClick={() => setAuthorityFilter(auth)}
              className={cn(
                "min-h-8 rounded-full border px-3 text-xs font-semibold transition-colors",
                authorityFilter === auth
                  ? "border-[#681332] bg-[#681332] text-white"
                  : "border-[#D3BFC6] bg-white text-[#3B3036] hover:border-[#B85C7C]"
              )}
            >
              {auth === "ALL" ? "All sources" : auth}
            </button>
          ))}
        </div>
      </Card>

      {/* Results or explicit "No evidence found" */}
      {results.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F5E8ED] text-[#681332]">
            <HelpCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-extrabold text-[#251C21]">
            No evidence found
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-sm text-[#665860]">
            No trusted source matched <strong>“{query}”</strong> in the sample dataset. Missing
            evidence is never automatically classified as false or genuine — check the product
            label and official FSSAI / CDSCO / ASCI portals directly.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {results.map((item) => (
            <Card key={item.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#B85C7C]">
                    {item.product} · {item.category}
                  </p>
                  <h2 className="mt-1 font-display text-base font-bold text-[#251C21]">
                    “{item.claim}”
                  </h2>
                </div>
                <StatusPill status={item.status} />
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[#3B3036]">{item.explanation}</p>

              <div className="mt-4 rounded-xl border border-[#E5D9DD] bg-[#F8F4EE] p-3.5 text-xs">
                {item.sourceUrl ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-[#681332]">{item.authority}</span>
                      <span className="mx-1.5 text-[#8A7A82]">·</span>
                      <span className="font-medium text-[#251C21]">{item.sourceTitle}</span>
                      {item.sourceNote && (
                        <p className="mt-0.5 text-[11px] text-[#665860]">{item.sourceNote}</p>
                      )}
                    </div>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D3BFC6] bg-white px-2.5 py-1.5 font-semibold text-[#681332] hover:border-[#681332]"
                    >
                      Open Source
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                ) : (
                  <p className="font-medium text-[#665860]">
                    No evidence found — no verifiable source citation retrieved for this claim.
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default R3EvidenceDemoPage;
