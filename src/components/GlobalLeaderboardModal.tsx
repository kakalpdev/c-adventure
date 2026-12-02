import { Trophy, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { LeaderboardEntry } from '../types/game';
import { formatScore, formatTimeMs } from '../utils/formatters';

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  highlightId?: string | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

export function LeaderboardTable({
  entries,
  highlightId,
  loading,
  error,
  onRetry,
}: LeaderboardTableProps) {
  const [sortBy, setSortBy] = useState<'score' | 'time'>('score');

  const sorted = [...entries].sort((a, b) => {
    if (sortBy === 'time') {
      if (b.stagesCleared !== a.stagesCleared) return b.stagesCleared - a.stagesCleared;
      if (a.timeMs !== b.timeMs) return a.timeMs - b.timeMs;
      return b.score - a.score;
    }
    if (b.score !== a.score) return b.score - a.score;
    return a.timeMs - b.timeMs;
  });

  if (loading) {
    return (
      <div className="py-10 text-center text-sm text-slate-400">
        Carregando placar global...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8 text-center">
        <p className="mb-3 text-sm text-rose-300">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 cursor-pointer"
          >
            Tentar Novamente
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-4">
        <span className="text-xs font-medium text-slate-400">
          Top {sorted.length} estudantes registrados
        </span>
        <div className="flex items-center gap-1 rounded-lg bg-slate-950 p-1">
          <button
            type="button"
            onClick={() => setSortBy('score')}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              sortBy === 'score'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Maior Pontuação
          </button>
          <button
            type="button"
            onClick={() => setSortBy('time')}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              sortBy === 'time'
                ? 'bg-cyan-400 text-slate-950'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Menor Tempo
          </button>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 py-10 text-center text-sm text-slate-400">
          Nenhum tempo registrado ainda. Conclua o desafio para inaugurar o placar global!
        </div>
      ) : (
        <div className="max-h-[300px] overflow-y-auto rounded-lg border border-slate-800 bg-slate-950/70">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-slate-900 text-xs text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-3 py-2.5 font-semibold">#</th>
                <th className="px-3 py-2.5 font-semibold">Estudante</th>
                <th className="px-3 py-2.5 font-semibold text-right">Pontos</th>
                <th className="px-3 py-2.5 font-semibold text-right">Tempo</th>
                <th className="px-3 py-2.5 font-semibold text-right">Fases</th>
                <th className="px-3 py-2.5 font-semibold text-right">Acertos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {sorted.map((entry, idx) => {
                const isMine = entry.id === highlightId;
                return (
                  <tr
                    key={entry.id}
                    className={isMine ? 'bg-amber-400/15 text-amber-200' : 'text-slate-200'}
                  >
                    <td className="px-3 py-2 font-mono text-xs tabular-nums text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2 font-semibold truncate max-w-[160px]">
                      {entry.playerName}
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-bold text-amber-300 tabular-nums">
                      {formatScore(entry.score)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-cyan-300 tabular-nums">
                      {formatTimeMs(entry.timeMs)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">
                      {entry.stagesCleared}/8
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-300">
                      {entry.questionsCorrect}/{entry.totalQuestions}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

interface GlobalLeaderboardModalProps {
  onClose: () => void;
}

export function GlobalLeaderboardModal({ onClose }: GlobalLeaderboardModalProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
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
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar o placar global.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6 text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-2xl font-bold text-white">Placar Global</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar placar"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <LeaderboardTable
          entries={entries}
          loading={loading}
          error={error}
          onRetry={load}
        />
      </div>
    </div>
  );
}
