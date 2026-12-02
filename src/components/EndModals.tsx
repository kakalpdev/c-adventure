import { Award, RotateCcw, Trophy } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { HudSnapshot, LeaderboardEntry } from '../types/game';
import { formatScore, formatTimeMs } from '../utils/formatters';
import { LeaderboardTable } from './GlobalLeaderboardModal';

interface PauseModalProps {
  muted: boolean;
  onToggleMute: () => void;
  onResume: () => void;
  onRestartStage: () => void;
  onOpenMap: () => void;
  onExitToTitle: () => void;
}

export function PauseModal({
  muted,
  onToggleMute,
  onResume,
  onRestartStage,
  onOpenMap,
  onExitToTitle,
}: PauseModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === '1') {
        e.preventDefault();
        onResume();
      } else if (e.key === '2') {
        e.preventDefault();
        onRestartStage();
      } else if (e.key === '3') {
        e.preventDefault();
        onToggleMute();
      } else if (e.key === '4') {
        e.preventDefault();
        onOpenMap();
      } else if (e.key === '5') {
        e.preventDefault();
        onExitToTitle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onResume, onRestartStage, onToggleMute, onOpenMap, onExitToTitle]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4"
      onClick={onResume}
    >
      <div
        className="max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-1 font-display text-2xl font-bold text-white">Jogo Pausado</h2>
        <p className="mb-5 text-sm text-slate-400">
          O cronômetro global está pausado.{' '}
          <span className="hidden md:inline">Use as teclas 1–5 ou clique em uma opção.</span>
          <span className="md:hidden">Toque em uma opção para continuar.</span>
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="touch-manipulation flex w-full items-center gap-3 rounded-lg bg-amber-400 px-4 py-2.5 text-left text-sm font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-950 font-mono text-xs font-bold text-amber-300">
              1
            </span>
            <span>Continuar<span className="hidden md:inline"> (Esc)</span></span>
          </button>
          <button
            type="button"
            onClick={onRestartStage}
            className="flex w-full items-center gap-3 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-left text-sm font-semibold text-white hover:border-amber-400 hover:bg-slate-700 cursor-pointer"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-950 font-mono text-xs font-bold text-amber-300">
              2
            </span>
            <span>Reiniciar Fase Atual</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="flex w-full items-center gap-3 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-left text-sm font-semibold text-white hover:border-amber-400 hover:bg-slate-700 cursor-pointer"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-950 font-mono text-xs font-bold text-amber-300">
              3
            </span>
            <span>{muted ? 'Ativar Áudio' : 'Silenciar Áudio'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenMap}
            className="flex w-full items-center gap-3 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-left text-sm font-semibold text-white hover:border-amber-400 hover:bg-slate-700 cursor-pointer"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-950 font-mono text-xs font-bold text-amber-300">
              4
            </span>
            <span>Mapa do Campus</span>
          </button>
          <button
            type="button"
            onClick={onExitToTitle}
            className="flex w-full items-center gap-3 rounded-lg border border-slate-800 bg-slate-950 px-4 py-2.5 text-left text-sm font-medium text-slate-300 hover:border-amber-400 hover:text-white cursor-pointer"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-900 font-mono text-xs font-bold text-amber-300">
              5
            </span>
            <span>Voltar ao Menu Inicial</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface StageClearModalProps {
  hud: HudSnapshot;
  onNextStage: () => void;
  onOpenMap: () => void;
}

export function StageClearModal({ hud, onNextStage, onOpenMap }: StageClearModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        onNextStage();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNextStage]);

  const bonus = hud.lastStageBonus;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-xl border border-emerald-500/70 bg-slate-900 p-5 sm:p-6 text-slate-100 shadow-2xl">
        <div className="mb-2 flex items-center gap-2 text-emerald-400">
          <Award className="h-5 w-5" />
          <span className="text-xs font-bold">Fase Concluída</span>
        </div>
        <h2 className="mb-4 font-display text-2xl font-bold text-white">
          {bonus?.stageTitle ?? hud.stageTitle}
        </h2>

        <div className="mb-6 space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-4 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Tempo da fase</span>
            <span className="font-mono font-bold text-cyan-300 tabular-nums">
              {formatTimeMs(bonus?.stageTimeMs ?? hud.stageElapsedMs)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Bônus de conclusão</span>
            <span className="font-mono font-bold text-emerald-300 tabular-nums">
              +{formatScore(bonus?.clearBonus ?? 1000)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Bônus de velocidade</span>
            <span className="font-mono font-bold text-amber-300 tabular-nums">
              +{formatScore(bonus?.timeBonus ?? 0)}
            </span>
          </div>
          <div className="border-t border-slate-800 pt-2 flex justify-between font-bold">
            <span className="text-white">Pontuação Total</span>
            <span className="font-mono text-amber-300 tabular-nums">
              {formatScore(hud.score)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onNextStage}
            className="touch-manipulation w-full rounded-lg bg-emerald-400 px-5 py-3 text-sm font-extrabold text-slate-950 hover:bg-emerald-300 cursor-pointer"
          >
            Avançar para Fase {hud.stageIndex + 2}
            <span className="hidden md:inline"> (Space)</span>
          </button>
          <button
            type="button"
            onClick={onOpenMap}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            Voltar ao Mapa do Campus
          </button>
        </div>
      </div>
    </div>
  );
}

interface EndRunModalProps {
  victory: boolean;
  hud: HudSnapshot;
  onPlayAgain: () => void;
  onOpenMap: () => void;
  onExitToTitle: () => void;
}

export function EndRunModal({
  victory,
  hud,
  onPlayAgain,
  onOpenMap,
  onExitToTitle,
}: EndRunModalProps) {
  const [playerName, setPlayerName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [rank, setRank] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [boardError, setBoardError] = useState<string | null>(null);

  const fetchBoard = async () => {
    setLoadingBoard(true);
    setBoardError(null);
    try {
      const res = await fetch('/api/leaderboard');
      const data = (await res.json().catch(() => ({}))) as {
        entries?: LeaderboardEntry[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error ?? 'Não foi possível carregar o placar global.');
      }
      setEntries(data.entries ?? []);
    } catch (err) {
      setBoardError(
        err instanceof Error ? err.message : 'Não foi possível carregar o placar global.'
      );
    } finally {
      setLoadingBoard(false);
    }
  };

  useEffect(() => {
    void fetchBoard();
  }, []);

  const stagesCleared = hud.stagesClearedInRun;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = playerName.trim();
    if (trimmed.length < 2) {
      setSubmitError('Digite pelo menos 2 caracteres.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: trimmed,
          score: hud.score,
          timeMs: hud.elapsedMs,
          stagesCleared,
          questionsCorrect: hud.questionsCorrect,
          totalQuestions: hud.totalQuestions,
          glassesCollected: hud.glassesTotal,
        }),
      });
      const data = (await res.json()) as {
        entry?: LeaderboardEntry;
        rank?: number | null;
        entries?: LeaderboardEntry[];
        error?: string;
      };
      if (!res.ok || !data.entry) {
        throw new Error(data.error ?? 'Erro ao salvar pontuação.');
      }
      setSubmittedId(data.entry.id);
      setRank(data.rank ?? null);
      if (data.entries) setEntries(data.entries);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Falha ao enviar pontuação.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/88 p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl my-auto">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold mb-1">
              <Trophy className={`h-4 w-4 ${victory ? 'text-amber-400' : 'text-rose-400'}`} />
              <span className={victory ? 'text-amber-300' : 'text-rose-300'}>
                {victory ? 'Graduação Completa em C!' : 'Fim de Jogo'}
              </span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white">
              {victory
                ? 'Você dominou os 8 cenários do Campus!'
                : `Você chegou até a Fase ${hud.stageIndex + 1}`}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 hover:bg-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Jogar Novamente
            </button>
            <button
              type="button"
              onClick={onOpenMap}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-100 hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mapa
            </button>
            <button
              type="button"
              onClick={onExitToTitle}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Menu
            </button>
          </div>
        </div>

        {/* Summary metrics */}
        <div className="mb-5 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg border border-slate-800 bg-slate-950 p-4">
          <div>
            <div className="text-xs text-slate-400">Pontuação Final</div>
            <div className="font-mono text-lg font-extrabold text-amber-300 tabular-nums">
              {formatScore(hud.score)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Tempo Total</div>
            <div className="font-mono text-lg font-extrabold text-cyan-300 tabular-nums">
              {formatTimeMs(hud.elapsedMs)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Acertos em C</div>
            <div className="font-mono text-lg font-extrabold text-emerald-300 tabular-nums">
              {hud.questionsCorrect}/{hud.totalQuestions}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Óculos Coletados</div>
            <div className="font-mono text-lg font-extrabold text-slate-100 tabular-nums">
              {hud.glassesTotal}
            </div>
          </div>
        </div>

        {/* Submit score form */}
        {!submittedId ? (
          <form onSubmit={handleSubmit} className="mb-5 flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={24}
              placeholder="Seu nome ou matrícula para o Placar Global"
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {submitting ? 'Enviando...' : 'Registrar no Placar'}
            </button>
          </form>
        ) : (
          <div className="mb-5 rounded-lg border border-emerald-500/60 bg-emerald-950/30 px-4 py-2.5 text-sm text-emerald-200">
            Pontuação registrada no Placar Global!
            {rank !== null && <span className="ml-2 font-bold">Posição atual: #{rank}</span>}
          </div>
        )}
        {submitError && <p className="mb-3 text-xs text-rose-400">{submitError}</p>}

        {/* Live Global Leaderboard */}
        <LeaderboardTable
          entries={entries}
          highlightId={submittedId}
          loading={loadingBoard}
          error={boardError}
          onRetry={fetchBoard}
        />
      </div>
    </div>
  );
}
