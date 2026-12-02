import { ArrowLeft, ArrowRight, Maximize2, Minimize2, Pause, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import type { HudSnapshot } from '../types/game';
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
  onVirtualControl: (control: 'left' | 'right' | 'jump', pressed: boolean) => void;
}

function GlassesIcon({ active }: { active: boolean }) {
  return (
    <img
      src="/assets/aistudio/01_goggles_vr_frente_27726740.png"
      alt=""
      aria-hidden="true"
      className={`h-5 w-7 shrink-0 object-contain transition-opacity ${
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
      className={`h-5 w-6 shrink-0 object-contain transition-opacity ${
        active ? 'opacity-100 drop-shadow-[0_0_6px_rgba(34,211,238,0.85)]' : 'opacity-35 grayscale'
      }`}
    />
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 20 18" className="h-4 w-4 shrink-0" aria-hidden="true">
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
  onVirtualControl,
}: GameHudProps) {
  const showDesktopSignNote =
    !isMobile &&
    hud.nearbySign &&
    !hud.activeInfo &&
    !hud.activeQuestion &&
    !hud.activeSignModal;

  const bindTouchControl = (control: 'left' | 'right' | 'jump') => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      soundEngine.unlock();
      onVirtualControl(control, true);
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      onVirtualControl(control, false);
    },
    onPointerCancel: () => onVirtualControl(control, false),
    onLostPointerCapture: () => onVirtualControl(control, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });

  return (
    <div className="pointer-events-none fixed inset-0 h-dvh w-screen z-20 flex flex-col justify-between pt-[max(0.625rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.625rem,env(safe-area-inset-left))] pr-[max(0.625rem,env(safe-area-inset-right))] sm:p-4 select-none">
      {/* Top Perimeter Status Bar */}
      <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
        {/* Left Cluster: Lives, VR Goggles Shield, Neon Chip, Stage */}
        <div className="rounded-lg bg-slate-950/90 px-2.5 py-1.5 sm:px-4 sm:py-2.5 border border-slate-800/90 text-slate-100">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm font-semibold">
            <div className="flex items-center gap-1 sm:gap-1.5" title="Vidas restantes">
              {Array.from({ length: Math.max(3, hud.lives) }).map((_, idx) => (
                <HeartIcon key={idx} filled={idx < hud.lives} />
              ))}
              <span className="ml-0.5 sm:ml-1 tabular-nums">{hud.lives}</span>
            </div>

            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <GlassesIcon active={hud.hasGlasses} />
              <span className={`hidden sm:inline ${hud.hasGlasses ? 'text-amber-300' : 'text-slate-400'}`}>
                {hud.hasGlasses ? 'Protegido' : 'Sem óculos'}
              </span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                ({hud.glassesTowardLife}/10)
              </span>
            </div>

            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>

            <div
              className="flex items-center gap-1.5 sm:gap-2"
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
              Fase <span className="tabular-nums text-amber-300">{hud.stageIndex + 1}/{hud.totalStages}</span>
              <span className="ml-2 text-xs text-slate-400 hidden lg:inline">
                {hud.stageTitle}
              </span>
            </div>
          </div>
        </div>

        {/* Center Boss Bar when active */}
        {hud.bossActive && (
          <div className="rounded-lg bg-slate-950/92 px-3 py-1.5 sm:px-4 sm:py-2 border border-rose-500/70 text-center min-w-[190px] sm:min-w-[260px]">
            <div className="flex items-center justify-between gap-3 sm:gap-4 text-xs font-bold">
              <span className="text-rose-300 truncate max-w-[120px] sm:max-w-none">{hud.bossName}</span>
              <span className="font-mono text-slate-200 tabular-nums shrink-0">
                HP {hud.bossHp}/{hud.bossMaxHp}
              </span>
            </div>
            <div className="mt-1 sm:mt-1.5 grid grid-cols-5 gap-1">
              {Array.from({ length: hud.bossMaxHp }).map((_, i) => (
                <div
                  key={i}
                  className={`h-2 rounded-xs ${
                    i < hud.bossHp ? 'bg-rose-500' : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
            {hud.bossVulnerable && (
              <div className="mt-1 text-xs font-extrabold text-emerald-400 tabular-nums">
                PULE NA CABEÇA! ({hud.bossStunRemainingSec.toFixed(1)}s)
              </div>
            )}
          </div>
        )}

        {/* Right Cluster: Score, Global Speedrun Timer, Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="rounded-lg bg-slate-950/90 px-2.5 py-1.5 sm:px-4 sm:py-2 border border-slate-800/90 flex items-center gap-2 sm:gap-4 text-xs sm:text-sm">
            <div>
              <span className="hidden sm:inline text-xs text-slate-400 mr-1.5">Pontos</span>
              <span className="font-mono font-bold text-amber-300 tabular-nums">
                {formatScore(hud.score)}
              </span>
            </div>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <div>
              <span className="hidden sm:inline text-xs text-slate-400 mr-1.5">Tempo</span>
              <span className="font-mono font-bold text-cyan-300 tabular-nums">
                {formatTimeMs(hud.elapsedMs)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
            className="pointer-events-auto touch-manipulation rounded-lg bg-slate-950/90 border border-slate-800/90 p-2 sm:p-2.5 text-slate-200 hover:border-slate-600 hover:text-white cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          {fullscreenSupported && onToggleFullscreen && (
            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
              title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
              className="pointer-events-auto touch-manipulation rounded-lg bg-slate-950/90 border border-slate-800/90 p-2 sm:p-2.5 text-slate-200 hover:border-amber-400 hover:text-amber-300 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          )}

          <button
            type="button"
            onClick={onPause}
            aria-label="Pausar jogo"
            className="pointer-events-auto touch-manipulation rounded-lg bg-slate-950/90 border border-slate-800/90 p-2 sm:p-2.5 text-slate-200 hover:border-slate-600 hover:text-white cursor-pointer"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Transient center banner */}
      {hud.statusBanner && !hud.activeQuestion && !hud.activeInfo && !hud.activeSignModal && (
        <div className="mx-auto mt-2 rounded-lg bg-slate-950/92 border border-amber-400/60 px-4 py-1.5 sm:px-5 sm:py-2 text-center text-xs sm:text-sm font-bold text-amber-200">
          {hud.statusBanner}
        </div>
      )}

      <div className="flex-1" />

      {/* Bottom: Desktop Wall Sign Auto-Box OR Mobile Touch Controls */}
      <div className="flex items-end justify-between gap-4">
        {isMobile ? (
          <div className="pointer-events-auto flex w-full items-center justify-between gap-3 pb-1">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Mover para esquerda"
                {...bindTouchControl('left')}
                className="touch-none select-none flex h-14 w-16 items-center justify-center rounded-xl bg-slate-900/90 border-2 border-slate-700 text-white shadow-lg active:border-amber-300 active:bg-amber-400 active:text-slate-950"
              >
                <ArrowLeft className="h-7 w-7" />
              </button>
              <button
                type="button"
                aria-label="Mover para direita"
                {...bindTouchControl('right')}
                className="touch-none select-none flex h-14 w-16 items-center justify-center rounded-xl bg-slate-900/90 border-2 border-slate-700 text-white shadow-lg active:border-amber-300 active:bg-amber-400 active:text-slate-950"
              >
                <ArrowRight className="h-7 w-7" />
              </button>
            </div>

            <button
              type="button"
              {...bindTouchControl('jump')}
              className="touch-none select-none flex h-14 px-8 items-center justify-center rounded-xl bg-amber-400 text-base font-extrabold text-slate-950 shadow-lg active:bg-amber-300 active:scale-95"
            >
              Pular
            </button>
          </div>
        ) : showDesktopSignNote && hud.nearbySign ? (
          <div className="mx-auto max-w-2xl rounded-lg bg-slate-950/95 border border-amber-400/70 px-5 py-3 text-slate-100">
            <div className="flex items-center justify-between gap-4 mb-1">
              <span className="text-xs font-bold text-amber-300">
                Placa do Prédio · {hud.nearbySign.title}
              </span>
              <span className="text-xs text-slate-400">{hud.stageTopic}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-200 mb-2">
              {hud.nearbySign.detail}
            </p>
            <pre className="rounded bg-slate-900 px-3 py-2 font-mono text-xs text-cyan-300 overflow-x-auto">
              {hud.nearbySign.code}
            </pre>
          </div>
        ) : (
          <div className="hidden md:block text-xs text-slate-200/80 bg-slate-950/75 px-3 py-1 rounded border border-slate-800/80">
            <span className="font-mono text-amber-300">A</span> /{' '}
            <span className="font-mono text-amber-300">D</span> Mover ·{' '}
            <span className="font-mono text-amber-300">Space</span> Pular ·{' '}
            <span className="font-mono text-amber-300">Esc</span> Pausar
          </div>
        )}
      </div>
    </div>
  );
}
