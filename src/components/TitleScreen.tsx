import { Heart, Info, Maximize2, Minimize2, Shield, Swords, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface TitleScreenProps {
  muted: boolean;
  isMobile?: boolean;
  modalOpen?: boolean;
  fullscreenSupported?: boolean;
  isFullscreen?: boolean;
  onToggleMute: () => void;
  onToggleFullscreen?: () => void;
  onStartGame: () => void;
  onOpenLeaderboard: () => void;
}

export function TitleScreen({
  muted,
  isMobile = false,
  modalOpen = false,
  fullscreenSupported = false,
  isFullscreen = false,
  onToggleMute,
  onToggleFullscreen,
  onStartGame,
  onOpenLeaderboard,
}: TitleScreenProps) {
  const [imgError, setImgError] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (showInfo) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setShowInfo(false);
        }
        return;
      }
      if (modalOpen) return;
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onStartGame();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalOpen, showInfo, onStartGame]);

  return (
    <div className="relative h-dvh w-screen overflow-y-auto bg-slate-950 text-slate-100 select-none">
      {/* Key-art backdrop with resilient fallback */}
      {!imgError ? (
        <img
          src="/src/assets/images/title_campus_keyart_1796173014015.jpg"
          alt="Pátio universitário do C-Adventure ao entardecer"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="fixed inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="fixed inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900" />
      )}

      {/* Directional contrast scrim on left negative space */}
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-slate-950/25"
      />

      {/* Top utility controls */}
      <div className="relative z-10 flex items-center justify-end gap-2.5 sm:gap-3 p-4 sm:p-6">
        <button
          type="button"
          onClick={onOpenLeaderboard}
          className="touch-manipulation inline-flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3.5 py-2 sm:px-4 text-xs sm:text-sm font-semibold text-slate-100 transition-colors hover:border-amber-400/70 hover:text-amber-300 focus-visible:outline-2 focus-visible:outline-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Trophy className="h-4 w-4 text-amber-400" />
          Placar Global
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Ativar áudio' : 'Silenciar áudio'}
          className="touch-manipulation inline-flex items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/90 p-2.5 text-slate-200 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => setShowInfo(true)}
          aria-label="Informações do jogo"
          title="Detalhes sobre vidas, power-ups e combate"
          className="touch-manipulation inline-flex items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/90 p-2.5 text-cyan-300 transition-colors hover:border-cyan-400 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400 cursor-pointer"
        >
          <Info className="h-4 w-4" />
        </button>
        {fullscreenSupported && onToggleFullscreen && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
            title={isFullscreen ? 'Sair da tela cheia' : 'Expandir para tela cheia'}
            className="touch-manipulation inline-flex items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/90 p-2.5 text-slate-200 transition-colors hover:border-amber-400 hover:text-amber-300 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Main Title Content positioned in left negative space */}
      <div className="relative z-10 flex min-h-[calc(100%-84px)] flex-col justify-between px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-8 md:px-16 md:pb-12">
        <div className="my-auto max-w-xl">
          {/* Bespoke SVG Title Lockup */}
          <svg
            viewBox="0 0 560 132"
            className="mb-4 sm:mb-5 w-full max-w-[340px] sm:max-w-[500px]"
            role="img"
            aria-label="C-Adventure: Aventura Universitária em C"
          >
            <rect
              x="2"
              y="10"
              width="86"
              height="86"
              rx="16"
              fill="#f59e0b"
              stroke="#fef08a"
              strokeWidth="3"
            />
            <text
              x="45"
              y="69"
              textAnchor="middle"
              fill="#0f172a"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="800"
              fontSize="44"
            >
              C;
            </text>
            <text
              x="108"
              y="56"
              fill="#f8fafc"
              fontFamily="Bricolage Grotesque, sans-serif"
              fontWeight="800"
              fontSize="46"
              letterSpacing="-1"
            >
              C-Adventure
            </text>
            <text
              x="110"
              y="92"
              fill="#fbbf24"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="700"
              fontSize="22"
            >
              Aventura Universitária em C
            </text>
          </svg>

          {isMobile ? (
            <p className="mb-6 max-w-md text-base leading-relaxed text-slate-200">
              Aventure-se no mundo da lógica de programação com a linguagem C.
            </p>
          ) : (
            <>
              <p className="mb-6 max-w-lg text-base leading-relaxed text-slate-200">
                Atravesse 8 cenários progressivos baseados nos módulos de Introdução à Linguagem C,
                leia placas nos prédios, colete óculos nas caixas de quest e derrote os chefões
                respondendo em 10 segundos.
              </p>

              {/* Clean unboxed rule summary */}
              <div className="mb-8 space-y-2 text-sm text-slate-300">
                <p>
                  <span className="font-semibold text-amber-300">3 Vidas iniciais</span>
                  <span className="mx-2 text-slate-500">·</span>
                  <span>Óculos VR = 2 danos</span>
                  <span className="mx-2 text-slate-500">·</span>
                  <span>3 Quests seguidas = Chip Neon (3 danos)</span>
                  <span className="mx-2 text-slate-500">·</span>
                  <span>10 óculos = +1 Vida</span>
                </p>
                <p>
                  <span className="font-semibold text-cyan-300">8 Chefões progressivos</span>
                  <span className="mx-2 text-slate-500">·</span>
                  <span>Questões rotativas em 10s cada</span>
                  <span className="mx-2 text-slate-500">·</span>
                  <span>Acerte e pule na cabeça do Boss</span>
                </p>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={onStartGame}
            className="touch-manipulation inline-flex items-center justify-center rounded-xl bg-amber-400 px-7 py-3 sm:px-8 sm:py-3.5 font-display text-base sm:text-lg font-extrabold text-slate-950 shadow-lg transition-transform hover:scale-[1.02] hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 cursor-pointer"
          >
            Abrir Mapa do Campus
          </button>
        </div>

        <div className="mt-6 space-y-1.5">
          {/* Single flat control-hint line (PC only) */}
          {!isMobile && (
            <div className="text-xs font-medium tracking-wide text-slate-300">
              Controles: <span className="font-mono text-amber-300">A</span> Esquerda
              <span className="mx-2 text-slate-500">·</span>
              <span className="font-mono text-amber-300">D</span> Direita
              <span className="mx-2 text-slate-500">·</span>
              <span className="font-mono text-amber-300">Space</span> Pular
              <span className="mx-2 text-slate-500">·</span>
              <span className="font-mono text-amber-300">1-4 / Clique</span> Responder
              <span className="mx-2 text-slate-500">·</span>
              <span className="font-mono text-amber-300">Esc</span> Pausar
            </div>
          )}

          {/* Author GitHub & Non-Copy Notice (12px on mobile and desktop) */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-snug text-slate-400">
            <span>
              Desenvolvido por{' '}
              <a
                href="https://github.com/kakalpdev"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-amber-300 underline decoration-amber-400/60 underline-offset-2 transition-colors hover:text-amber-200"
              >
                kakalpdev
              </a>
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1 text-slate-300">
              <span className="text-[10px]">© Todos os direitos reservados</span>
            </span>
          </div>
        </div>
      </div>

      {/* Detailed Game Info Modal */}
      {showInfo && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4"
          onClick={() => setShowInfo(false)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-xl border border-cyan-500/60 bg-slate-900 p-5 sm:p-6 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-cyan-300">
                <Info className="h-5 w-5 shrink-0" />
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  Guia do C-Adventure
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                aria-label="Fechar informações"
                className="touch-manipulation rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:border-slate-500 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-300">
              {/* Vidas e Power-ups */}
              <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
                <div className="mb-2 flex items-center gap-2 font-bold text-amber-300">
                  <Heart className="h-4 w-4 text-rose-400" />
                  <span>Vidas e Power-Ups</span>
                </div>
                <ul className="space-y-2 text-xs sm:text-sm leading-relaxed">
                  <li>
                    <strong className="text-white">3 Vidas Iniciais:</strong> você começa cada jornada
                    com 3 corações.
                  </li>
                  <li className="flex items-start gap-2.5">
                    <img
                      src="/assets/aistudio/01_goggles_vr_frente_27726740.png"
                      alt=""
                      aria-hidden="true"
                      className="mt-0.5 h-5 w-6 shrink-0 object-contain"
                    />
                    <span>
                      <strong className="text-amber-300">Óculos VR (Escudo):</strong> ao acertar uma
                      Caixa de Quest (<span className="font-mono text-amber-300">?</span>), você
                      equipa os óculos e passa a resistir a <strong>2 danos</strong> antes de perder
                      uma vida. A cada <strong>10 óculos</strong>, ganha <strong>+1 vida</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <img
                      src="/assets/aistudio/04_microchip_neon_frente_a7f602c5.png"
                      alt=""
                      aria-hidden="true"
                      className="mt-0.5 h-5 w-6 shrink-0 object-contain"
                    />
                    <span>
                      <strong className="text-cyan-300">Chip Neon (3ª Resistência):</strong> acerte{' '}
                      <strong>3 Quests seguidas</strong> sem errar para equipar o Chip Neon,
                      garantindo resistência a até <strong>3 danos</strong> antes de perder uma vida.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Sistema de Combate */}
              <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
                <div className="mb-2 flex items-center gap-2 font-bold text-rose-300">
                  <Swords className="h-4 w-4 text-rose-400" />
                  <span>Sistema de Combate contra Chefões</span>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
                  <li>
                    Cada uma das <strong>8 fases progressivas</strong> termina com um chefão
                    exclusivo de <strong>5 de HP</strong>.
                  </li>
                  <li>
                    Durante o confronto, responda à pergunta de linguagem C em até{' '}
                    <strong>10 segundos</strong>.
                  </li>
                  <li>
                    Ao acertar, o chefão fica atordoado: <strong>pule na cabeça dele</strong> para
                    causar dano! Errar ou estourar o tempo faz você sofrer dano.
                  </li>
                </ul>
              </div>

              {/* Placas, Exploração e Controles */}
              <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
                <div className="mb-2 flex items-center gap-2 font-bold text-cyan-300">
                  <Shield className="h-4 w-4 text-cyan-400" />
                  <span>Exploração e Controles</span>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
                  <li>
                    <strong className="text-white">Placas e Caixas [i]:</strong> trazem dicas de
                    código em C.{' '}
                    {isMobile
                      ? 'No celular, toque diretamente em uma placa na parede para abrir a explicação.'
                      : 'Passe em frente às placas nos prédios para ler o conteúdo abaixo da tela.'}
                  </li>
                  <li>
                    <strong className="text-white">Controles:</strong>{' '}
                    {isMobile
                      ? 'Use as setas esquerda e direita para se mover, o botão Pular para saltar e toque nas opções para responder às perguntas.'
                      : 'A / D para mover, Space para pular, 1–4 ou clique para responder e Esc para pausar.'}
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                className="touch-manipulation rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300 cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

