import { Volume2, VolumeX } from 'lucide-react';
import { useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

interface AnalogStickProps {
  compact?: boolean;
  onDirectionChange: (control: 'left' | 'right', pressed: boolean) => void;
}

function AnalogStick({ compact = false, onDirectionChange }: AnalogStickProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const activeDirRef = useRef<'left' | 'right' | null>(null);

  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [activeDir, setActiveDir] = useState<'left' | 'right' | null>(null);

  const sizePx = compact ? 86 : 96;
  const knobPx = compact ? 42 : 46;
  const maxRadius = compact ? 24 : 28;
  const deadzone = 6;

  const commitDirection = (nextDir: 'left' | 'right' | null) => {
    if (activeDirRef.current === nextDir) return;
    if (activeDirRef.current === 'left') onDirectionChange('left', false);
    if (activeDirRef.current === 'right') onDirectionChange('right', false);
    if (nextDir === 'left') onDirectionChange('left', true);
    if (nextDir === 'right') onDirectionChange('right', true);
    activeDirRef.current = nextDir;
    setActiveDir(nextDir);
  };

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = clientX - centerX;
    let dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius && dist > 0) {
      const ratio = maxRadius / dist;
      dx *= ratio;
      dy *= ratio;
    }

    // Damp vertical travel slightly so horizontal steering feels crisp for a 2D platformer
    setKnobOffset({ x: dx, y: dy * 0.45 });

    if (dx < -deadzone) {
      commitDirection('left');
    } else if (dx > deadzone) {
      commitDirection('right');
    } else {
      commitDirection(null);
    }
  };

  const resetStick = () => {
    activePointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    commitDirection(null);
  };

  return (
    <div
      ref={trackRef}
      role="slider"
      aria-label="Analógico direcional"
      aria-valuemin={-1}
      aria-valuemax={1}
      aria-valuenow={activeDir === 'left' ? -1 : activeDir === 'right' ? 1 : 0}
      style={{ width: sizePx, height: sizePx }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        activePointerId.current = e.pointerId;
        soundEngine.unlock();
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        e.preventDefault();
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (activePointerId.current !== e.pointerId) return;
        e.preventDefault();
        resetStick();
      }}
      onPointerCancel={resetStick}
      onLostPointerCapture={resetStick}
      onContextMenu={(e) => e.preventDefault()}
      className="relative flex touch-none select-none items-center justify-center rounded-full border-2 border-slate-700/90 bg-gradient-to-b from-slate-950 to-slate-900 shadow-[inset_0_4px_12px_rgba(0,0,0,0.85),0_2px_8px_rgba(0,0,0,0.5)]"
    >
      {/* Inner recessed socket */}
      <div className="pointer-events-none absolute inset-2.5 rounded-full border border-slate-800/90 bg-slate-950/80" />

      {/* Left / Right tactile direction indicators */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute left-2 text-xs font-bold transition-colors ${
          activeDir === 'left' ? 'text-amber-300' : 'text-slate-600'
        }`}
      >
        ◀
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-2 text-xs font-bold transition-colors ${
          activeDir === 'right' ? 'text-amber-300' : 'text-slate-600'
        }`}
      >
        ▶
      </span>

      {/* Draggable circular thumbstick */}
      <div
        style={{
          width: knobPx,
          height: knobPx,
          transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
        }}
        className={`pointer-events-none relative flex items-center justify-center rounded-full border-2 shadow-[0_4px_10px_rgba(0,0,0,0.75)] transition-colors ${
          activeDir
            ? 'border-amber-300 bg-gradient-to-b from-slate-700 to-slate-800'
            : 'border-slate-500/90 bg-gradient-to-b from-slate-600 to-slate-800'
        }`}
      >
        <div className="h-5 w-5 rounded-full border border-slate-400/35 bg-slate-900/45 shadow-inner" />
      </div>
    </div>
  );
}

interface VolumeToggleSwitchProps {
  muted: boolean;
  onToggleMute: () => void;
}

function VolumeToggleSwitch({ muted, onToggleMute }: VolumeToggleSwitchProps) {
  const isOn = !muted;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-label={isOn ? 'Desativar som' : 'Ativar som'}
      onClick={() => {
        soundEngine.unlock();
        onToggleMute();
      }}
      className="touch-manipulation flex items-center gap-1.5 rounded-full border border-slate-800/90 bg-slate-950/85 px-2 py-1 shadow-inner cursor-pointer"
    >
      {isOn ? (
        <Volume2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 shrink-0 text-slate-500" />
      )}
      {/* iOS/iPhone style pill switch without ON/OFF text */}
      <span
        aria-hidden="true"
        className={`relative inline-flex h-5 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${
          isOn
            ? 'bg-emerald-500 shadow-[inset_0_1px_3px_rgba(0,0,0,0.25)]'
            : 'bg-slate-700 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]'
        }`}
      >
        <span
          className={`h-4 w-4 rounded-full bg-white shadow-[0_2px_5px_rgba(0,0,0,0.45)] transition-transform duration-200 ${
            isOn ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}

interface SnesPauseButtonProps {
  onPause: () => void;
}

function SnesPauseButton({ onPause }: SnesPauseButtonProps) {
  return (
    <button
      type="button"
      aria-label="Pausar jogo"
      onClick={onPause}
      className="touch-manipulation group flex flex-col items-center gap-1 rounded-xl px-2 py-1 cursor-pointer select-none"
    >
      {/* Horizontal SNES-inspired capsule pill inside recessed bezel */}
      <span className="flex h-6 w-14 items-center justify-center rounded-full border border-slate-800 bg-slate-950/90 shadow-inner">
        <span className="h-3 w-10 rounded-full border border-slate-400/55 bg-gradient-to-b from-slate-500 to-slate-700 shadow-[0_2px_3px_rgba(0,0,0,0.75)] transition-transform group-active:translate-y-0.5 group-active:scale-95" />
      </span>
      <span className="font-mono text-[9px] font-extrabold tracking-[0.18em] text-slate-300">
        PAUSE
      </span>
    </button>
  );
}

interface JumpActionButtonProps {
  compact?: boolean;
  onJump: (pressed: boolean) => void;
}

function JumpActionButton({ compact = false, onJump }: JumpActionButtonProps) {
  const sizePx = compact ? 78 : 86;
  return (
    <button
      type="button"
      aria-label="Pular"
      style={{ width: sizePx, height: sizePx }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        soundEngine.unlock();
        onJump(true);
      }}
      onPointerUp={(e) => {
        e.preventDefault();
        onJump(false);
      }}
      onPointerCancel={() => onJump(false)}
      onLostPointerCapture={() => onJump(false)}
      onContextMenu={(e) => e.preventDefault()}
      className="touch-none select-none flex flex-col items-center justify-center rounded-full border-[3px] border-amber-200/80 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 text-slate-950 shadow-[0_6px_0_#92400e,0_10px_18px_rgba(0,0,0,0.55)] active:translate-y-1 active:shadow-[0_2px_0_#92400e,0_4px_8px_rgba(0,0,0,0.5)] cursor-pointer"
    >
      <span className="font-display text-sm font-black tracking-wide leading-none">
        PULAR
      </span>
    </button>
  );
}

interface MobileHandheldControlsProps {
  side?: 'left' | 'right' | 'bottom';
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onVirtualControl: (control: 'left' | 'right' | 'jump', pressed: boolean) => void;
}

export function MobileHandheldControls({
  side = 'bottom',
  muted,
  onToggleMute,
  onPause,
  onVirtualControl,
}: MobileHandheldControlsProps) {
  if (side === 'left') {
    return (
      <aside
        aria-label="Controles esquerdos"
        className="relative z-20 flex h-full w-[134px] sm:w-[158px] shrink-0 flex-col items-center justify-center gap-3.5 border-r-2 border-indigo-400/25 bg-gradient-to-b from-indigo-950/95 via-slate-900 to-indigo-950/95 pl-[max(0.5rem,env(safe-area-inset-left))] pr-2.5 py-3 shadow-[inset_-4px_0_14px_rgba(0,0,0,0.45)] select-none"
      >
        {/* Subtle handheld power LED indicator */}
        <div className="flex items-center gap-1.5 self-start pl-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)]" />
          <span className="font-mono text-[9px] font-bold tracking-widest text-indigo-200/70">
            C-ADV
          </span>
        </div>

        <AnalogStick
          compact
          onDirectionChange={(ctrl, pressed) => onVirtualControl(ctrl, pressed)}
        />

        <VolumeToggleSwitch muted={muted} onToggleMute={onToggleMute} />
      </aside>
    );
  }

  if (side === 'right') {
    return (
      <aside
        aria-label="Controles direitos"
        className="relative z-20 flex h-full w-[134px] sm:w-[158px] shrink-0 flex-col items-center justify-center gap-4 border-l-2 border-indigo-400/25 bg-gradient-to-b from-indigo-950/95 via-slate-900 to-indigo-950/95 pr-[max(0.5rem,env(safe-area-inset-right))] pl-2.5 py-3 shadow-[inset_4px_0_14px_rgba(0,0,0,0.45)] select-none"
      >
        {/* Subtle decorative speaker slits */}
        <div aria-hidden="true" className="flex gap-1.5 self-end pr-2 opacity-40">
          <span className="h-3 w-1 rounded-full bg-slate-950" />
          <span className="h-3 w-1 rounded-full bg-slate-950" />
          <span className="h-3 w-1 rounded-full bg-slate-950" />
        </div>

        <JumpActionButton
          compact
          onJump={(pressed) => onVirtualControl('jump', pressed)}
        />

        <SnesPauseButton onPause={onPause} />
      </aside>
    );
  }

  // Portrait bottom 30dvh handheld console deck
  return (
    <section
      aria-label="Controles portáteis"
      className="relative z-20 flex h-[30dvh] w-full shrink-0 items-center justify-between gap-2 border-t-2 border-indigo-400/30 bg-gradient-to-b from-slate-900 via-indigo-950/90 to-slate-950 px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[inset_0_6px_16px_rgba(0,0,0,0.5)] select-none"
    >
      {/* Left: Analog stick */}
      <div className="flex items-center justify-center">
        <AnalogStick
          onDirectionChange={(ctrl, pressed) => onVirtualControl(ctrl, pressed)}
        />
      </div>

      {/* Center: Horizontal Pause button on top, Volume switch directly below */}
      <div className="flex flex-col items-center justify-center gap-2.5">
        <div aria-hidden="true" className="flex items-center gap-1.5 opacity-60">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span className="font-mono text-[9px] font-bold tracking-[0.2em] text-indigo-200">
            C-ADV
          </span>
        </div>
        <SnesPauseButton onPause={onPause} />
        <VolumeToggleSwitch muted={muted} onToggleMute={onToggleMute} />
      </div>

      {/* Right: Jump action button */}
      <div className="flex items-center justify-center">
        <JumpActionButton onJump={(pressed) => onVirtualControl('jump', pressed)} />
      </div>
    </section>
  );
}
