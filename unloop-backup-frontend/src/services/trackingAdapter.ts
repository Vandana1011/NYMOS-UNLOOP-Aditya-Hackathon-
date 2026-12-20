import type {TrackingEvidenceNode, TrackingEvidenceState} from '@/src/types/influenceNetwork';

/**
 * Modular adapter boundary for Anjana's upcoming referral, UTM, promotional code,
 * and destination URL tracking extraction endpoints.
 *
 * No endpoints are invented here and no fake tracking connections are returned.
 */

export interface TrackingExtractionAdapter {
  readonly isConnected: boolean;
  extractTrackingEvidence(
    analysisPayload?: Record<string, unknown> | null,
    sourceUrl?: string | null,
  ): TrackingEvidenceState;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
}

function safeParseUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Extracts strictly actual URL/backend tracking parameters if present in a real
 * backend payload; otherwise honestly reports unavailable.
 */
export const unconfiguredTrackingAdapter: TrackingExtractionAdapter = {
  isConnected: false,

  extractTrackingEvidence(
    analysisPayload?: Record<string, unknown> | null,
    sourceUrl?: string | null,
  ): TrackingEvidenceState {
    const trackingBlock = asRecord(
      analysisPayload?.tracking_evidence ?? analysisPayload?.referral_evidence,
    );

    if (!trackingBlock) {
      return {
        status: 'unavailable',
        nodes: [],
        edges: [],
      };
    }

    const nodes: TrackingEvidenceNode[] = [];
    const seenIds = new Set<string>();

    const pushNode = (node: TrackingEvidenceNode) => {
      if (seenIds.has(node.id)) return;
      seenIds.add(node.id);
      nodes.push(node);
    };

    const rawReferrals = Array.isArray(trackingBlock.referral_ids)
      ? trackingBlock.referral_ids
      : [];
    rawReferrals.forEach((item, index) => {
      const val = asString(item);
      if (val) {
        pushNode({
          id: `ref-${index}-${val}`,
          kind: 'referral_id',
          label: 'Referral ID',
          value: val,
        });
      }
    });

    const rawPromoCodes = Array.isArray(trackingBlock.promo_codes)
      ? trackingBlock.promo_codes
      : [];
    rawPromoCodes.forEach((item, index) => {
      const val = asString(item);
      if (val) {
        pushNode({
          id: `promo-${index}-${val}`,
          kind: 'promo_code',
          label: 'Promotional code',
          value: val,
        });
      }
    });

    const rawTrackingIds = Array.isArray(trackingBlock.tracking_ids)
      ? trackingBlock.tracking_ids
      : [];
    rawTrackingIds.forEach((item, index) => {
      const val = asString(item);
      if (val) {
        pushNode({
          id: `trk-${index}-${val}`,
          kind: 'tracking_id',
          label: 'Tracking identifier',
          value: val,
        });
      }
    });

    const rawUtm = asRecord(trackingBlock.utm_parameters);
    if (rawUtm) {
      Object.entries(rawUtm).forEach(([key, value]) => {
        const val = asString(value);
        if (val && key.startsWith('utm_')) {
          pushNode({
            id: `utm-${key}-${val}`,
            kind: 'utm_campaign',
            label: key,
            value: val,
          });
        }
      });
    }

    const destinationUrl = asString(trackingBlock.destination_url) ?? (sourceUrl ? asString(sourceUrl) : null);
    if (destinationUrl) {
      const parsed = safeParseUrl(destinationUrl);
      if (parsed) {
        pushNode({
          id: `url-${parsed.hostname}`,
          kind: 'merchant_url',
          label: 'Destination host',
          value: parsed.hostname,
          sourceRef: parsed.toString(),
        });
      }
    }

    if (nodes.length === 0) {
      return {
        status: 'unavailable',
        nodes: [],
        edges: [],
      };
    }

    return {
      status: 'connected',
      nodes,
      edges: [],
    };
  },
};
