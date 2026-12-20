import type { InvestigationResult } from "@/types/investigation";

/**
 * Renders a crisp, shareable PNG summary card directly on HTML5 Canvas
 * (zero heavy html2canvas/pdf bundle deps for 3G speed).
 */
export function exportReportSummaryPng(result: InvestigationResult): void {
  const width = 960;
  const height = 560;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Ivory background
  ctx.fillStyle = "#F8F4EE";
  ctx.fillRect(0, 0, width, height);

  // Burgundy header band
  ctx.fillStyle = "#681332";
  ctx.fillRect(0, 0, width, 96);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 28px Manrope, Inter, sans-serif";
  ctx.fillText("UNLOOP — Investigation Summary", 40, 56);

  if (result.isDemo) {
    ctx.fillStyle = "#EED6DF";
    ctx.font = "bold 14px Inter, sans-serif";
    ctx.fillText("DEMO DATA — NOT A REAL ANALYSIS", width - 310, 54);
  }

  // White card body
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#E5D9DD";
  ctx.lineWidth = 2;
  ctx.fillRect(40, 126, width - 80, 356);
  ctx.strokeRect(40, 126, width - 80, 356);

  ctx.fillStyle = "#251C21";
  ctx.font = "bold 24px Manrope, Inter, sans-serif";
  const productLine = (result.productName || "Advertisement Investigation").slice(0, 52);
  ctx.fillText(productLine, 70, 178);

  ctx.fillStyle = "#665860";
  ctx.font = "16px Inter, sans-serif";
  ctx.fillText(result.category || "Uncategorised", 70, 208);

  // Score callout
  ctx.fillStyle = "#F5E8ED";
  ctx.fillRect(70, 236, 220, 96);
  ctx.fillStyle = "#681332";
  ctx.font = "bold 14px Inter, sans-serif";
  ctx.fillText("Influence Score", 92, 268);
  ctx.font = "bold 36px Manrope, Inter, sans-serif";
  ctx.fillText(
    typeof result.influenceScore === "number" ? `${result.influenceScore} / 100` : "—",
    92,
    312
  );

  // Claims summary
  const supported = result.claims.filter((c) => c.status === "supported").length;
  const verify = result.claims.filter(
    (c) => c.status === "needs_verification" || c.status === "no_evidence"
  ).length;
  const misleading = result.claims.filter((c) => c.status === "likely_misleading").length;

  ctx.fillStyle = "#251C21";
  ctx.font = "bold 16px Inter, sans-serif";
  ctx.fillText("Claim verification summary", 330, 262);
  ctx.font = "16px Inter, sans-serif";
  ctx.fillStyle = "#1D6F42";
  ctx.fillText(`Supported: ${supported}`, 330, 294);
  ctx.fillStyle = "#915B00";
  ctx.fillText(`Needs verification / no evidence: ${verify}`, 330, 322);
  ctx.fillStyle = "#A32028";
  ctx.fillText(`Likely misleading: ${misleading}`, 330, 350);

  // Detected techniques
  const detected = result.persuasionTechniques
    .filter((p) => p.detected)
    .map((p) => p.id.replace("_", " "))
    .join(" · ");
  ctx.fillStyle = "#251C21";
  ctx.font = "bold 15px Inter, sans-serif";
  ctx.fillText("Detected cues:", 70, 388);
  ctx.fillStyle = "#3B3036";
  ctx.font = "15px Inter, sans-serif";
  ctx.fillText((detected || "None flagged").slice(0, 82), 70, 416);

  ctx.fillStyle = "#665860";
  ctx.font = "13px Inter, sans-serif";
  ctx.fillText(
    "Disclaimer: UNLOOP provides informational insights, not purchase recommendations.",
    70,
    458
  );

  // Footer
  ctx.fillStyle = "#665860";
  ctx.font = "12px Inter, sans-serif";
  ctx.fillText("© 2026 UNLOOP — Team Nymos", 40, 524);

  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `unloop-report-${result.id}.png`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "image/png");
}

export async function shareReportSummary(result: InvestigationResult): Promise<"shared" | "copied" | "none"> {
  const summary = [
    `UNLOOP Investigation Report${result.isDemo ? " (DEMO)" : ""}`,
    result.productName ? `Product: ${result.productName}` : "",
    typeof result.influenceScore === "number"
      ? `Influence Score: ${result.influenceScore}/100`
      : "",
    `Claims reviewed: ${result.claims.length}`,
    "Informational insights only — not a purchase recommendation.",
  ]
    .filter(Boolean)
    .join("\n");

  if (navigator.share) {
    try {
      await navigator.share({ title: "UNLOOP Investigation Report", text: summary });
      return "shared";
    } catch {
      return "none";
    }
  }
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(summary);
    return "copied";
  }
  return "none";
}
