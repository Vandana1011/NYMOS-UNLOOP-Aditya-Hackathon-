import {Pause, Play, RotateCcw, Square} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';
import type {SpeechPlaybackStatus} from '@/src/types/voice';

interface VoicePlaybackControlsProps {
  playbackStatus: SpeechPlaybackStatus;
  canPlay: boolean;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onReplay: () => void;
  onStop: () => void;
}

/**
 * Accessible playback controls for the browser Web Speech API player:
 * Play, Pause, Resume, Replay, and Stop.
 */
export function VoicePlaybackControls({
  playbackStatus,
  canPlay,
  onPlay,
  onPause,
  onResume,
  onReplay,
  onStop,
}: VoicePlaybackControlsProps) {
  const {t} = useLanguage();
  const isPlaying = playbackStatus === 'playing';
  const isPaused = playbackStatus === 'paused';

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {!isPlaying && !isPaused && (
        <button
          type="button"
          disabled={!canPlay}
          onClick={onPlay}
          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#681332] px-4 py-2 font-body text-[13.5px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.emotionalAppeal.controls.play}</span>
        </button>
      )}

      {isPlaying && (
        <button
          type="button"
          onClick={onPause}
          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#681332] px-4 py-2 font-body text-[13.5px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
        >
          <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.emotionalAppeal.controls.pause}</span>
        </button>
      )}

      {isPaused && (
        <button
          type="button"
          disabled={!canPlay}
          onClick={onResume}
          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#681332] px-4 py-2 font-body text-[13.5px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.emotionalAppeal.controls.resume}</span>
        </button>
      )}

      <button
        type="button"
        disabled={!canPlay}
        onClick={onReplay}
        className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3.5 py-2 font-body text-[13.5px] font-medium text-[#251C21] transition-colors hover:border-[#681332]/40 hover:text-[#681332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{t.emotionalAppeal.controls.replay}</span>
      </button>

      <button
        type="button"
        disabled={!isPlaying && !isPaused}
        onClick={onStop}
        className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3.5 py-2 font-body text-[13.5px] font-medium text-[#5C4A52] transition-colors hover:border-[#681332]/40 hover:text-[#681332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Square className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{t.emotionalAppeal.controls.stop}</span>
      </button>
    </div>
  );
}
