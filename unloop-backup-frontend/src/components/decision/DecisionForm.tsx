import {CheckCircle2, Lock} from 'lucide-react';
import {useState} from 'react';
import {usePreviewMode} from '@/src/context/PreviewModeContext';
import {isApiClientError, isApiConfigured} from '@/src/services/apiClient';
import {createDecision} from '@/src/services/decisionService';
import type {DecisionOutcome, DecisionRecord} from '@/src/types/api.types';

interface DecisionFormProps {
  investigationId: number | null;
  onDecisionSaved: (record: DecisionRecord) => void;
}

const DECISION_OPTIONS: ReadonlyArray<{
  value: DecisionOutcome;
  label: string;
  helper: string;
}> = [
  {
    value: 'PURCHASED',
    label: 'I purchased the product',
    helper: 'Records that you bought this item after reviewing the evidence.',
  },
  {
    value: 'POSTPONED',
    label: 'I will decide later',
    helper: 'Records that you are taking time before making a choice.',
  },
  {
    value: 'NOT_PURCHASED',
    label: 'I decided not to purchase',
    helper: 'Records that you chose not to buy this item.',
  },
] as const;

/**
 * Authenticated POST /decisions/ form with explicit user confirmation.
 * Never initiates purchases or payment redirects, never simulates save success,
 * and prevents duplicate submissions while a request is in flight.
 */
export function DecisionForm({investigationId, onDecisionSaved}: DecisionFormProps) {
  const {isPreviewMode} = usePreviewMode();
  const [selectedOutcome, setSelectedOutcome] = useState<DecisionOutcome | null>(null);
  const [reflection, setReflection] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedRecord, setSavedRecord] = useState<DecisionRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedMeta = DECISION_OPTIONS.find((opt) => opt.value === selectedOutcome) ?? null;
  const canPersist = !isPreviewMode && isApiConfigured() && investigationId !== null;

  const handleRequestConfirm = () => {
    setErrorMessage(null);
    setSavedRecord(null);

    if (isPreviewMode) {
      setErrorMessage(
        'Development Preview — Backend persistence is disabled. No decision was saved.',
      );
      return;
    }

    if (!isApiConfigured()) {
      setErrorMessage('Backend connection is not configured yet (VITE_API_BASE_URL is unset).');
      return;
    }

    if (investigationId === null) {
      setErrorMessage(
        'A valid backend investigation ID is required before saving a decision.',
      );
      return;
    }

    if (!selectedOutcome) {
      setErrorMessage('Please select a decision option first.');
      return;
    }

    setIsConfirming(true);
  };

  const handleConfirmedSave = async () => {
    if (!selectedOutcome || investigationId === null || isSaving || isPreviewMode) {
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      const saved = await createDecision({
        investigation_id: investigationId,
        decision: selectedOutcome,
        reflection: reflection.trim() || undefined,
      });
      setSavedRecord(saved);
      setIsConfirming(false);
      setReflection('');
      onDecisionSaved(saved);
    } catch (error) {
      if (isApiClientError(error)) {
        if (error.code === 'UNAUTHORIZED') {
          setErrorMessage('Your session has expired. Please sign in again to save this decision.');
        } else if (error.code === 'NOT_FOUND') {
          setErrorMessage(
            'This investigation could not be found on the server. Run a new investigation and try again.',
          );
        } else {
          setErrorMessage(error.message);
        }
      } else {
        setErrorMessage('Unable to save your decision right now. Please try again.');
      }
      setIsConfirming(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section
      aria-labelledby="save-decision-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7"
    >
      <div className="border-b border-[#E5D5DA]/80 pb-4">
        <h2
          id="save-decision-heading"
          className="font-editorial text-[1.45rem] font-medium leading-tight text-[#251C21]"
        >
          Save Final Decision
        </h2>
        <p className="mt-1 font-body text-[13.5px] leading-relaxed text-[#5C4A52]">
          Record your own choice against this investigation. UNLOOP never initiates purchases or
          payments.
        </p>
      </div>

      {isPreviewMode && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-4 py-3 text-[#5C4A52]">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />
          <p className="font-body text-[13px] leading-relaxed">
            Preview mode: You can explore the options below, but saving to{' '}
            <code className="font-mono text-[12px]">POST /decisions/</code> is disabled and will
            never simulate success.
          </p>
        </div>
      )}

      <fieldset className="mt-5 space-y-2.5" disabled={isSaving}>
        <legend className="font-body text-[13px] font-medium text-[#251C21]">
          Choose your decision
        </legend>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {DECISION_OPTIONS.map((option) => {
            const checked = selectedOutcome === option.value;
            return (
              <label
                key={option.value}
                htmlFor={`decision-${option.value}`}
                className={`flex cursor-pointer flex-col gap-1.5 rounded-lg border p-4 transition-colors ${
                  checked
                    ? 'border-[#681332] bg-[#EED6DF]/30'
                    : 'border-[#E5D5DA] bg-[#FFFCF9] hover:border-[#681332]/40'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    id={`decision-${option.value}`}
                    type="radio"
                    name="final-decision"
                    value={option.value}
                    checked={checked}
                    onChange={() => {
                      setSelectedOutcome(option.value);
                      setIsConfirming(false);
                      setSavedRecord(null);
                      setErrorMessage(null);
                    }}
                    className="h-4 w-4 shrink-0 accent-[#681332]"
                  />
                  <span className="font-body text-[14px] font-semibold text-[#251C21]">
                    {option.label}
                  </span>
                </span>
                <span className="pl-6.5 font-body text-[12.5px] leading-snug text-[#5C4A52]">
                  {option.helper}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-5">
        <label
          htmlFor="decision-reflection-note"
          className="block font-body text-[13px] font-medium text-[#251C21]"
        >
          Reflection note <span className="font-normal text-[#78656E]">(optional)</span>
        </label>
        <textarea
          id="decision-reflection-note"
          rows={3}
          value={reflection}
          disabled={isSaving}
          onChange={(e) => setReflection(e.target.value)}
          placeholder="Write a brief note on what mattered most in your decision."
          className="mt-1.5 w-full resize-y rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3.5 py-2.5 font-body text-[14px] text-[#251C21] focus:border-[#681332] focus:outline-none focus:ring-2 focus:ring-[#681332]/20 disabled:opacity-60"
        />
      </div>

      {savedRecord && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#681332]/30 bg-[#EED6DF]/30 px-4 py-3 text-[#4E0E26]"
        >
          <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#681332]" aria-hidden="true" />
          <p className="font-body text-[13.5px] font-medium">
            Decision confirmed and saved to your account
            {savedRecord.decision_id !== undefined ? ` (Record #${savedRecord.decision_id})` : ''}.
          </p>
        </div>
      )}

      {errorMessage && (
        <p role="alert" className="mt-4 font-body text-[13.5px] font-medium text-[#8C1D40]">
          {errorMessage}
        </p>
      )}

      {/* Explicit confirmation step before POST /decisions/ */}
      {isConfirming && selectedMeta ? (
        <div
          role="region"
          aria-label="Confirm final decision"
          className="mt-5 rounded-lg border border-[#681332]/40 bg-[#F8F4EE] p-4 space-y-3"
        >
          <p className="font-body text-[14px] text-[#251C21]">
            Confirm saving <span className="font-semibold text-[#681332]">{selectedMeta.label}</span>{' '}
            for Investigation <span className="lining-nums tabular-nums">#{investigationId}</span>?
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleConfirmedSave()}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-lg bg-[#681332] px-5 font-body text-[13.5px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? 'Saving decision…' : 'Confirm and Save'}
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => setIsConfirming(false)}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-4 font-body text-[13.5px] font-medium text-[#5C4A52] hover:border-[#681332]/40 disabled:opacity-60"
            >
              Go back
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!selectedOutcome || isSaving || isPreviewMode || !canPersist}
            onClick={handleRequestConfirm}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#681332] px-6 font-body text-[14px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] disabled:cursor-not-allowed disabled:opacity-55"
          >
            Save Decision
          </button>
          {!isPreviewMode && investigationId === null && (
            <span className="font-body text-[12.5px] text-[#78656E]">
              A real backend investigation record is required to save.
            </span>
          )}
        </div>
      )}
    </section>
  );
}
