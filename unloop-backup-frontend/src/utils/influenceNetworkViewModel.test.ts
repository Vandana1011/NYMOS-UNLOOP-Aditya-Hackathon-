import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAddBatchRecords,
  classifyExcludedReasonCategory,
  computeRadarLayout,
  deriveRegulatoryMetadata,
  findDuplicateAdIds,
  generateStableAdId,
  mapBackendToInfluenceNetworkViewModel,
  shortenClaimSignature,
  validateBatchRecord,
} from './influenceNetworkViewModel';

test('shortenClaimSignature truncates long HMAC digests without reversing them', () => {
  const sig = '9a4f8b2c71d6e503f4c8b19e2d7a0563c8e1f49a2b7d6051e3c9f8a4b2d1e07c';
  assert.equal(shortenClaimSignature(sig), '9a4f8b2c…d1e07c');
  assert.equal(shortenClaimSignature('short-sig'), 'short-sig');
});

test('classifyExcludedReasonCategory maps known sensitive pattern keywords safely', () => {
  assert.equal(classifyExcludedReasonCategory('contains_email_address'), 'email');
  assert.equal(classifyExcludedReasonCategory('mobile phone detected'), 'phone');
  assert.equal(classifyExcludedReasonCategory('aadhaar_number_pattern'), 'aadhaar_like');
  assert.equal(classifyExcludedReasonCategory('https url present'), 'url');
  assert.equal(classifyExcludedReasonCategory('social_handle_mention'), 'social_handle');
  assert.equal(classifyExcludedReasonCategory('unknown_rule'), 'other');
});

test('deriveRegulatoryMetadata extracts authority and topic from encoded keys or leaves unmapped null', () => {
  assert.deepEqual(deriveRegulatoryMetadata('ASCI::skincare_instant', null, null), {
    authority: 'ASCI',
    topic: 'skincare instant',
  });
  assert.deepEqual(deriveRegulatoryMetadata(null, null, null), {
    authority: null,
    topic: null,
  });
});

test('mapBackendToInfluenceNetworkViewModel computes group counts accurately and strips restricted raw text', () => {
  const vm = mapBackendToInfluenceNetworkViewModel(
    {investigation_id: 42, product_name: 'Serum X'},
    {
      status: 'ok',
      claim_analysis: {},
      persuasion_analysis: {},
      voice_response: {},
      claim_herd_analysis: {
        records_received: 12,
        records_eligible: 10,
        records_excluded: 2,
        scope: 'Submitted batch only; no persistent cross-ad tracking.',
        excluded_records: [
          {
            reason: 'email_detected',
            raw_claim: 'Call secret@example.com 9876543210',
          },
          {
            detected_categories: ['phone', 'aadhaar_like'],
            text: '1234 5678 9012',
          },
        ],
        repeated_claims: [
          {
            claim_signature: 'aaaaaaaaaaaaaaaabbbbbbbbbbbbbbbb',
            regulatory_key: 'FSSAI::immunity_claim',
            occurrence_count: 6,
            repeated_claim: true,
          },
          {
            claim_signature: 'ccccccccccccccccdddddddddddddddd',
            regulatory_key: null,
            occurrence_count: 1,
            repeated_claim: false,
          },
        ],
      },
    },
  );

  assert.equal(vm.hasClaimHerdData, true);
  assert.equal(vm.summary.recordsReceived, 12);
  assert.equal(vm.summary.recordsEligible, 10);
  assert.equal(vm.summary.recordsExcluded, 2);
  assert.equal(vm.summary.totalClaimGroups, 2);
  assert.equal(vm.summary.repeatedClaimGroups, 1);
  assert.equal(vm.claimGroups[1].regulatoryKey, null);
  assert.equal(vm.excludedCategoryCounts.email, 1);
  assert.equal(vm.excludedCategoryCounts.phone, 1);
  assert.equal(vm.excludedCategoryCounts.aadhaar_like, 1);
  assert.equal(vm.trackingEvidence.status, 'unavailable');

  // Ensure restricted raw PII never survives into the UI view model
  const serialized = JSON.stringify(vm);
  assert.equal(serialized.includes('secret@example.com'), false);
  assert.equal(serialized.includes('9876543210'), false);
  assert.equal(serialized.includes('1234 5678 9012'), false);
});

test('computeRadarLayout scales node radii by occurrenceCount and caps visible satellites at 12', () => {
  const layout = computeRadarLayout([
    {
      id: 'g1',
      claimSignature: 'sig1',
      shortSignature: 'sig1',
      regulatoryKey: 'ASCI::test',
      mappedAuthority: 'ASCI',
      mappedTopic: 'test',
      occurrenceCount: 20,
      repeatedClaim: true,
    },
    {
      id: 'g2',
      claimSignature: 'sig2',
      shortSignature: 'sig2',
      regulatoryKey: null,
      mappedAuthority: null,
      mappedTopic: null,
      occurrenceCount: 1,
      repeatedClaim: false,
    },
  ]);

  assert.equal(layout.length, 2);
  assert.equal(layout[0].radius > layout[1].radius, true);
  assert.equal(layout[0].satellitePositions.length, 12);
  assert.equal(layout[0].overflowCount, 8);
  assert.equal(layout[1].satellitePositions.length, 1);
  assert.equal(layout[1].overflowCount, 0);
});

test('stable ad_id generation, validation, duplicate detection, and 500-record cap work deterministically', () => {
  const idA = generateStableAdId('Instant glow!', 'Skincare', 'Glow');
  const idB = generateStableAdId('  instant glow!  ', 'skincare', 'glow');
  assert.equal(idA, idB);

  const invalid = validateBatchRecord({ad_id: '', claim: '', category: 'Food', topic: 'Health'});
  assert.equal(invalid.valid, false);

  const valid = validateBatchRecord({
    ad_id: '',
    claim: 'Clinically proven overnight',
    category: 'Skincare',
    topic: 'Results',
  });
  assert.equal(valid.valid, true);
  assert.ok(valid.normalized?.ad_id.startsWith('ad-'));

  assert.deepEqual(
    findDuplicateAdIds([
      {ad_id: 'ad-1', claim: 'A', category: 'C', topic: 'T'},
      {ad_id: 'ad-1', claim: 'A', category: 'C', topic: 'T'},
      {ad_id: 'ad-2', claim: 'B', category: 'C', topic: 'T'},
    ]),
    ['ad-1'],
  );

  assert.equal(canAddBatchRecords(499, 1), true);
  assert.equal(canAddBatchRecords(500, 1), false);
});
