import {Edit2, Plus, Send, Trash2, X} from 'lucide-react';
import {type FormEvent, useMemo, useState} from 'react';
import {useLanguage} from '@/src/context/LanguageContext';
import {
  type ClaimHerdBatchRecord,
  MAX_CLAIM_HERD_BATCH_RECORDS,
} from '@/src/types/influenceNetwork';
import {
  canAddBatchRecords,
  findDuplicateAdIds,
  validateBatchRecord,
} from '@/src/utils/influenceNetworkViewModel';

interface AdvertisementBatchInputProps {
  records: ClaimHerdBatchRecord[];
  onChangeRecords: (next: ClaimHerdBatchRecord[]) => void;
  onSubmitBatch?: (records: ClaimHerdBatchRecord[]) => Promise<void>;
  canSubmitToBackend: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  isPreviewMode: boolean;
}

const EMPTY_DRAFT: ClaimHerdBatchRecord = {
  ad_id: '',
  claim: '',
  category: '',
  topic: '',
};

/**
 * Multiple Advertisement Submission panel for Claim Herd batch comparison.
 * Enforces the backend max of 500 records, keeps stable ad_id values,
 * supports add/edit/remove before submission, and sends via existing
 * POST /intelligence/analyze (claim_herd_records) without creating duplicate
 * investigation records.
 */
export function AdvertisementBatchInput({
  records,
  onChangeRecords,
  onSubmitBatch,
  canSubmitToBackend,
  isSubmitting,
  submitError,
  isPreviewMode,
}: AdvertisementBatchInputProps) {
  const {t} = useLanguage();
  const [draft, setDraft] = useState<ClaimHerdBatchRecord>(EMPTY_DRAFT);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const duplicateAdIds = useMemo(() => findDuplicateAdIds(records), [records]);
  const atLimit = records.length >= MAX_CLAIM_HERD_BATCH_RECORDS;

  const handleSaveDraft = (event: FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (editingIndex === null && !canAddBatchRecords(records.length, 1)) {
      setValidationError(`Maximum of ${MAX_CLAIM_HERD_BATCH_RECORDS} records reached.`);
      return;
    }

    const result = validateBatchRecord(draft);
    if (!result.valid || !result.normalized) {
      setValidationError(result.error ?? 'Please complete all required fields.');
      return;
    }

    if (editingIndex !== null) {
      const next = records.map((item, idx) => (idx === editingIndex ? result.normalized! : item));
      onChangeRecords(next);
      setEditingIndex(null);
    } else {
      onChangeRecords([...records, result.normalized]);
    }
    setDraft(EMPTY_DRAFT);
  };

  const handleStartEdit = (index: number) => {
    const target = records[index];
    if (!target) return;
    setDraft({...target});
    setEditingIndex(index);
    setValidationError(null);
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setDraft(EMPTY_DRAFT);
    setValidationError(null);
  };

  const handleRemove = (index: number) => {
    const next = records.filter((_, idx) => idx !== index);
    onChangeRecords(next);
    if (editingIndex === index) {
      handleCancelEdit();
    } else if (editingIndex !== null && index < editingIndex) {
      setEditingIndex(editingIndex - 1);
    }
  };

  const handleSubmit = async () => {
    if (!onSubmitBatch || !canSubmitToBackend || records.length === 0) return;
    await onSubmitBatch(records);
  };

  return (
    <section
      aria-labelledby="add-advertisements-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7 space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-[620px]">
          <h2
            id="add-advertisements-heading"
            className="font-editorial text-[1.45rem] font-medium text-[#251C21]"
          >
            {t.influenceNetwork.batch.heading}
          </h2>
          <p className="mt-1.5 font-body text-[13.5px] leading-relaxed text-[#78656E]">
            {t.influenceNetwork.batch.subtitle}
          </p>
        </div>
        <p className="font-mono text-[12.5px] font-medium text-[#5C4A52] tabular-nums whitespace-nowrap">
          {records.length} / {MAX_CLAIM_HERD_BATCH_RECORDS} records
        </p>
      </div>

      {/* Add / Edit Record Form */}
      <form onSubmit={handleSaveDraft} noValidate className="space-y-4 border-t border-[#E5D5DA] pt-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="batch-ad-id"
              className="block font-body text-[12.5px] font-medium text-[#251C21]"
            >
              Advertisement ID <span className="text-[#78656E] font-normal">(optional stable ID)</span>
            </label>
            <input
              id="batch-ad-id"
              type="text"
              value={draft.ad_id}
              onChange={(event) => setDraft((prev) => ({...prev, ad_id: event.target.value}))}
              placeholder="Auto-generated if blank"
              maxLength={100}
              className="mt-1.5 w-full rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-3 py-2.5 font-mono text-[13px] text-[#251C21] placeholder:font-body placeholder:text-[#78656E]/80 focus:border-[#681332] focus:outline-none focus:ring-2 focus:ring-[#681332]/20"
            />
          </div>

          <div>
            <label
              htmlFor="batch-category"
              className="block font-body text-[12.5px] font-medium text-[#251C21]"
            >
              Category
            </label>
            <input
              id="batch-category"
              type="text"
              value={draft.category}
              onChange={(event) => setDraft((prev) => ({...prev, category: event.target.value}))}
              placeholder="e.g. Skincare, Food"
              className="mt-1.5 w-full rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-3 py-2.5 font-body text-[13.5px] text-[#251C21] placeholder:text-[#78656E]/80 focus:border-[#681332] focus:outline-none focus:ring-2 focus:ring-[#681332]/20"
            />
          </div>

          <div>
            <label
              htmlFor="batch-topic"
              className="block font-body text-[12.5px] font-medium text-[#251C21]"
            >
              Topic
            </label>
            <input
              id="batch-topic"
              type="text"
              value={draft.topic}
              onChange={(event) => setDraft((prev) => ({...prev, topic: event.target.value}))}
              placeholder="e.g. Instant results, Discount"
              className="mt-1.5 w-full rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-3 py-2.5 font-body text-[13.5px] text-[#251C21] placeholder:text-[#78656E]/80 focus:border-[#681332] focus:outline-none focus:ring-2 focus:ring-[#681332]/20"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="batch-claim"
            className="block font-body text-[12.5px] font-medium text-[#251C21]"
          >
            Advertisement claim
          </label>
          <textarea
            id="batch-claim"
            rows={2}
            value={draft.claim}
            onChange={(event) => setDraft((prev) => ({...prev, claim: event.target.value}))}
            placeholder="Enter a single advertisement claim (avoid submitting personal phone numbers, emails, Aadhaar-like numbers, URLs, or social handles)…"
            className="mt-1.5 w-full resize-y rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-3 py-2.5 font-body text-[13.5px] text-[#251C21] placeholder:text-[#78656E]/80 focus:border-[#681332] focus:outline-none focus:ring-2 focus:ring-[#681332]/20"
          />
        </div>

        {validationError && (
          <p role="alert" className="font-body text-[13px] font-medium text-[#681332]">
            {validationError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-[520px] font-body text-[12px] leading-relaxed text-[#78656E]">
            {t.influenceNetwork.batch.stableIdNote}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {editingIndex !== null && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-3.5 py-2 font-body text-[13px] font-medium text-[#251C21] hover:border-[#681332]/40"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel edit</span>
              </button>
            )}
            <button
              type="submit"
              disabled={editingIndex === null && atLimit}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#681332] bg-[#FFFCF9] px-4 py-2 font-body text-[13px] font-medium text-[#681332] transition-colors hover:bg-[#EED6DF]/35 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{editingIndex !== null ? 'Update record' : 'Add record'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Duplicate ad_id notice */}
      {duplicateAdIds.length > 0 && (
        <div
          role="note"
          className="rounded-lg border border-[#B85C7C]/45 bg-[#EED6DF]/25 px-4 py-3 font-body text-[12.5px] leading-relaxed text-[#4E0E26]"
        >
          Duplicate advertisement identifier detected ({duplicateAdIds.join(', ')}). The backend
          Claim Herd Engine counts distinct advertisement identifiers so duplicate entries do not
          artificially inflate occurrence counts.
        </div>
      )}

      {/* Batch Review Table */}
      {records.length > 0 ? (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-lg border border-[#E5D5DA]">
            <table className="w-full border-collapse text-left font-body text-[13px]">
              <thead className="border-b border-[#E5D5DA] bg-[#F8F4EE] text-[12px] text-[#5C4A52]">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">ad_id</th>
                  <th className="px-3.5 py-2.5 font-semibold">Claim</th>
                  <th className="px-3.5 py-2.5 font-semibold">Category</th>
                  <th className="px-3.5 py-2.5 font-semibold">Topic</th>
                  <th className="px-3.5 py-2.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5D5DA]/75 bg-[#FFFCF9]">
                {records.map((record, index) => (
                  <tr
                    key={`${record.ad_id}-${index}`}
                    className={editingIndex === index ? 'bg-[#EED6DF]/25' : undefined}
                  >
                    <td className="px-3.5 py-2.5 font-mono text-[12px] text-[#4E0E26] whitespace-nowrap">
                      {record.ad_id}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#251C21] max-w-[280px] break-words">
                      {record.claim}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#5C4A52] whitespace-nowrap">
                      {record.category}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#5C4A52] whitespace-nowrap">
                      {record.topic}
                    </td>
                    <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(index)}
                          aria-label={`Edit record ${record.ad_id}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#5C4A52] hover:bg-[#EED6DF]/40 hover:text-[#681332]"
                        >
                          <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(index)}
                          aria-label={`Remove record ${record.ad_id}`}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#5C4A52] hover:bg-[#EED6DF]/40 hover:text-[#681332]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {submitError && (
            <p role="alert" className="font-body text-[13px] font-medium text-[#681332]">
              {submitError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="max-w-[520px] font-body text-[12px] text-[#78656E]">
              {isPreviewMode
                ? 'Live batch submission is disabled in Development Preview mode. No requests are sent to the backend.'
                : !canSubmitToBackend
                  ? 'Start and analyze an investigation first so the original POST /intelligence/analyze payload can be preserved without creating duplicate records.'
                  : 'Submitting updates claim_herd_records via POST /intelligence/analyze using the active investigation payload.'}
            </p>

            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={!canSubmitToBackend || isSubmitting || isPreviewMode || records.length === 0}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#681332] px-5 py-2.5 font-body text-[13.5px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {isSubmitting
                  ? t.influenceNetwork.batch.submittingCta
                  : t.influenceNetwork.batch.submitCta}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <p className="font-body text-[13px] text-[#78656E] italic">
          No advertisement records staged for batch comparison yet.
        </p>
      )}
    </section>
  );
}
