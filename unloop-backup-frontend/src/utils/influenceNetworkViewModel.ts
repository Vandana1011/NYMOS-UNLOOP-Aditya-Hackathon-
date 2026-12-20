import type {
  IntelligenceAnalyzeResponse,
  InvestigationRecord,
} from '@/src/types/api.types';
import {
  type ClaimGroupViewModel,
  type ClaimHerdBatchRecord,
  type ExcludedRecordSummary,
  type InfluenceNetworkViewModel,
  MAX_CLAIM_HERD_BATCH_RECORDS,
  type RadarNodeLayout,
  type SensitiveInfoCategory,
} from '@/src/types/influenceNetwork';
import {unconfiguredTrackingAdapter} from '@/src/services/trackingAdapter';

/**
 * Pure, privacy-preserving view-model mapper, validator, and radar layout math
 * for UNLOOP's Influence Network page.
 *
 * Guarantees:
 * - Never performs HMAC hashing or reverses signatures into claim text.
 * - Never exposes raw restricted personal information from excluded records.
 * - Never treats `records_received` as the number of unique advertisements.
 * - Never invents advertiser IDs, company links, or cross-group edges.
 */

export const DEFAULT_CLAIM_HERD_SCOPE =
  'Submitted batch only; no persistent cross-ad tracking.';

export const RADAR_VIEWBOX_WIDTH = 760;
export const RADAR_VIEWBOX_HEIGHT = 500;
const MAX_VISIBLE_SATELLITES = 12;

export const SENSITIVE_CATEGORY_LABELS: Record<SensitiveInfoCategory, string> = {
  email: 'Email addresses',
  phone: 'Phone numbers',
  aadhaar_like: 'Aadhaar-like numbers',
  url: 'URLs',
  social_handle: 'Social media handles',
  other: 'Other sensitive patterns',
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function asNonNegativeInt(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    return Math.floor(value);
  }
  return null;
}

/**
 * Shortens an opaque HMAC-SHA256 claim signature for scannable display.
 * Never attempts to decode or reverse the signature.
 */
export function shortenClaimSignature(signature: string): string {
  const cleaned = signature.trim();
  if (cleaned.length <= 16) return cleaned;
  return `${cleaned.slice(0, 8)}…${cleaned.slice(-6)}`;
}

/**
 * Maps arbitrary backend exclusion flags/reasons strictly into safe category enums.
 * Raw claim text, emails, phone numbers, Aadhaar-like digits, URLs, or handles are
 * intentionally discarded and never returned to the UI.
 */
export function classifyExcludedReasonCategory(raw: string): SensitiveInfoCategory {
  const normalized = raw.toLowerCase();
  if (normalized.includes('email') || normalized.includes('e-mail')) return 'email';
  if (normalized.includes('phone') || normalized.includes('mobile') || normalized.includes('tel')) {
    return 'phone';
  }
  if (normalized.includes('aadhaar') || normalized.includes('aadhar') || normalized.includes('uidai')) {
    return 'aadhaar_like';
  }
  if (normalized.includes('url') || normalized.includes('http') || normalized.includes('link')) {
    return 'url';
  }
  if (
    normalized.includes('social') ||
    normalized.includes('handle') ||
    normalized.includes('mention') ||
    normalized.includes('username')
  ) {
    return 'social_handle';
  }
  return 'other';
}

function createEmptyCategoryCounts(): Record<SensitiveInfoCategory, number> {
  return {
    email: 0,
    phone: 0,
    aadhaar_like: 0,
    url: 0,
    social_handle: 0,
    other: 0,
  };
}

/**
 * Parses an optional regulatory_key value (e.g. "ASCI:skincare_claim" or "FSSAI|nutrition")
 * into authority and topic strictly when encoded in the returned key or explicit fields.
 */
export function deriveRegulatoryMetadata(
  regulatoryKey: string | null,
  explicitAuthority: string | null,
  explicitTopic: string | null,
): {authority: string | null; topic: string | null} {
  let authority = explicitAuthority;
  let topic = explicitTopic;

  if (regulatoryKey && (!authority || !topic)) {
    const separator = regulatoryKey.includes('::')
      ? '::'
      : regulatoryKey.includes('|')
        ? '|'
        : regulatoryKey.includes(':')
          ? ':'
          : regulatoryKey.includes('/')
            ? '/'
            : null;
    if (separator) {
      const parts = regulatoryKey.split(separator).map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        if (!authority) authority = parts[0].toUpperCase();
        if (!topic) {
          topic = parts
            .slice(1)
            .join(' · ')
            .replace(/[_-]+/g, ' ');
        }
      }
    }
  }

  return {authority, topic};
}

/**
 * Extracts only privacy-safe excluded record summaries (categories and safe reason label),
 * explicitly ignoring any raw text fields that might appear in a backend object.
 */
function sanitizeExcludedRecords(rawList: unknown): {
  records: ExcludedRecordSummary[];
  counts: Record<SensitiveInfoCategory, number>;
} {
  const counts = createEmptyCategoryCounts();
  if (!Array.isArray(rawList)) {
    return {records: [], counts};
  }

  const records: ExcludedRecordSummary[] = rawList.map((entry, idx) => {
    const categories = new Set<SensitiveInfoCategory>();

    if (typeof entry === 'string') {
      categories.add(classifyExcludedReasonCategory(entry));
    } else {
      const obj = asRecord(entry);
      if (obj) {
        const rawCategories = [
          ...(Array.isArray(obj.detected_categories) ? obj.detected_categories : []),
          ...(Array.isArray(obj.categories) ? obj.categories : []),
          ...(Array.isArray(obj.pii_types) ? obj.pii_types : []),
          ...(Array.isArray(obj.reasons) ? obj.reasons : []),
          ...(Array.isArray(obj.flags) ? obj.flags : []),
        ];
        rawCategories.forEach((item) => {
          if (typeof item === 'string' && item.trim().length > 0) {
            categories.add(classifyExcludedReasonCategory(item));
          }
        });

        const singleReason = asString(obj.reason ?? obj.reason_code ?? obj.exclusion_reason ?? obj.category);
        if (singleReason) {
          categories.add(classifyExcludedReasonCategory(singleReason));
        }
      }
    }

    if (categories.size === 0) {
      categories.add('other');
    }

    const categoryList = Array.from(categories);
    categoryList.forEach((cat) => {
      counts[cat] += 1;
    });

    return {
      id: `excluded-${idx + 1}`,
      detectedCategories: categoryList,
      reasonLabel: categoryList.map((cat) => SENSITIVE_CATEGORY_LABELS[cat]).join(', '),
    };
  });

  return {records, counts};
}

/**
 * Pure mapper converting shared `InvestigationContext` state into `InfluenceNetworkViewModel`.
 */
export function mapBackendToInfluenceNetworkViewModel(
  record: InvestigationRecord | null,
  analysis: IntelligenceAnalyzeResponse | null,
): InfluenceNetworkViewModel {
  const herd = asRecord(analysis?.claim_herd_analysis);
  const trackingEvidence = unconfiguredTrackingAdapter.extractTrackingEvidence(
    analysis ?? null,
    asString(record?.product_url),
  );

  if (!herd) {
    return {
      hasActiveInvestigation: Boolean(record || analysis),
      hasAnalysisResult: Boolean(analysis),
      hasClaimHerdData: false,
      isSample: false,
      investigationId: record?.investigation_id ?? null,
      productName: asString(record?.product_name),
      scope: DEFAULT_CLAIM_HERD_SCOPE,
      summary: {
        recordsReceived: null,
        recordsEligible: null,
        recordsExcluded: null,
        totalClaimGroups: 0,
        repeatedClaimGroups: 0,
      },
      claimGroups: [],
      excludedRecords: [],
      excludedCategoryCounts: createEmptyCategoryCounts(),
      trackingEvidence,
    };
  }

  const rawGroups = Array.isArray(herd.repeated_claims)
    ? herd.repeated_claims
    : Array.isArray(herd.claim_groups)
      ? herd.claim_groups
      : [];

  const claimGroups: ClaimGroupViewModel[] = [];
  rawGroups.forEach((item, index) => {
    const obj = asRecord(item);
    if (!obj) return;
    const signature = asString(obj.claim_signature);
    if (!signature) return;

    const occurrenceRaw = asNonNegativeInt(obj.occurrence_count);
    const occurrenceCount = occurrenceRaw ?? 0;
    const repeatedClaim =
      typeof obj.repeated_claim === 'boolean' ? obj.repeated_claim : occurrenceCount > 1;
    const regulatoryKey = asString(obj.regulatory_key);
    const {authority, topic} = deriveRegulatoryMetadata(
      regulatoryKey,
      asString(obj.authority ?? obj.mapped_authority),
      asString(obj.topic ?? obj.mapped_topic),
    );

    claimGroups.push({
      id: `group-${index}-${signature.slice(0, 12)}`,
      claimSignature: signature,
      shortSignature: shortenClaimSignature(signature),
      regulatoryKey,
      mappedAuthority: authority,
      mappedTopic: topic,
      occurrenceCount,
      repeatedClaim,
    });
  });

  const {records: excludedRecords, counts: excludedCategoryCounts} = sanitizeExcludedRecords(
    herd.excluded_records,
  );

  const recordsReceived = asNonNegativeInt(herd.records_received);
  const recordsEligible = asNonNegativeInt(herd.records_eligible);
  const recordsExcluded =
    asNonNegativeInt(herd.records_excluded) ??
    (Array.isArray(herd.excluded_records) ? herd.excluded_records.length : null);

  const repeatedClaimGroups = claimGroups.filter((group) => group.repeatedClaim).length;

  return {
    hasActiveInvestigation: Boolean(record || analysis),
    hasAnalysisResult: Boolean(analysis),
    hasClaimHerdData: true,
    isSample: false,
    investigationId: record?.investigation_id ?? null,
    productName: asString(record?.product_name),
    scope: asString(herd.scope) ?? DEFAULT_CLAIM_HERD_SCOPE,
    summary: {
      recordsReceived,
      recordsEligible,
      recordsExcluded,
      totalClaimGroups: claimGroups.length,
      repeatedClaimGroups,
    },
    claimGroups,
    excludedRecords,
    excludedCategoryCounts,
    trackingEvidence,
  };
}

/**
 * Deterministic radial/grid layout for Claim Herd Radar SVG nodes.
 * Guarantees zero cross-group connections and scales central node radii
 * smoothly by `occurrenceCount`.
 */
export function computeRadarLayout(
  groups: readonly ClaimGroupViewModel[],
  width = RADAR_VIEWBOX_WIDTH,
  height = RADAR_VIEWBOX_HEIGHT,
): RadarNodeLayout[] {
  if (groups.length === 0) return [];

  const maxOccurrence = Math.max(1, ...groups.map((g) => g.occurrenceCount));
  const minRadius = 24;
  const maxRadius = groups.length <= 4 ? 46 : groups.length <= 8 ? 38 : 32;

  const getNodeRadius = (count: number) => {
    const ratio = Math.sqrt(Math.max(1, count) / maxOccurrence);
    return Math.round(minRadius + ratio * (maxRadius - minRadius));
  };

  const computeSatellites = (
    cx: number,
    cy: number,
    nodeRadius: number,
    occurrenceCount: number,
  ) => {
    const visibleCount = Math.min(MAX_VISIBLE_SATELLITES, Math.max(0, occurrenceCount));
    const orbitRadius = nodeRadius + 24;
    const positions: Array<{x: number; y: number}> = [];
    for (let i = 0; i < visibleCount; i += 1) {
      const angle = (i / Math.max(1, visibleCount)) * Math.PI * 2 - Math.PI / 2;
      positions.push({
        x: Math.round((cx + Math.cos(angle) * orbitRadius) * 10) / 10,
        y: Math.round((cy + Math.sin(angle) * orbitRadius) * 10) / 10,
      });
    }
    return {
      positions,
      overflowCount: Math.max(0, occurrenceCount - MAX_VISIBLE_SATELLITES),
    };
  };

  const cols =
    groups.length === 1
      ? 1
      : groups.length === 2
        ? 2
        : groups.length <= 4
          ? 2
          : groups.length <= 6
            ? 3
            : 4;
  const rows = Math.ceil(groups.length / cols);

  const paddingX = cols === 2 ? 195 : cols === 3 ? 130 : 96;
  const paddingY = rows === 2 ? 112 : rows >= 3 ? 98 : 108;
  const bottomReserve = rows > 1 ? 128 : 112;
  const usableW = Math.max(1, width - paddingX * 2);
  const usableH = Math.max(1, height - paddingY - bottomReserve);

  return groups.map((group, idx) => {
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const itemsInRow = row === rows - 1 ? groups.length - row * cols : cols;

    let x = width / 2;
    if (itemsInRow > 1) {
      const rowOffset = ((cols - itemsInRow) / cols) * usableW * 0.5;
      x = paddingX + rowOffset + (col / (itemsInRow - 1)) * (usableW - rowOffset * 2);
    }

    let y = height / 2;
    if (rows > 1) {
      y = paddingY + (row / (rows - 1)) * usableH;
    }

    const radius = getNodeRadius(group.occurrenceCount);
    const {positions, overflowCount} = computeSatellites(x, y, radius, group.occurrenceCount);

    return {
      groupId: group.id,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      radius,
      satellitePositions: positions,
      overflowCount,
    };
  });
}

/**
 * Generates a stable, deterministic advertisement identifier from normalized input
 * so submitting the exact same ad record twice reuses its identifier rather than
 * inflating occurrence counts.
 */
export function generateStableAdId(claim: string, category: string, topic: string): string {
  const input = `${claim.trim().toLowerCase()}|${category.trim().toLowerCase()}|${topic.trim().toLowerCase()}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).padStart(8, '0');
  return `ad-${hex}`;
}

export interface BatchRecordValidationResult {
  valid: boolean;
  error?: string;
  normalized?: ClaimHerdBatchRecord;
}

/**
 * Validates one advertisement batch record before adding or editing.
 */
export function validateBatchRecord(
  draft: ClaimHerdBatchRecord,
): BatchRecordValidationResult {
  const adId = draft.ad_id.trim();
  const claim = draft.claim.trim();
  const category = draft.category.trim();
  const topic = draft.topic.trim();

  if (!claim) {
    return {valid: false, error: 'Advertisement claim text is required.'};
  }
  if (!category) {
    return {valid: false, error: 'Product or advertisement category is required.'};
  }
  if (!topic) {
    return {valid: false, error: 'Claim topic is required.'};
  }

  const resolvedAdId = adId || generateStableAdId(claim, category, topic);
  if (resolvedAdId.length > 100) {
    return {valid: false, error: 'Advertisement ID must be 100 characters or fewer.'};
  }

  return {
    valid: true,
    normalized: {
      ad_id: resolvedAdId,
      claim,
      category,
      topic,
    },
  };
}

/**
 * Detects duplicate ad_id values across a batch so the user can see when
 * repeated submissions of the same advertisement share a stable identifier.
 */
export function findDuplicateAdIds(records: readonly ClaimHerdBatchRecord[]): string[] {
  const counts = new Map<string, number>();
  records.forEach((record) => {
    const key = record.ad_id.trim();
    if (!key) return;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return Array.from(counts.entries())
    .filter(([, count]) => count > 1)
    .map(([id]) => id);
}

/**
 * Enforces the backend maximum of 500 claim herd records.
 */
export function canAddBatchRecords(
  currentCount: number,
  incomingCount = 1,
): boolean {
  return currentCount + incomingCount <= MAX_CLAIM_HERD_BATCH_RECORDS;
}
