import { Maximize2, Minimize2, Pause, Volume2, VolumeX } from 'lucide-react';
import type { HudSnapshot, WallSign } from '../types/game';
import { formatScore, formatTimeMs } from '../utils/formatters';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  isMobile: boolean;
  fullscreenSupported?: boolean;
  isFullscreen?: boolean;
  onToggleMute: () => void;
  onToggleFullscreen?: () => void;
  onPause: () => void;
  onOpenSign?: (sign: WallSign) => void;
}

function GlassesIcon({ active }: { active: boolean }) {
  return (
    <img
      src="/assets/aistudio/01_goggles_vr_frente_27726740.png"
      alt=""
      aria-hidden="true"
      className={`h-4 w-6 sm:h-5 sm:w-7 shrink-0 object-contain transition-opacity ${
        active ? 'opacity-100' : 'opacity-35 grayscale'
      }`}
    />
  );
}

function ChipIcon({ active }: { active: boolean }) {
  return (
    <img
      src="/assets/aistudio/04_microchip_neon_frente_a7f602c5.png"
      alt=""
      aria-hidden="true"
      className={`h-4 w-5 sm:h-5 sm:w-6 shrink-0 object-contain transition-opacity ${
        active ? 'opacity-100 drop-shadow-[0_0_6px_rgba(34,211,238,0.85)]' : 'opacity-35 grayscale'
      }`}
    />
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 20 18" className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true">
      <path
        d="M10 16.5l-1.3-1.2C3.8 10.9 1 8.3 1 5.1 1 2.6 3 0.6 5.5 0.6c1.4 0 2.8.7 3.7 1.8h1.6c.9-1.1 2.3-1.8 3.7-1.8 2.5 0 4.5 2 4.5 4.5 0 3.2-2.8 5.8-7.7 10.2L10 16.5z"
        fill={filled ? '#ef4444' : '#334155'}
      />
    </svg>
  );
}


export function GameHud({
  hud,
  muted,
  isMobile,
  fullscreenSupported = false,
  isFullscreen = false,
  onToggleMute,
  onToggleFullscreen,
  onPause,
  onOpenSign,
}: GameHudProps) {
  const showDesktopSignNote =
    !isMobile &&
    hud.nearbySign &&
    !hud.activeInfo &&
    !hud.activeQuestion &&
    !hud.activeSignModal;

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-20 flex flex-col justify-between select-none ${
        isMobile
          ? 'pt-[max(0.35rem,env(safe-area-inset-top))] pb-1.5 pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))]'
          : 'p-4'
      }`}
    >
      <div>
        {/* Top Perimeter Status Bar */}
        <div className="flex flex-wrap items-start justify-between gap-1.5 sm:gap-3">
          {/* Left Cluster: Lives, VR Goggles Shield, Neon Chip, Stage */}
          <div
            className={`rounded-lg bg-slate-950/88 border border-slate-800/90 text-slate-100 ${
              isMobile ? 'px-2 py-1' : 'px-4 py-2.5'
            }`}
          >
            <div
              className={`flex flex-wrap items-center font-semibold ${
                isMobile ? 'gap-1.5 text-[11px]' : 'gap-4 text-sm'
              }`}
            >
              <div className="flex items-center gap-1" title="Vidas restantes">
                {Array.from({ length: Math.max(3, hud.lives) }).map((_, idx) => (
                  <HeartIcon key={idx} filled={idx < hud.lives} />
                ))}
                <span className="ml-0.5 tabular-nums">{hud.lives}</span>
              </div>

              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>

              <div className="flex items-center gap-1">
                <GlassesIcon active={hud.hasGlasses} />
                {!isMobile && (
                  <span className={hud.hasGlasses ? 'text-amber-300' : 'text-slate-400'}>
                    {hud.hasGlasses ? 'Protegido' : 'Sem óculos'}
                  </span>
                )}
                <span className="text-[11px] sm:text-xs font-mono text-slate-400 tabular-nums">
                  ({hud.glassesTowardLife}/10)
                </span>
              </div>

              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>

              <div
                className="flex items-center gap-1"
                title="Acerte 3 Quest Boxes seguidas para equipar o Chip Neon (+1 resistência)"
              >
                <ChipIcon active={hud.hasChip} />
                <span className={hud.hasChip ? 'text-cyan-300' : 'text-slate-400'}>
                  {hud.hasChip
                    ? isMobile
                      ? 'Chip'
                      : 'Chip Ativo'
                    : `${isMobile ? '' : 'Chip '}${Math.min(3, hud.questStreak)}/3`}
                </span>
              </div>

              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>

              <div className="text-slate-200">
                <span className={isMobile ? 'hidden sm:inline' : ''}>Fase </span>
                <span className="tabular-nums text-amber-300">
                  {hud.stageIndex + 1}/{hud.totalStages}
                </span>
                <span className="ml-2 text-xs text-slate-400 hidden lg:inline">
                  {hud.stageTitle}
                </span>
              </div>
            </div>
          </div>

          {/* Center Boss Bar when active */}
          {hud.bossActive && (
            <div className="rounded-lg bg-slate-950/90 px-2.5 py-1 sm:px-4 sm:py-2 border border-rose-500/70 text-center min-w-[160px] sm:min-w-[260px]">
              <div className="flex items-center justify-between gap-2 sm:gap-4 text-[11px] sm:text-xs font-bold">
                <span className="text-rose-300 truncate max-w-[100px] sm:max-w-none">
                  {hud.bossName}
                </span>
                <span className="font-mono text-slate-200 tabular-nums shrink-0">
                  HP {hud.bossHp}/{hud.bossMaxHp}
                </span>
              </div>
              <div className="mt-1 grid grid-cols-5 gap-1">
                {Array.from({ length: hud.bossMaxHp }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 sm:h-2 rounded-xs ${
                      i < hud.bossHp ? 'bg-rose-500' : 'bg-slate-800'
                    }`}
                  />
                ))}
              </div>
              {hud.bossVulnerable && (
                <div className="mt-0.5 text-[11px] sm:text-xs font-extrabold text-emerald-400 tabular-nums">
                  PULE NA CABEÇA! ({hud.bossStunRemainingSec.toFixed(1)}s)
                </div>
              )}
            </div>
          )}

          {/* Right Cluster: Score, Global Speedrun Timer, Controls */}
          <div className="flex items-center gap-1 sm:gap-2">
            <div
              className={`rounded-lg bg-slate-950/88 border border-slate-800/90 flex items-center ${
                isMobile ? 'px-2 py-1 gap-1.5 text-[11px]' : 'px-4 py-2 gap-4 text-sm'
              }`}
            >
              <div>
                {!isMobile && <span className="text-xs text-slate-400 mr-1.5">Pontos</span>}
                <span className="font-mono font-bold text-amber-300 tabular-nums">
                  {formatScore(hud.score)}
                </span>
              </div>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <div>
                {!isMobile && <span className="text-xs text-slate-400 mr-1.5">Tempo</span>}
                <span className="font-mono font-bold text-cyan-300 tabular-nums">
                  {formatTimeMs(hud.elapsedMs)}
                </span>
              </div>
            </div>

            {!isMobile && (
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
                className="pointer-events-auto touch-manipulation rounded-lg bg-slate-950/88 border border-slate-800/90 p-2.5 text-slate-200 hover:border-slate-600 hover:text-white cursor-pointer"
              >
                {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            )}

            {fullscreenSupported && onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                className={`pointer-events-auto touch-manipulation rounded-lg bg-slate-950/88 border border-slate-800/90 text-slate-200 hover:border-amber-400 hover:text-amber-300 cursor-pointer ${
                  isMobile ? 'p-1.5' : 'p-2.5'
                }`}
              >
                {isFullscreen ? (
                  <Minimize2 className={isMobile ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
                ) : (
                  <Maximize2 className={isMobile ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
                )}
              </button>
            )}

            {!isMobile && (
              <button
                type="button"
                onClick={onPause}
                aria-label="Pausar jogo"
                className="pointer-events-auto touch-manipulation rounded-lg bg-slate-950/88 border border-slate-800/90 p-2.5 text-slate-200 hover:border-slate-600 hover:text-white cursor-pointer"
              >
                <Pause className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Desktop fixed prompt box when near a wall sign (opens modal & freezes game on click) */}
        {showDesktopSignNote && hud.nearbySign && (
          <button
            type="button"
            onClick={() => onOpenSign?.(hud.nearbySign!)}
            className="pointer-events-auto mx-auto mt-2.5 flex w-fit max-w-xl items-center gap-3 rounded-xl border border-amber-400/55 bg-slate-950/55 backdrop-blur-md px-4 py-2 text-left text-slate-100 shadow-lg transition-colors hover:border-amber-300 hover:bg-slate-900/75 cursor-pointer"
          >
            <span className="text-xs font-bold text-amber-300">
              ◆ {hud.nearbySign.title}
            </span>
            <span className="text-slate-500" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-semibold text-white">
              Clique na placa para saber mais
            </span>
          </button>
        )}

        {/* Transient center banner */}
        {hud.statusBanner && !hud.activeQuestion && !hud.activeInfo && !hud.activeSignModal && (
          <div className="mx-auto mt-2 w-fit max-w-full rounded-lg bg-slate-950/90 border border-amber-400/60 px-3.5 py-1 sm:px-5 sm:py-2 text-center text-xs sm:text-sm font-bold text-amber-200">
            {hud.statusBanner}
          </div>
        )}
      </div>

      {/* Bottom Desktop control hint */}
      {!isMobile && (
        <div className="flex items-end justify-start">
          <div className="hidden md:block text-xs text-slate-200/80 bg-slate-950/75 px-3 py-1 rounded border border-slate-800/80">
            <span className="font-mono text-amber-300">A</span> /{' '}
            <span className="font-mono text-amber-300">D</span> Mover ·{' '}
            <span className="font-mono text-amber-300">Space</span> Pular ·{' '}
            <span className="font-mono text-amber-300">Esc</span> Pausar
          </div>
        </div>
      )}
    </div>
  );
}
