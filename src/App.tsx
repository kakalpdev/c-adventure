import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { CampusMapScreen } from './components/CampusMapScreen';
import { EndRunModal, PauseModal, StageClearModal } from './components/EndModals';
import { GameHud } from './components/GameHud';
import { GlobalLeaderboardModal } from './components/GlobalLeaderboardModal';
import { MobileHandheldControls } from './components/MobileHandheldControls';
import { InfoBoxModal, QuestionModal, WallSignModal } from './components/QuestionAndInfoModals';
import { TitleScreen } from './components/TitleScreen';
import { LEVELS } from './data/cCurriculum';
import { computeCameraViewport } from './engine/canvasRenderer';
import { GameSimulation } from './engine/gameSimulation';
import { useFullscreen } from './hooks/useFullscreen';
import { useIsLandscape, useIsMobileTouch } from './hooks/useIsMobileTouch';
import type { GameState, HudSnapshot } from './types/game';

const PROGRESS_STORAGE_KEY = 'cquest_completed_stages_v1';

function loadCompletedStages(): number[] {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed.filter(
          (n): n is number =>
            typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < LEVELS.length
        )
      )
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [muted, setMuted] = useState(false);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [completedStages, setCompletedStages] = useState<number[]>(loadCompletedStages);
  const isMobile = useIsMobileTouch();
  const isLandscape = useIsLandscape();
  const mobileLandscape = isMobile && isLandscape;
  const { fullscreenSupported, isFullscreen, enterFullscreen, toggleFullscreen } =
    useFullscreen();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playfieldRef = useRef<HTMLDivElement | null>(null);
  const simRef = useRef<GameSimulation | null>(null);
  const gameStateRef = useRef<GameState>(gameState);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  const markStageCompleted = useCallback((stageIndex: number) => {
    setCompletedStages((prev) => {
      if (prev.includes(stageIndex)) return prev;
      const next = [...prev, stageIndex].sort((a, b) => a - b);
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const ensureSimulation = useCallback(() => {
    if (!simRef.current) {
      simRef.current = new GameSimulation({
        onHudUpdate: (snap) => setHud(snap),
        onStageClear: (snap) => {
          markStageCompleted(snap.stageIndex);
          setHud(snap);
          setGameState('STAGE_CLEAR');
        },
        onVictory: (snap) => {
          markStageCompleted(snap.stageIndex);
          setHud(snap);
          setGameState('VICTORY');
        },
        onGameOver: (snap) => {
          setHud(snap);
          setGameState('GAME_OVER');
        },
      });
    }
    return simRef.current;
  }, [markStageCompleted]);

  // Isolated 60fps simulation loop with responsive full-bleed canvas sizing
  useEffect(() => {
    if (gameState === 'TITLE_MENU' || gameState === 'WORLD_MAP') return;

    const sim = ensureSimulation();
    const canvas = canvasRef.current;
    const container = playfieldRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const syncCanvasSize = () => {
      const rect = container.getBoundingClientRect();
      const cssW = Math.max(1, Math.round(rect.width));
      const cssH = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      sim.setViewportSize(cssW, cssH);
    };

    syncCanvasSize();
    const observer = new ResizeObserver(syncCanvasSize);
    observer.observe(container);
    window.addEventListener('resize', syncCanvasSize);

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sim.step(rawDt, ctx);
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [gameState, ensureSimulation]);

  // Keep simulation pause flag & mobile flag synced
  useEffect(() => {
    if (simRef.current) {
      simRef.current.setPaused(gameState !== 'PLAYING');
    }
  }, [gameState]);

  useEffect(() => {
    if (simRef.current) {
      simRef.current.setMobileMode(isMobile);
    }
  }, [isMobile]);

  // Strict A, D, Space keyboard bindings + Esc pause + blur cleanup
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && gameStateRef.current === 'PLAYING') {
        e.preventDefault();
      }
      if (e.code === 'Escape') {
        if (gameStateRef.current === 'PLAYING') {
          const snap = simRef.current?.buildSnapshot();
          if (snap && !snap.activeInfo && !snap.activeQuestion && !snap.activeSignModal) {
            setGameState('PAUSED');
          }
          return;
        }
        if (gameStateRef.current === 'PAUSED') {
          setGameState('PLAYING');
          return;
        }
      }

      if (gameStateRef.current === 'PLAYING') {
        soundEngine.unlock();
        simRef.current?.handleKeyDown(e.code);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      simRef.current?.handleKeyUp(e.code);
    };

    const onBlur = () => {
      simRef.current?.clearInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleOpenMap = useCallback(() => {
    simRef.current?.clearInputs();
    soundEngine.stopMusic();
    if (isMobile) {
      void enterFullscreen();
    }
    setShowLeaderboard(false);
    setGameState('WORLD_MAP');
  }, [enterFullscreen, isMobile]);

  const handleSelectStage = useCallback(
    (stageIndex: number) => {
      const unlocked =
        stageIndex === 0 || completedStages.includes(stageIndex - 1);
      if (!unlocked) return;

      const sim = ensureSimulation();
      sim.setMobileMode(isMobile);
      soundEngine.unlock();
      if (isMobile) {
        void enterFullscreen();
      }
      sim.startFromStage(stageIndex);
      setHud(sim.buildSnapshot());
      setShowLeaderboard(false);
      setGameState('PLAYING');
    },
    [completedStages, enterFullscreen, ensureSimulation, isMobile]
  );

  const handleReplayCurrentRun = useCallback(() => {
    const sim = ensureSimulation();
    soundEngine.unlock();
    if (isMobile) {
      void enterFullscreen();
    }
    sim.resetFullGame();
    setHud(sim.buildSnapshot());
    setGameState('PLAYING');
  }, [enterFullscreen, ensureSimulation, isMobile]);

  const handleNextStage = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    soundEngine.unlock();
    if (isMobile) {
      void enterFullscreen();
    }
    sim.advanceToNextStage();
    setHud(sim.buildSnapshot());
    setGameState('PLAYING');
  }, [enterFullscreen, isMobile]);

  const handleRestartStage = useCallback(() => {
    const sim = simRef.current;
    if (!sim) return;
    soundEngine.unlock();
    if (isMobile) {
      void enterFullscreen();
    }
    sim.restartCurrentStage();
    setHud(sim.buildSnapshot());
    setGameState('PLAYING');
  }, [enterFullscreen, isMobile]);

  const handleExitToTitle = useCallback(() => {
    simRef.current?.clearInputs();
    soundEngine.stopMusic();
    setGameState('TITLE_MENU');
  }, []);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      const sim = simRef.current;
      if (!canvas || !sim || gameStateRef.current !== 'PLAYING') return;

      const rect = canvas.getBoundingClientRect();
      const vp = computeCameraViewport(rect.width, rect.height, isMobile);
      const cssX = e.clientX - rect.left;
      const cssY = e.clientY - rect.top;

      const logicalX = cssX / vp.scale;
      const logicalY = (cssY - vp.offsetY) / vp.scale;
      sim.handleCanvasTap(logicalX, logicalY);
    },
    [isMobile]
  );

  if (gameState === 'TITLE_MENU') {
    return (
      <>
        <TitleScreen
          muted={muted}
          isMobile={isMobile}
          modalOpen={showLeaderboard}
          fullscreenSupported={fullscreenSupported}
          isFullscreen={isFullscreen}
          onToggleMute={handleToggleMute}
          onToggleFullscreen={toggleFullscreen}
          onStartGame={handleOpenMap}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
        />
        {showLeaderboard && (
          <GlobalLeaderboardModal onClose={() => setShowLeaderboard(false)} />
        )}
      </>
    );
  }

  if (gameState === 'WORLD_MAP') {
    return (
      <>
        <CampusMapScreen
          completedStages={completedStages}
          muted={muted}
          modalOpen={showLeaderboard}
          fullscreenSupported={fullscreenSupported}
          isFullscreen={isFullscreen}
          onToggleMute={handleToggleMute}
          onToggleFullscreen={toggleFullscreen}
          onSelectStage={handleSelectStage}
          onBackToTitle={handleExitToTitle}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
        />
        {showLeaderboard && (
          <GlobalLeaderboardModal onClose={() => setShowLeaderboard(false)} />
        )}
      </>
    );
  }

  return (
    <div
      className={`relative flex h-dvh w-screen overflow-hidden bg-slate-950 touch-none ${
        mobileLandscape ? 'flex-row' : 'flex-col'
      }`}
    >
      {mobileLandscape && (
        <MobileHandheldControls
          side="left"
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={() => setGameState('PAUSED')}
          onVirtualControl={(ctrl, pressed) =>
            simRef.current?.setVirtualControl(ctrl, pressed)
          }
        />
      )}

      <div
        className={`relative flex flex-1 min-h-0 min-w-0 items-center justify-center overflow-hidden ${
          mobileLandscape
            ? 'h-full bg-slate-950 p-1.5 sm:p-2'
            : 'w-full'
        }`}
      >
        <div
          ref={playfieldRef}
          className={`relative h-full w-full overflow-hidden ${
            mobileLandscape
              ? 'rounded-xl border-2 border-slate-800 shadow-[inset_0_0_18px_rgba(0,0,0,0.85)]'
              : ''
          }`}
        >
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="block h-full w-full cursor-pointer"
          />

          {hud && (
            <GameHud
              hud={hud}
              muted={muted}
              isMobile={isMobile}
              fullscreenSupported={fullscreenSupported}
              isFullscreen={isFullscreen}
              onToggleMute={handleToggleMute}
              onToggleFullscreen={toggleFullscreen}
              onPause={() => setGameState('PAUSED')}
              onOpenSign={(sign) => simRef.current?.openSignModal(sign)}
            />
          )}
        </div>
      </div>

      {mobileLandscape && (
        <MobileHandheldControls
          side="right"
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={() => setGameState('PAUSED')}
          onVirtualControl={(ctrl, pressed) =>
            simRef.current?.setVirtualControl(ctrl, pressed)
          }
        />
      )}

      {isMobile && !mobileLandscape && (
        <MobileHandheldControls
          side="bottom"
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={() => setGameState('PAUSED')}
          onVirtualControl={(ctrl, pressed) =>
            simRef.current?.setVirtualControl(ctrl, pressed)
          }
        />
      )}

      {gameState === 'PLAYING' && hud?.activeSignModal && (
        <WallSignModal
          sign={hud.activeSignModal}
          stageTopic={hud.stageTopic}
          isMobile={isMobile}
          onClose={() => simRef.current?.dismissSignModal()}
        />
      )}

      {gameState === 'PLAYING' && hud?.activeInfo && (
        <InfoBoxModal
          info={hud.activeInfo}
          isMobile={isMobile}
          onClose={() => simRef.current?.dismissInfoModal()}
        />
      )}

      {gameState === 'PLAYING' && hud?.activeQuestion && (
        <QuestionModal
          modal={hud.activeQuestion}
          onAnswer={(idx) => simRef.current?.answerQuestion(idx)}
          onDismissFeedback={() => simRef.current?.dismissQuestFeedback()}
        />
      )}

      {gameState === 'PAUSED' && (
        <PauseModal
          muted={muted}
          onToggleMute={handleToggleMute}
          onResume={() => setGameState('PLAYING')}
          onRestartStage={handleRestartStage}
          onOpenMap={handleOpenMap}
          onExitToTitle={handleExitToTitle}
        />
      )}

      {gameState === 'STAGE_CLEAR' && hud && (
        <StageClearModal
          hud={hud}
          onNextStage={handleNextStage}
          onOpenMap={handleOpenMap}
        />
      )}

      {(gameState === 'VICTORY' || gameState === 'GAME_OVER') && hud && (
        <EndRunModal
          victory={gameState === 'VICTORY'}
          hud={hud}
          onPlayAgain={handleReplayCurrentRun}
          onOpenMap={handleOpenMap}
          onExitToTitle={handleExitToTitle}
        />
      )}
    </div>
  );
}
