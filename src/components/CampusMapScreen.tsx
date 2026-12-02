import { ArrowLeft, CheckCircle2, Lock, Maximize2, Minimize2, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LEVELS } from '../data/cCurriculum';

interface CampusMapScreenProps {
  completedStages: number[];
  muted: boolean;
  modalOpen?: boolean;
  fullscreenSupported?: boolean;
  isFullscreen?: boolean;
  onToggleMute: () => void;
  onToggleFullscreen?: () => void;
  onSelectStage: (stageIndex: number) => void;
  onBackToTitle: () => void;
  onOpenLeaderboard: () => void;
}

export function CampusMapScreen({
  completedStages,
  muted,
  modalOpen = false,
  fullscreenSupported = false,
  isFullscreen = false,
  onToggleMute,
  onToggleFullscreen,
  onSelectStage,
  onBackToTitle,
  onOpenLeaderboard,
}: CampusMapScreenProps) {
  const completedSet = new Set(completedStages);
  const highestUnlocked = LEVELS.reduce((acc, _lvl, idx) => {
    if (idx === 0 || completedSet.has(idx - 1)) return idx;
    return acc;
  }, 0);

  const [selectedIndex, setSelectedIndex] = useState<number>(highestUnlocked);

  useEffect(() => {
    setSelectedIndex(highestUnlocked);
  }, [highestUnlocked]);

  const isStageUnlocked = (idx: number): boolean => {
    if (idx === 0) return true;
    return completedSet.has(idx - 1);
  };

  useEffect(() => {
    if (modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onBackToTitle();
        return;
      }
      if (e.code === 'KeyA') {
        setSelectedIndex((prev) => Math.max(0, prev - 1));
        return;
      }
      if (e.code === 'KeyD') {
        setSelectedIndex((prev) => {
          const next = Math.min(LEVELS.length - 1, prev + 1);
          return isStageUnlocked(next) ? next : prev;
        });
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < LEVELS.length && isStageUnlocked(idx)) {
          setSelectedIndex(idx);
          onSelectStage(idx);
        }
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (isStageUnlocked(selectedIndex)) {
          onSelectStage(selectedIndex);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="flex h-dvh w-screen flex-col overflow-y-auto bg-slate-950 text-slate-100 select-none">
      {/* Top Game Shell Bar */}
      <header className="border-b border-slate-800/80 px-4 py-3 sm:px-6 sm:py-4 md:px-10">
        {/* Single-line top button bar (mobile landscape & portrait friendly) */}
        <div className="flex items-center justify-between gap-2 flex-nowrap">
          <button
            type="button"
            onClick={onBackToTitle}
            className="touch-manipulation inline-flex items-center gap-1.5 sm:gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs sm:text-sm font-semibold text-slate-200 hover:border-slate-500 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Menu
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="touch-manipulation inline-flex items-center gap-1.5 sm:gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-semibold text-slate-100 hover:border-amber-400/70 hover:text-amber-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trophy className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400" />
              Placar Global
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
              className="touch-manipulation inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 p-2 sm:p-2.5 text-slate-200 hover:border-slate-500 hover:text-white cursor-pointer shrink-0"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            {fullscreenSupported && onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                title={isFullscreen ? 'Sair da tela cheia' : 'Expandir para tela cheia'}
                className="touch-manipulation inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 p-2 sm:p-2.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 cursor-pointer shrink-0"
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Title & progress subtitle below the button row */}
        <div className="mt-2.5 sm:mt-3">
          <h1 className="font-display text-lg sm:text-xl font-extrabold text-white md:text-2xl">
            Mapa do Campus · {LEVELS.length} Cenários em C
          </h1>
          <p className="mt-0.5 text-xs text-slate-400">
            Progresso:{' '}
            <span className="font-mono font-bold text-amber-300 tabular-nums">
              {completedSet.size}/{LEVELS.length}
            </span>{' '}
            fases concluídas
            <span className="mx-2 text-slate-600">·</span>
            Conclua cada fase para liberar a próxima ou repita fases concluídas
          </p>
        </div>
      </header>

      {/* Main Campus Map Canvas / Route */}
      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-start lg:justify-center px-4 py-4 sm:px-6 sm:py-6 md:px-10">
        {/* Visual Campus Trail SVG connecting all scenarios */}
        <div className="mb-5 hidden md:block px-6" aria-hidden="true">
          <svg viewBox="0 0 1000 56" className="w-full h-14 overflow-visible">
            {LEVELS.slice(0, -1).map((lvl, idx) => {
              const spacing = 1000 / LEVELS.length;
              const x1 = spacing / 2 + idx * spacing;
              const x2 = spacing / 2 + (idx + 1) * spacing;
              const linkUnlocked = completedSet.has(idx);
              return (
                <line
                  key={lvl.id}
                  x1={x1}
                  y1={28}
                  x2={x2}
                  y2={28}
                  stroke={linkUnlocked ? '#f59e0b' : '#334155'}
                  strokeWidth={linkUnlocked ? 5 : 4}
                  strokeDasharray={linkUnlocked ? undefined : '8 8'}
                  strokeLinecap="round"
                />
              );
            })}
            {LEVELS.map((lvl, idx) => {
              const spacing = 1000 / LEVELS.length;
              const cx = spacing / 2 + idx * spacing;
              const completed = completedSet.has(idx);
              const unlocked = isStageUnlocked(idx);
              const isSelected = selectedIndex === idx;
              return (
                <g key={lvl.id}>
                  <circle
                    cx={cx}
                    cy={28}
                    r={isSelected ? 21 : 17}
                    fill={completed ? '#10b981' : unlocked ? '#f59e0b' : '#1e293b'}
                    stroke={isSelected ? '#ffffff' : unlocked ? '#fef08a' : '#475569'}
                    strokeWidth={isSelected ? 3 : 2}
                  />
                  <text
                    x={cx}
                    y={33}
                    textAnchor="middle"
                    fill={unlocked ? '#0f172a' : '#94a3b8'}
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="800"
                    fontSize="13"
                  >
                    {completed ? '✓' : `0${idx + 1}`}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Scenario Nodes */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map((lvl, idx) => {
            const completed = completedSet.has(idx);
            const unlocked = isStageUnlocked(idx);
            const isSelected = selectedIndex === idx;

            return (
              <div
                key={lvl.id}
                onMouseEnter={() => {
                  if (unlocked) setSelectedIndex(idx);
                }}
                className={`flex flex-col justify-between rounded-xl border transition-colors ${
                  !unlocked
                    ? 'border-slate-800/80 bg-slate-900/45 opacity-75'
                    : isSelected
                    ? 'border-amber-400 bg-slate-900 shadow-lg'
                    : completed
                    ? 'border-emerald-500/50 bg-slate-900/90 hover:border-amber-400/80'
                    : 'border-slate-700 bg-slate-900/90 hover:border-amber-400'
                }`}
              >
                <div>
                  {/* Mini Scenario Environment Preview */}
                  <div
                    className="relative h-28 w-full overflow-hidden rounded-t-[11px]"
                    style={{
                      background: `linear-gradient(180deg, ${lvl.theme.skyTop} 0%, ${lvl.theme.skyBottom} 100%)`,
                    }}
                  >
                    {/* Building silhouette inside preview */}
                    <div
                      className="absolute bottom-4 left-4 h-16 w-20 rounded-t-sm border-t-4"
                      style={{
                        backgroundColor: lvl.buildings[0]?.wallColor ?? '#475569',
                        borderColor: lvl.buildings[0]?.roofColor ?? '#1e293b',
                      }}
                    >
                      <div className="mt-2.5 grid grid-cols-2 gap-1.5 px-2.5">
                        <span
                          className="h-3 rounded-xs"
                          style={{ backgroundColor: lvl.buildings[0]?.windowColor ?? '#fde68a' }}
                        />
                        <span
                          className="h-3 rounded-xs"
                          style={{ backgroundColor: lvl.buildings[0]?.windowColor ?? '#fde68a' }}
                        />
                      </div>
                    </div>

                    {/* Ground strip */}
                    <div
                      className="absolute inset-x-0 bottom-0 h-4"
                      style={{ backgroundColor: lvl.theme.groundTop }}
                    />

                    {/* Lock overlay for locked scenarios */}
                    {!unlocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-950/65">
                        <Lock className="h-7 w-7 text-slate-300" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-slate-400">
                        {lvl.codeTag}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          completed
                            ? 'text-emerald-400'
                            : unlocked
                            ? 'text-amber-300'
                            : 'text-slate-500'
                        }`}
                      >
                        {completed ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Concluída
                          </>
                        ) : unlocked ? (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            Disponível
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            Bloqueada
                          </>
                        )}
                      </span>
                    </div>

                    <h2 className="mb-1.5 font-display text-lg font-bold leading-snug text-white">
                      {lvl.title}
                    </h2>
                    <p className="mb-3 text-xs leading-relaxed text-slate-300">
                      {lvl.topic}
                    </p>
                    <p className="text-xs text-slate-400">
                      Chefe: <span className="text-slate-200 font-medium">{lvl.boss.name}</span>
                    </p>
                  </div>
                </div>

                {/* Action button */}
                <div className="px-4 pb-4">
                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectStage(idx)}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        completed
                          ? 'border border-emerald-500/60 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                          : 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                      }`}
                    >
                      {completed ? (
                        <>
                          <RotateCcw className="h-4 w-4" />
                          Repetir Fase
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4" />
                          Jogar Fase
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2.5 text-center text-xs font-medium text-slate-400">
                      Conclua a Fase {idx} para liberar
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Quiet control hint footer */}
      <footer className="border-t border-slate-800/70 px-6 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-xs text-slate-400">
        Navegação no Mapa: <span className="font-mono text-amber-300">A</span> /{' '}
        <span className="font-mono text-amber-300">D</span> Selecionar
        <span className="mx-2 text-slate-600">·</span>
        <span className="font-mono text-amber-300">1-{LEVELS.length}</span> ou{' '}
        <span className="font-mono text-amber-300">Space</span> Jogar fase liberada
        <span className="mx-2 text-slate-600">·</span>
        <span className="font-mono text-amber-300">Esc</span> Voltar
      </footer>
    </div>
  );
}
