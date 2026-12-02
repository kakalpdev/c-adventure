import { BookOpen, CheckCircle2, HelpCircle, ShieldAlert, XCircle } from 'lucide-react';
import { useEffect } from 'react';
import type { ActiveInfoModal, ActiveQuestionModal, WallSign } from '../types/game';

interface WallSignModalProps {
  sign: WallSign;
  stageTopic: string;
  isMobile?: boolean;
  onClose: () => void;
}

export function WallSignModal({ sign, stageTopic, isMobile = false, onClose }: WallSignModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className={`fixed inset-0 z-30 flex justify-center ${
        isMobile
          ? 'items-start bg-slate-950/30 px-3 pt-2'
          : 'items-center bg-slate-950/75 p-4'
      }`}
      onClick={onClose}
    >
      <div
        className="rpg-dialog-amber flex max-h-[80dvh] w-full max-w-lg flex-col overflow-hidden rounded-xl border-2 border-amber-400/85 bg-slate-900/95 backdrop-blur-md text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pinned RPG Dialogue Header */}
        <div className="shrink-0 border-b border-amber-400/25 bg-slate-950/65 px-3.5 py-2 sm:px-5 sm:py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-amber-300">
              <span aria-hidden="true" className="text-amber-400">◆</span>
              {stageTopic}
            </span>
          </div>
          <h2 className="mt-0.5 font-display text-base sm:text-xl font-bold leading-snug text-white">
            {sign.title}
          </h2>
        </div>

        {/* Inner Scrollable RPG Chat Content */}
        <div className="flex-1 min-h-0 overflow-y-auto px-3.5 py-2.5 sm:px-5 sm:py-3.5">
          <p className="mb-2.5 sm:mb-3 text-xs sm:text-sm leading-relaxed text-slate-200">
            {sign.detail}
          </p>
          <pre className="overflow-x-auto rounded-lg border border-slate-700/80 bg-slate-950/90 p-2.5 sm:p-3 font-mono text-xs leading-relaxed text-cyan-200">
            {sign.code}
          </pre>
        </div>

        {/* Pinned RPG Dialogue Footer */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-t border-slate-800/90 bg-slate-950/65 px-3.5 py-2 sm:px-5 sm:py-2.5">
          <span className="font-mono text-[10px] sm:text-[11px] text-amber-300/80">
            ▼ Placa do Campus
          </span>
          <button
            type="button"
            onClick={onClose}
            className="touch-manipulation rounded-lg border border-amber-300/60 bg-amber-400 px-4 py-1.5 sm:px-5 sm:py-2 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-amber-300 active:bg-amber-300 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

interface InfoModalProps {
  info: ActiveInfoModal;
  isMobile?: boolean;
  onClose: () => void;
}

export function InfoBoxModal({ info, isMobile = false, onClose }: InfoModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className={`fixed inset-0 z-30 flex justify-center ${
        isMobile
          ? 'items-start bg-slate-950/30 px-3 pt-2'
          : 'items-center bg-slate-950/75 p-4'
      }`}
      onClick={onClose}
    >
      <div
        className={`rpg-dialog-cyan flex w-full max-w-lg flex-col overflow-hidden rounded-xl border-2 border-cyan-400/80 bg-slate-900/95 backdrop-blur-md text-slate-100 ${
          isMobile ? 'max-h-[50dvh]' : 'max-h-[90dvh]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Pinned RPG Dialogue Header */}
        <div className="shrink-0 border-b border-cyan-400/25 bg-slate-950/65 px-3.5 py-2 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2 text-cyan-300">
            <BookOpen className="h-4 w-4 shrink-0" />
            <span className="text-[11px] sm:text-xs font-bold tracking-wide">
              ◆ Caixa de Informação · Linguagem C
            </span>
          </div>
          <h2 className="mt-0.5 font-display text-base sm:text-xl font-bold leading-snug text-white">
            {info.title}
          </h2>
        </div>

        {/* Inner Scrollable RPG Chat Content */}
        <div className="rpg-scroll-cyan flex-1 min-h-0 overflow-y-auto px-3.5 py-2.5 sm:px-5 sm:py-3.5">
          <p className="mb-2.5 sm:mb-3 text-xs sm:text-sm leading-relaxed text-slate-200">
            {info.summary}
          </p>
          <pre className="rpg-scroll-cyan overflow-x-auto rounded-lg border border-slate-700/80 bg-slate-950/90 p-2.5 sm:p-3 font-mono text-xs leading-relaxed text-cyan-200">
            {info.code}
          </pre>
        </div>

        {/* Pinned RPG Dialogue Footer */}
        <div className="shrink-0 flex items-center justify-between gap-3 border-t border-slate-800/90 bg-slate-950/65 px-3.5 py-2 sm:px-5 sm:py-2.5">
          <span className="font-mono text-[10px] sm:text-[11px] text-cyan-300/80">
            ▼ Dica de Código
          </span>
          <button
            type="button"
            onClick={onClose}
            className="touch-manipulation rounded-lg border border-cyan-300/60 bg-cyan-400 px-4 py-1.5 sm:px-5 sm:py-2 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-cyan-300 active:bg-cyan-300 cursor-pointer"
          >
            Continuar<span className="hidden md:inline"> (Space)</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface QuestionModalProps {
  modal: ActiveQuestionModal;
  onAnswer: (index: number) => void;
  onDismissFeedback: () => void;
}

export function QuestionModal({
  modal,
  onAnswer,
  onDismissFeedback,
}: QuestionModalProps) {
  const isBoss = modal.source === 'boss';
  const remaining = modal.remainingSec ?? 0;
  const limit = modal.timeLimitSec ?? 10;
  const pct = isBoss ? Math.max(0, Math.min(100, (remaining / limit) * 100)) : 100;
  const questFeedback = modal.resolvedFeedback;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (questFeedback) {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
          e.preventDefault();
          onDismissFeedback();
        }
        return;
      }
      if (e.key === '1') onAnswer(0);
      if (e.key === '2') onAnswer(1);
      if (e.key === '3') onAnswer(2);
      if (e.key === '4') onAnswer(3);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [questFeedback, onAnswer, onDismissFeedback]);

  if (questFeedback) {
    return (
      <div
        className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-4"
        onClick={onDismissFeedback}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-xl border p-5 sm:p-6 shadow-2xl bg-slate-900 ${
            questFeedback.unlockedChip
              ? 'border-cyan-400/90'
              : questFeedback.correct
              ? 'border-emerald-500/70'
              : 'border-rose-500/70'
          }`}
        >
          <div className="mb-3 flex items-center gap-2.5">
            {questFeedback.correct ? (
              <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            ) : (
              <XCircle className="h-6 w-6 text-rose-400" />
            )}
            <h3 className="font-display text-lg sm:text-xl font-bold text-white">
              {questFeedback.unlockedChip
                ? 'Sequência 3/3! +Óculos VR e +Chip Neon!'
                : questFeedback.correct
                ? 'Resposta Correta! +1 Óculos VR'
                : 'Resposta Incorreta'}
            </h3>
          </div>
          {questFeedback.unlockedChip && (
            <div className="mb-3 flex items-center gap-3 rounded-lg border border-cyan-500/50 bg-cyan-950/50 px-3.5 py-2.5 text-xs text-cyan-200">
              <img
                src="/assets/aistudio/04_microchip_neon_frente_a7f602c5.png"
                alt=""
                aria-hidden="true"
                className="h-7 w-7 shrink-0 object-contain"
              />
              <span>
                <strong className="text-cyan-300">Chip Neon equipado!</strong> Agora você resiste
                a até <strong>3 danos</strong> antes de perder uma vida.
              </span>
            </div>
          )}
          {!questFeedback.unlockedChip &&
            questFeedback.correct &&
            typeof questFeedback.questStreak === 'number' &&
            questFeedback.questStreak < 3 && (
              <p className="mb-2 text-xs font-semibold text-cyan-300">
                Sequência para o Chip Neon: {questFeedback.questStreak}/3 seguidas
              </p>
            )}
          <p className="mb-5 text-sm leading-relaxed text-slate-300">
            {questFeedback.explanation}
          </p>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onDismissFeedback}
              className="touch-manipulation rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 active:bg-amber-300 cursor-pointer"
            >
              Continuar<span className="hidden md:inline"> (Space)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-3 sm:p-4">
      <div
        className={`max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-xl border bg-slate-900 p-4 sm:p-6 text-slate-100 shadow-2xl ${
          isBoss ? 'border-rose-500/80' : 'border-amber-400/80'
        }`}
      >
        {/* Header */}
        <div className="mb-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {isBoss ? (
              <ShieldAlert className="h-5 w-5 text-rose-400 shrink-0" />
            ) : (
              <HelpCircle className="h-5 w-5 text-amber-400 shrink-0" />
            )}
            <span className="text-xs sm:text-sm font-bold text-slate-200">
              {isBoss
                ? 'Ataque do Chefe · Acerte para pular na cabeça!'
                : 'Caixa de Quest · Acerte para ganhar 1 Óculos'}
            </span>
          </div>
          {isBoss && (
            <span
              className={`font-mono text-lg font-extrabold tabular-nums ${
                remaining <= 3 ? 'text-rose-400' : 'text-amber-300'
              }`}
            >
              {remaining.toFixed(1)}s
            </span>
          )}
        </div>

        {/* 10-second timer bar for Boss */}
        {isBoss && (
          <div className="mb-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-none ${
                remaining <= 3 ? 'bg-rose-500' : 'bg-amber-400'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}

        <h2 className="mb-3 font-display text-lg sm:text-xl font-bold leading-snug text-white">
          {modal.question.prompt}
        </h2>

        {modal.question.code && (
          <pre className="mb-4 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-cyan-200">
            {modal.question.code}
          </pre>
        )}

        <div className="grid grid-cols-1 gap-2.5">
          {modal.question.options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onAnswer(idx)}
              className="touch-manipulation flex min-h-[48px] w-full items-center gap-3 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-left text-sm font-medium text-slate-100 transition-colors hover:border-amber-400 hover:bg-slate-800 active:scale-[0.99] active:border-amber-400 active:bg-slate-800 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-950 font-mono text-xs font-bold text-amber-300">
                {idx + 1}
              </span>
              <span className="font-mono text-[13px]">{opt}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
