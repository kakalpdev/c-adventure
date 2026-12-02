import { soundEngine } from '../audio/soundEngine';
import { LEVELS } from '../data/cCurriculum';
import type {
  ActiveInfoModal,
  ActiveQuestionModal,
  HudSnapshot,
  LevelConfig,
  Question,
  WallSign,
} from '../types/game';
import {
  computeCameraViewport,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  renderGameScene,
  type FloatingText,
  type Particle,
  type RenderableBoss,
  type RenderableBox,
  type RenderableEnemy,
  type RenderablePlayer,
} from './canvasRenderer';
import { playerSprites } from './playerSprites';

export interface GameCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onStageClear: (snapshot: HudSnapshot) => void;
  onVictory: (snapshot: HudSnapshot) => void;
  onGameOver: (snapshot: HudSnapshot) => void;
}

const GRAVITY = 1950;
const MOVE_SPEED = 310;
const JUMP_VELOCITY = -755;
const COYOTE_TIME = 0.1;
const JUMP_BUFFER_TIME = 0.12;

function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleQuestionOptions(q: Question): Question {
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIndex = shuffled.findIndex((o) => o.isCorrect);
  return {
    ...q,
    options: [
      shuffled[0].text,
      shuffled[1].text,
      shuffled[2].text,
      shuffled[3].text,
    ],
    correctIndex: newCorrectIndex,
  };
}

export class GameSimulation {
  private callbacks: GameCallbacks;
  private levelIndex = 0;
  private level: LevelConfig = LEVELS[0];

  // Persistent run state across stages
  private lives = 3;
  private hasGlasses = false;
  private hasChip = false;
  private questStreak = 0;
  private glassesTotal = 0;
  private glassesTowardLife = 0;
  private score = 0;
  private elapsedMs = 0;
  private stageElapsedMs = 0;
  private questionsCorrect = 0;
  private totalQuestions = 0;
  private readInfoIds = new Set<string>();
  private usedQuestIds = new Set<string>();
  private stagesClearedInRun = new Set<number>();
  private lastStageBonus: HudSnapshot['lastStageBonus'] = null;

  // Entities
  private player: RenderablePlayer = this.makeInitialPlayer(LEVELS[0]);
  private boxes: RenderableBox[] = [];
  private enemies: RenderableEnemy[] = [];
  private boss: RenderableBoss = this.makeInitialBoss(LEVELS[0]);
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];

  // Shuffled & rotated question decks
  private questBoxQuestionMap = new Map<string, Question>();
  private bossQuestionPool: Question[] = [];
  private seenQuestionIds = new Set<string>();
  private lastBossQuestionId: string | null = null;
  private bossActionTimer = 0;
  private arenaLocked = false;
  private arenaLeftWall = 0;

  // Modals & status
  private activeInfo: ActiveInfoModal | null = null;
  private activeQuestion: ActiveQuestionModal | null = null;
  private activeSignModal: WallSign | null = null;
  private isMobile = false;
  private viewportCssW = LOGICAL_WIDTH;
  private viewportCssH = LOGICAL_HEIGHT;
  private statusBanner: string | null = null;
  private statusBannerTimer = 0;
  private pendingRespawnTimer = 0;

  // Camera & feel
  private cameraX = 0;
  private worldTime = 0;
  private hitstopTimer = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private hudSyncAccum = 0;

  // Input state (strictly A, D, Space)
  private held = { left: false, right: false, jump: false };
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private prevPlayerBottom = 0;

  // Lifecycle
  private paused = false;
  private halted = false;

  constructor(callbacks: GameCallbacks) {
    this.callbacks = callbacks;
    playerSprites.preload();
    this.resetFullGame();
  }

  private makeInitialPlayer(level: LevelConfig): RenderablePlayer {
    return {
      x: level.playerStartX,
      y: level.playerStartY,
      width: 36,
      height: 52,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      hasGlasses: this.hasGlasses,
      hasChip: this.hasChip,
      invulnTimer: 0,
      animTime: 0,
      idleTime: 2.3,
      landingTimer: 0,
      squashX: 1,
      squashY: 1,
    };
  }

  private makeInitialBoss(level: LevelConfig): RenderableBoss {
    return {
      active: false,
      x: level.boss.x,
      y: level.boss.y,
      width: level.boss.width,
      height: level.boss.height,
      hp: level.boss.maxHits,
      maxHp: level.boss.maxHits,
      phase: 'idle',
      stunTimer: 0,
      animTime: 0,
      facing: -1,
      hitFlash: 0,
    };
  }

  public resetFullGame(): void {
    this.startFromStage(0);
  }

  public startFromStage(stageIndex: number): void {
    const safeIndex = Math.max(0, Math.min(LEVELS.length - 1, stageIndex));
    this.levelIndex = safeIndex;
    this.lives = 3;
    this.hasGlasses = false;
    this.hasChip = false;
    this.questStreak = 0;
    this.glassesTotal = 0;
    this.glassesTowardLife = 0;
    this.score = 0;
    this.elapsedMs = 0;
    this.questionsCorrect = 0;
    this.totalQuestions = 0;
    this.readInfoIds.clear();
    this.usedQuestIds.clear();
    this.stagesClearedInRun.clear();
    this.lastStageBonus = null;
    this.halted = false;
    this.paused = false;
    soundEngine.setMusicPaused(false);
    this.loadStage(safeIndex);
  }

  public loadStage(index: number): void {
    this.levelIndex = index;
    this.level = LEVELS[index];
    this.halted = false;
    this.paused = false;
    soundEngine.setMusicPaused(false);
    this.stageElapsedMs = 0;
    this.activeInfo = null;
    this.activeQuestion = null;
    this.activeSignModal = null;
    this.pendingRespawnTimer = 0;
    this.arenaLocked = false;
    this.arenaLeftWall = Math.min(this.level.arenaTriggerX - 30, this.level.boss.arenaMinX);

    this.player = this.makeInitialPlayer(this.level);
    this.prevPlayerBottom = this.player.y + this.player.height;
    this.cameraX = 0;

    this.boxes = [
      ...this.level.infoBoxes.map((b) => ({
        id: b.id,
        x: b.x,
        y: b.y,
        width: 44,
        height: 44,
        used: false,
        bounceOffset: 0,
        kind: 'info' as const,
      })),
      ...this.level.questBoxes.map((q) => ({
        id: q.id,
        x: q.x,
        y: q.y,
        width: 44,
        height: 44,
        used: this.usedQuestIds.has(q.id),
        bounceOffset: 0,
        kind: 'quest' as const,
      })),
    ];

    this.enemies = this.level.enemies.map((e) => ({
      id: e.id,
      archetype: e.archetype,
      name: e.name,
      x: e.x,
      y: e.y,
      width: e.archetype === 'stack_golem' ? 42 : 36,
      height: e.archetype === 'stack_golem' ? 44 : 36,
      vx: -e.speed,
      alive: true,
      squashTimer: 0,
      animTime: Math.random() * 5,
    }));

    // Rotate Quest Box questions: prioritize unseen questions first, then shuffle options
    const rotatedQuestQuestions = this.buildRotatedDeck(this.level.questQuestions);
    this.questBoxQuestionMap.clear();
    this.level.questBoxes.forEach((qb, idx) => {
      const q = rotatedQuestQuestions[idx % rotatedQuestQuestions.length];
      if (q) {
        this.questBoxQuestionMap.set(qb.id, q);
      }
    });

    this.boss = this.makeInitialBoss(this.level);
    this.bossQuestionPool = this.buildRotatedDeck(this.level.boss.questions);
    this.bossActionTimer = 0;
    this.particles = [];
    this.floatingTexts = [];
    this.clearInputs();

    this.setBanner(`${this.level.codeTag}: ${this.level.title}`, 2.4);
    soundEngine.playStageMusic(this.level.id, false);
    this.emitHud();
  }

  public advanceToNextStage(): void {
    if (this.levelIndex + 1 < LEVELS.length) {
      this.loadStage(this.levelIndex + 1);
    }
  }

  public restartCurrentStage(): void {
    for (const q of this.level.questBoxes) {
      this.usedQuestIds.delete(q.id);
    }
    this.loadStage(this.levelIndex);
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    soundEngine.setMusicPaused(paused);
    if (paused) {
      this.clearInputs();
    }
  }

  public clearInputs(): void {
    this.held.left = false;
    this.held.right = false;
    this.held.jump = false;
    this.jumpBufferTimer = 0;
  }

  public setMobileMode(mobile: boolean): void {
    this.isMobile = mobile;
  }

  public setViewportSize(cssW: number, cssH: number): void {
    if (cssW > 0 && cssH > 0) {
      this.viewportCssW = cssW;
      this.viewportCssH = cssH;
    }
  }

  public openSignModal(sign: WallSign): boolean {
    if (
      this.paused ||
      this.halted ||
      this.activeInfo ||
      this.activeQuestion ||
      this.activeSignModal ||
      this.pendingRespawnTimer > 0
    ) {
      return false;
    }
    this.activeSignModal = sign;
    soundEngine.openInfo();
    this.clearInputs();
    this.emitHud();
    return true;
  }

  public handleCanvasTap(logicalX: number, logicalY: number): boolean {
    if (
      this.paused ||
      this.halted ||
      this.activeInfo ||
      this.activeQuestion ||
      this.activeSignModal ||
      this.pendingRespawnTimer > 0
    ) {
      return false;
    }

    const worldX = logicalX + this.cameraX;
    const worldY = logicalY;

    for (const sign of this.level.wallSigns) {
      const b = this.level.buildings[sign.buildingIndex];
      if (!b) continue;
      // Generous touch/click target covering the mounted wall plaque
      const sx = b.x + 64 - 16;
      const sw = b.width - 78 + 32;
      const sy = 455;
      const sh = 140;
      if (worldX >= sx && worldX <= sx + sw && worldY >= sy && worldY <= sy + sh) {
        return this.openSignModal(sign);
      }
    }

    return false;
  }

  public dismissSignModal(): void {
    if (!this.activeSignModal) return;
    this.activeSignModal = null;
    this.clearInputs();
    this.emitHud();
  }

  public handleKeyDown(code: string): void {
    if (this.activeInfo || this.activeQuestion || this.activeSignModal || this.paused || this.halted) {
      return;
    }
    if (code === 'KeyA') this.held.left = true;
    if (code === 'KeyD') this.held.right = true;
    if (code === 'Space') {
      if (!this.held.jump) {
        this.jumpBufferTimer = JUMP_BUFFER_TIME;
      }
      this.held.jump = true;
    }
  }

  public handleKeyUp(code: string): void {
    if (code === 'KeyA') this.held.left = false;
    if (code === 'KeyD') this.held.right = false;
    if (code === 'Space') {
      this.held.jump = false;
      // Variable jump height cut
      if (this.player.vy < -280) {
        this.player.vy *= 0.56;
      }
    }
  }

  public setVirtualControl(control: 'left' | 'right' | 'jump', pressed: boolean): void {
    if (control === 'left') this.held.left = pressed;
    if (control === 'right') this.held.right = pressed;
    if (control === 'jump') {
      if (pressed && !this.held.jump) {
        this.jumpBufferTimer = JUMP_BUFFER_TIME;
      } else if (!pressed && this.player.vy < -280) {
        this.player.vy *= 0.56;
      }
      this.held.jump = pressed;
    }
  }

  public dismissInfoModal(): void {
    if (!this.activeInfo) return;
    this.activeInfo = null;
    this.clearInputs();
    this.emitHud();
  }

  public dismissQuestFeedback(): void {
    if (!this.activeQuestion?.resolvedFeedback) return;
    this.activeQuestion = null;
    this.clearInputs();
    this.emitHud();
  }

  public answerQuestion(selectedIndex: number): void {
    if (!this.activeQuestion || this.activeQuestion.resolvedFeedback) return;
    const modal = this.activeQuestion;
    const isCorrect = selectedIndex === modal.question.correctIndex;
    this.totalQuestions += 1;

    if (modal.source === 'quest_box') {
      if (modal.boxId) {
        this.usedQuestIds.add(modal.boxId);
        const box = this.boxes.find((b) => b.id === modal.boxId);
        if (box) box.used = true;
      }

      let unlockedChip = false;

      if (isCorrect) {
        this.questionsCorrect += 1;
        this.questStreak += 1;
        this.score += 250;
        this.grantGlasses();
        if (!this.hasChip && this.questStreak >= 3) {
          this.grantChip();
          unlockedChip = true;
        }
      } else {
        this.questStreak = 0;
        soundEngine.wrongAnswer();
        this.spawnFloatingText(this.player.x + 18, this.player.y - 12, 'Sem óculos!', '#f87171');
      }

      this.activeQuestion = {
        ...modal,
        resolvedFeedback: {
          correct: isCorrect,
          explanation: modal.question.explanation,
          unlockedChip,
          questStreak: this.questStreak,
        },
      };
      this.clearInputs();
      this.emitHud();
      return;
    }

    // Boss question
    this.activeQuestion = null;
    this.clearInputs();

    if (isCorrect) {
      this.questionsCorrect += 1;
      this.score += 200;
      soundEngine.bossStunned();
      this.boss.phase = 'vulnerable';
      this.boss.stunTimer = 7.5;
      this.spawnFloatingText(
        this.boss.x + this.boss.width / 2,
        this.boss.y - 24,
        'ACERTOU! Pule na cabeça!',
        '#4ade80'
      );
      this.setBanner('BOSS VULNERÁVEL — PULE NA CABEÇA DELE!', 2.2);
    } else {
      soundEngine.wrongAnswer();
      this.setBanner('Resposta errada! O Boss atacou!', 1.6);
      this.applyPlayerDamage('Ataque do Boss!', true);
    }

    this.emitHud();
  }

  private grantGlasses(): void {
    this.glassesTotal += 1;
    this.glassesTowardLife += 1;
    const wasProtected = this.hasGlasses;
    this.hasGlasses = true;
    this.player.hasGlasses = true;

    if (!wasProtected) {
      this.spawnFloatingText(this.player.x + 18, this.player.y - 14, '+ÓCULOS EQUIPADO!', '#38bdf8');
    } else {
      this.spawnFloatingText(
        this.player.x + 18,
        this.player.y - 14,
        `+1 Óculos (${this.glassesTowardLife}/10)`,
        '#fbbf24'
      );
    }

    if (this.glassesTowardLife >= 10) {
      this.glassesTowardLife -= 10;
      this.lives += 1;
      soundEngine.extraLife();
      this.spawnParticles(this.player.x + 18, this.player.y, '#4ade80', 18, 'star');
      this.spawnFloatingText(this.player.x + 18, this.player.y - 36, '+1 VIDA EXTRA!', '#4ade80');
      this.setBanner('10 Óculos acumulados! +1 VIDA EXTRA!', 2.5);
    } else {
      soundEngine.correctGlasses();
      this.spawnParticles(this.player.x + 18, this.player.y, '#fbbf24', 12, 'star');
    }
  }

  private grantChip(): void {
    this.hasChip = true;
    this.player.hasChip = true;
    this.score += 350;
    soundEngine.chipEquipped();
    this.spawnParticles(this.player.x + 18, this.player.y - 14, '#22d3ee', 18, 'star');
    this.spawnFloatingText(this.player.x + 18, this.player.y - 36, '+CHIP NEON!', '#22d3ee');
    this.setBanner('Sequência 3/3! Chip Neon equipado (+1 resistência extra = 3 danos)!', 2.8);
  }

  private setBanner(text: string, duration = 2.0): void {
    this.statusBanner = text;
    this.statusBannerTimer = duration;
  }

  private spawnParticles(
    x: number,
    y: number,
    color: string,
    count: number,
    kind: Particle['kind'] = 'square'
  ): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const spd = 80 + Math.random() * 210;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        size: kind === 'glass' ? 10 : 5 + Math.random() * 4,
        color,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        gravity: 620,
        kind,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    this.floatingTexts.push({
      x,
      y,
      vy: -55,
      text,
      color,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  private applyPlayerDamage(reason: string, bypassInvuln = false): void {
    if ((!bypassInvuln && this.player.invulnTimer > 0) || this.pendingRespawnTimer > 0 || this.halted) {
      return;
    }

    this.hitstopTimer = 0.065;
    this.shakeTimer = 0.28;
    this.shakeIntensity = 9;

    if (this.hasChip) {
      // 1st of 3 hits breaks the floating Neon Microchip!
      this.hasChip = false;
      this.player.hasChip = false;
      this.questStreak = 0;
      this.player.invulnTimer = 1.9;
      this.player.vy = -340;
      soundEngine.chipBreak();
      this.spawnParticles(this.player.x + 18, this.player.y - 6, '#22d3ee', 12, 'glass');
      this.spawnParticles(this.player.x + 18, this.player.y - 6, '#0f172a', 5, 'square');
      this.spawnFloatingText(this.player.x + 18, this.player.y - 20, 'CHIP QUEBRADO!', '#22d3ee');
      this.setBanner(
        `${reason} O Chip Neon absorveu o dano! Restam os óculos VR.`,
        2.4
      );

      if (this.boss.active && this.boss.phase !== 'defeated') {
        this.boss.phase = 'recover';
        this.bossActionTimer = 1.3;
      }
      this.emitHud();
      return;
    }

    if (this.hasGlasses) {
      // Next hit removes VR goggles!
      this.hasGlasses = false;
      this.player.hasGlasses = false;
      this.player.invulnTimer = 1.9;
      this.player.vy = -340;
      soundEngine.glassesBreak();
      this.spawnParticles(this.player.x + 18, this.player.y + 8, '#bae6fd', 10, 'glass');
      this.spawnParticles(this.player.x + 18, this.player.y + 8, '#0f172a', 6, 'glass');
      this.spawnFloatingText(this.player.x + 18, this.player.y - 16, 'ÓCULOS QUEBRADO!', '#fb923c');
      this.setBanner(`${reason} Você perdeu o óculos! Sem proteção o próximo dano é fatal.`, 2.4);

      if (this.boss.active && this.boss.phase !== 'defeated') {
        this.boss.phase = 'recover';
        this.bossActionTimer = 1.3;
      }
      this.emitHud();
      return;
    }

    // Without shields: instant death, lose 1 life, return to start of current stage!
    this.killPlayer(reason);
  }

  private killPlayer(reason: string): void {
    if (this.pendingRespawnTimer > 0 || this.halted) return;
    this.lives -= 1;
    this.hasGlasses = false;
    this.player.hasGlasses = false;
    this.hasChip = false;
    this.player.hasChip = false;
    this.questStreak = 0;
    this.activeQuestion = null;
    this.activeInfo = null;
    this.activeSignModal = null;
    this.clearInputs();

    // Reset all glasses quest boxes in the current stage whenever the player dies
    for (const q of this.level.questBoxes) {
      this.usedQuestIds.delete(q.id);
    }
    for (const box of this.boxes) {
      if (box.kind === 'quest') {
        box.used = false;
      }
    }

    soundEngine.stopMusic();
    soundEngine.loseLife();
    this.spawnParticles(this.player.x + 18, this.player.y + 24, '#ef4444', 18, 'square');

    if (this.lives <= 0) {
      this.halted = true;
      this.emitHud();
      this.callbacks.onGameOver(this.buildSnapshot());
      return;
    }

    this.pendingRespawnTimer = 1.35;
    this.setBanner(`${reason} -1 Vida · Voltando ao início da fase...`, 1.35);
    this.emitHud();
  }

  public step(rawDt: number, ctx: CanvasRenderingContext2D): void {
    const dt = Math.min(rawDt, 0.05);
    this.worldTime += dt;

    if (this.paused || this.halted) {
      this.draw(ctx);
      return;
    }

    // Track global speedrun clock (active while playing, even during boss 10s questions)
    if (!this.activeInfo && !this.activeSignModal && this.pendingRespawnTimer <= 0) {
      this.elapsedMs += dt * 1000;
      this.stageElapsedMs += dt * 1000;
    }

    // Boss question 10-second countdown
    if (this.activeQuestion && this.activeQuestion.source === 'boss' && this.activeQuestion.remainingSec !== null) {
      this.activeQuestion.remainingSec = Math.max(0, this.activeQuestion.remainingSec - dt);
      if (this.activeQuestion.remainingSec <= 0) {
        // Timeout!
        this.totalQuestions += 1;
        this.activeQuestion = null;
        this.clearInputs();
        soundEngine.wrongAnswer();
        this.setBanner('Tempo esgotado (10s)! O Boss acertou você!', 1.8);
        this.applyPlayerDamage('Tempo esgotado!', true);
        this.emitHud();
      } else {
        this.hudSyncAccum += dt;
        if (this.hudSyncAccum >= 0.08) {
          this.hudSyncAccum = 0;
          this.emitHud();
        }
      }
      this.updateParticles(dt);
      this.draw(ctx);
      return;
    }

    // Freeze physics while reading Info Box, Wall Sign modal, or Quest Box modal
    if (this.activeInfo || this.activeQuestion || this.activeSignModal) {
      this.updateParticles(dt);
      this.draw(ctx);
      return;
    }

    // Pending stage restart after death
    if (this.pendingRespawnTimer > 0) {
      this.pendingRespawnTimer -= dt;
      this.updateParticles(dt);
      if (this.pendingRespawnTimer <= 0) {
        this.loadStage(this.levelIndex);
      }
      this.draw(ctx);
      return;
    }

    if (this.statusBannerTimer > 0) {
      this.statusBannerTimer -= dt;
      if (this.statusBannerTimer <= 0) {
        this.statusBanner = null;
        this.emitHud();
      }
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.draw(ctx);
      return;
    }

    this.updatePlayer(dt);
    this.updateBoxes(dt);
    this.updateEnemies(dt);
    this.updateBoss(dt);
    this.updateParticles(dt);

    // Camera follow adapted to active responsive viewport width
    const vp = computeCameraViewport(this.viewportCssW, this.viewportCssH, this.isMobile);
    const maxCam = Math.max(0, this.level.worldWidth - vp.worldW);
    const targetCamX = Math.max(
      0,
      Math.min(maxCam, this.player.x - vp.worldW * 0.36)
    );
    const minCam = this.arenaLocked ? Math.max(0, Math.min(maxCam, this.arenaLeftWall - 24)) : 0;
    this.cameraX += (Math.max(minCam, targetCamX) - this.cameraX) * Math.min(1, dt * 10);

    // Throttled HUD timer sync (~10Hz)
    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.1) {
      this.hudSyncAccum = 0;
      this.emitHud();
    }

    this.draw(ctx);
  }

  private updatePlayer(dt: number): void {
    const p = this.player;
    this.prevPlayerBottom = p.y + p.height;

    if (p.invulnTimer > 0) {
      p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    }
    if (p.landingTimer > 0) {
      p.landingTimer = Math.max(0, p.landingTimer - dt);
    }

    // Smooth squash/stretch recovery
    p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
    p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);

    let dir = 0;
    if (this.held.left) dir -= 1;
    if (this.held.right) dir += 1;

    p.vx = dir * MOVE_SPEED;
    if (dir !== 0) {
      p.facing = dir;
      p.animTime += dt;
      p.idleTime = 0;
    } else if (p.onGround) {
      p.idleTime += dt;
    } else {
      p.idleTime = 0;
    }

    if (p.onGround) {
      this.coyoteTimer = COYOTE_TIME;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      p.vy = JUMP_VELOCITY;
      p.onGround = false;
      p.idleTime = 0;
      p.landingTimer = 0;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      p.squashX = 0.82;
      p.squashY = 1.2;
      soundEngine.jump();
      this.spawnParticles(p.x + p.width / 2, p.y + p.height, '#e2e8f0', 4, 'square');
    }

    p.vy = Math.min(1050, p.vy + GRAVITY * dt);

    // Horizontal move & solid collision
    p.x += p.vx * dt;
    const leftBound = this.arenaLocked ? this.arenaLeftWall : 0;
    const rightBound = this.level.worldWidth - p.width;
    if (p.x < leftBound) p.x = leftBound;
    if (p.x > rightBound) p.x = rightBound;

    for (const box of this.boxes) {
      if (this.aabbOverlap(p.x, p.y, p.width, p.height, box.x, box.y, box.width, box.height)) {
        if (p.vx > 0) p.x = box.x - p.width;
        else if (p.vx < 0) p.x = box.x + box.width;
      }
    }

    // Vertical move & solid collision
    const wasOnGround = p.onGround;
    p.onGround = false;
    p.y += p.vy * dt;

    // Platform collisions
    for (const plat of this.level.platforms) {
      if (this.aabbOverlap(p.x, p.y, p.width, p.height, plat.x, plat.y, plat.width, plat.height)) {
        if (p.vy >= 0 && this.prevPlayerBottom <= plat.y + 18) {
          p.y = plat.y - p.height;
          if (!wasOnGround && p.vy > 220) {
            p.squashX = 1.14;
            p.squashY = 0.88;
            p.landingTimer = 0.11;
          }
          p.vy = 0;
          p.onGround = true;
        } else if (plat.height >= 80 && p.vy < 0) {
          // Solid ground sides
          if (p.x + p.width / 2 < plat.x + plat.width / 2) p.x = plat.x - p.width;
          else p.x = plat.x + plat.width;
        }
      }
    }

    // Box collisions (head bump OR landing on top triggers box!)
    for (const box of this.boxes) {
      if (this.aabbOverlap(p.x, p.y, p.width, p.height, box.x, box.y, box.width, box.height)) {
        if (p.vy < 0 && p.y + p.height > box.y + box.height - 16) {
          // Bumped from below with head!
          p.y = box.y + box.height;
          p.vy = 40;
          this.triggerBox(box);
        } else if (p.vy >= 0 && this.prevPlayerBottom <= box.y + 18) {
          // Jumped onto top of box!
          p.y = box.y - p.height;
          if (!wasOnGround && p.vy > 220) {
            p.landingTimer = 0.11;
          }
          p.vy = 0;
          p.onGround = true;
          if (!wasOnGround) {
            this.triggerBox(box);
          }
        }
      }
    }

    // Pitfall check
    if (p.y > 760) {
      this.killPlayer('Caiu no abismo!');
    }
  }

  private triggerBox(box: RenderableBox): void {
    box.bounceOffset = -10;
    if (box.kind === 'info') {
      const info = this.level.infoBoxes.find((i) => i.id === box.id);
      if (!info) return;
      soundEngine.openInfo();
      if (!this.readInfoIds.has(info.id)) {
        this.readInfoIds.add(info.id);
        this.score += 50;
        this.spawnFloatingText(box.x + 22, box.y - 10, '+50 Info C', '#38bdf8');
      }
      this.activeInfo = {
        title: info.title,
        summary: info.summary,
        code: info.code,
      };
      this.clearInputs();
      this.emitHud();
      return;
    }

    // Quest box
    if (box.used) {
      soundEngine.bumpBox();
      return;
    }

    const qbData = this.level.questBoxes.find((q) => q.id === box.id);
    const question =
      this.questBoxQuestionMap.get(box.id) ??
      this.level.questQuestions.find((q) => q.id === qbData?.questionId);
    if (!question) return;

    soundEngine.bumpBox();
    this.seenQuestionIds.add(question.id);
    this.activeQuestion = {
      source: 'quest_box',
      question,
      timeLimitSec: null,
      remainingSec: null,
      boxId: box.id,
    };
    this.clearInputs();
    this.emitHud();
  }

  private updateBoxes(dt: number): void {
    for (const box of this.boxes) {
      if (box.bounceOffset < 0) {
        box.bounceOffset = Math.min(0, box.bounceOffset + dt * 75);
      }
    }
  }

  private updateEnemies(dt: number): void {
    const p = this.player;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (e.squashTimer > 0) {
        e.squashTimer -= dt;
        if (e.squashTimer <= 0) {
          e.alive = false;
        }
        continue;
      }

      e.animTime += dt;
      const spec = this.level.enemies.find((s) => s.id === e.id);
      if (!spec) continue;

      let speedScale = 1;
      if (
        (e.archetype === 'overflow_beetle' || e.archetype === 'wild_pointer') &&
        Math.abs(p.x - e.x) < 220
      ) {
        speedScale = 1.4;
      }

      e.x += e.vx * speedScale * dt;
      if (e.x <= spec.minX) {
        e.x = spec.minX;
        e.vx = Math.abs(spec.speed);
      } else if (e.x + e.width >= spec.maxX) {
        e.x = spec.maxX - e.width;
        e.vx = -Math.abs(spec.speed);
      }

      // Hover / hop behavior
      if (e.archetype === 'neg_index_bat' || e.archetype === 'null_phantom') {
        e.y = spec.y + Math.sin(e.animTime * 3.5) * 18;
      } else if (e.archetype === 'syntax_bug' || e.archetype === 'dangling_imp') {
        const hop = Math.abs(Math.sin(e.animTime * 3.2)) * 18;
        e.y = spec.y - hop;
      }

      // Player vs Enemy collision
      if (this.aabbOverlap(p.x, p.y, p.width, p.height, e.x, e.y, e.width, e.height)) {
        const isStomp = p.vy > 0 && this.prevPlayerBottom <= e.y + e.height * 0.58;
        if (isStomp) {
          e.squashTimer = 0.16;
          p.vy = -540;
          p.squashX = 1.15;
          p.squashY = 0.85;
          this.score += 100;
          this.hitstopTimer = 0.045;
          this.shakeTimer = 0.12;
          this.shakeIntensity = 5;
          soundEngine.stompEnemy();
          this.spawnParticles(e.x + e.width / 2, e.y + e.height / 2, '#fbbf24', 10, 'square');
          this.spawnFloatingText(e.x + e.width / 2, e.y - 10, '+100', '#fde047');
          this.emitHud();
        } else {
          this.applyPlayerDamage(`Colidiu com ${e.name}!`);
        }
      }
    }
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    const cfg = this.level.boss;

    if (!b.active) {
      if (this.player.x >= this.level.arenaTriggerX) {
        b.active = true;
        b.phase = 'intro';
        this.arenaLocked = true;
        this.bossActionTimer = 1.4;
        soundEngine.playStageMusic(this.level.id, true);
        this.setBanner(`CHEFE: ${cfg.name} — ${cfg.subtitle}!`, 2.0);
        this.emitHud();
      }
      return;
    }

    b.animTime += dt;
    if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);

    if (b.phase === 'defeated') {
      this.bossActionTimer -= dt;
      if (Math.random() < 0.35) {
        this.spawnParticles(
          b.x + Math.random() * b.width,
          b.y + Math.random() * b.height,
          Math.random() > 0.5 ? '#fbbf24' : '#4ade80',
          3,
          'star'
        );
      }
      if (this.bossActionTimer <= 0) {
        this.halted = true;
        this.stagesClearedInRun.add(this.levelIndex);
        const stageSec = this.stageElapsedMs / 1000;
        const timeBonus = Math.max(0, Math.round((this.level.parTimeSec - stageSec) * 30));
        const clearBonus = 1000;
        this.score += clearBonus + timeBonus;
        this.lastStageBonus = {
          stageTitle: this.level.title,
          stageTimeMs: this.stageElapsedMs,
          timeBonus,
          clearBonus,
        };
        const snap = this.buildSnapshot();
        this.callbacks.onHudUpdate(snap);
        if (this.levelIndex + 1 >= LEVELS.length) {
          this.callbacks.onVictory(snap);
        } else {
          this.callbacks.onStageClear(snap);
        }
      }
      return;
    }

    if (b.phase === 'question' && !this.activeQuestion) {
      // Defensive safeguard: never allow boss to remain stuck in 'question' phase without a modal
      b.phase = 'recover';
      this.bossActionTimer = 1.0;
      return;
    }

    if (b.phase === 'intro' || b.phase === 'recover') {
      this.bossActionTimer -= dt;
      // Pace smoothly toward center-right of arena
      const targetX = (cfg.arenaMinX + cfg.arenaMaxX) / 2 + 80;
      if (Math.abs(b.x - targetX) > 10) {
        b.x += Math.sign(targetX - b.x) * 140 * dt;
      }
      if (this.bossActionTimer <= 0) {
        this.triggerBossQuestion();
      }
      return;
    }

    if (b.phase === 'vulnerable') {
      b.stunTimer -= dt;
      // Slow dizzy patrol so stomp feels fair and Mario-like
      b.x += b.facing * 65 * dt;
      if (b.x < cfg.arenaMinX + 40) {
        b.x = cfg.arenaMinX + 40;
        b.facing = 1;
      } else if (b.x + b.width > cfg.arenaMaxX - 40) {
        b.x = cfg.arenaMaxX - 40 - b.width;
        b.facing = -1;
      }

      // Check Mario head stomp on Boss!
      const p = this.player;
      if (this.aabbOverlap(p.x, p.y, p.width, p.height, b.x - 6, b.y - 6, b.width + 12, b.height)) {
        const isHeadStomp = p.vy > 0 && this.prevPlayerBottom <= b.y + b.height * 0.62;
        if (isHeadStomp) {
          b.hp -= 1;
          b.hitFlash = 0.35;
          p.vy = -610;
          p.squashX = 1.2;
          p.squashY = 0.8;
          this.score += 500;
          this.hitstopTimer = 0.075;
          this.shakeTimer = 0.3;
          this.shakeIntensity = 11;
          soundEngine.bossStomp();
          this.spawnParticles(b.x + b.width / 2, b.y + 12, '#fbbf24', 18, 'star');
          this.spawnFloatingText(b.x + b.width / 2, b.y - 16, '+500 STOMP!', '#4ade80');

          if (b.hp <= 0) {
            b.phase = 'defeated';
            this.bossActionTimer = 1.6;
            soundEngine.stopMusic();
            soundEngine.stageClear();
            this.setBanner(`${cfg.name} DERROTADO!`, 2.2);
          } else {
            b.phase = 'recover';
            this.bossActionTimer = 1.15;
            this.setBanner(`Acertou o salto! Faltam ${b.hp} golpes!`, 1.5);
          }
          this.emitHud();
          return;
        }
      }

      if (b.stunTimer <= 0) {
        b.phase = 'recover';
        this.bossActionTimer = 0.7;
        this.setBanner('O Boss se recuperou! Prepare-se para a próxima pergunta.', 1.5);
        this.emitHud();
      }
    }
  }

  private buildRotatedDeck(pool: readonly Question[]): Question[] {
    const unseen = pool.filter((q) => !this.seenQuestionIds.has(q.id));
    const seen = pool.filter((q) => this.seenQuestionIds.has(q.id));
    const ordered = [...shuffleArray(unseen), ...shuffleArray(seen)];
    return ordered.map(shuffleQuestionOptions);
  }

  private triggerBossQuestion(): void {
    if (this.bossQuestionPool.length === 0) {
      for (const q of this.level.boss.questions) {
        if (q.id !== this.lastBossQuestionId) {
          this.seenQuestionIds.delete(q.id);
        }
      }
      this.bossQuestionPool = this.buildRotatedDeck(this.level.boss.questions);
    }
    const question = this.bossQuestionPool.shift();
    if (!question) return;

    this.seenQuestionIds.add(question.id);
    this.lastBossQuestionId = question.id;
    this.boss.phase = 'question';
    this.activeQuestion = {
      source: 'boss',
      question,
      timeLimitSec: this.level.boss.questionTimeLimitSec,
      remainingSec: this.level.boss.questionTimeLimitSec,
    };
    this.clearInputs();
    this.emitHud();
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.vy += pt.gravity * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y += ft.vy * dt;
    }
  }

  private findNearbyWallSign(): WallSign | null {
    const px = this.player.x + this.player.width / 2;
    for (const sign of this.level.wallSigns) {
      const b = this.level.buildings[sign.buildingIndex];
      if (!b) continue;
      if (px >= b.x + 25 && px <= b.x + b.width - 10) {
        return sign;
      }
    }
    return null;
  }

  private aabbOverlap(
    ax: number,
    ay: number,
    aw: number,
    ah: number,
    bx: number,
    by: number,
    bw: number,
    bh: number
  ): boolean {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  public buildSnapshot(): HudSnapshot {
    const nearbySign = this.findNearbyWallSign();
    return {
      stageIndex: this.levelIndex,
      totalStages: LEVELS.length,
      stageTitle: this.level.title,
      stageTopic: this.level.topic,
      lives: this.lives,
      hasGlasses: this.hasGlasses,
      hasChip: this.hasChip,
      questStreak: this.questStreak,
      glassesTotal: this.glassesTotal,
      glassesTowardLife: this.glassesTowardLife,
      score: this.score,
      elapsedMs: this.elapsedMs,
      stageElapsedMs: this.stageElapsedMs,
      stagesClearedInRun: this.stagesClearedInRun.size,
      questionsCorrect: this.questionsCorrect,
      totalQuestions: this.totalQuestions,
      nearbySign,
      activeSignModal: this.activeSignModal,
      activeInfo: this.activeInfo,
      activeQuestion: this.activeQuestion ? { ...this.activeQuestion } : null,
      bossActive: this.boss.active && this.boss.phase !== 'defeated',
      bossName: this.level.boss.name,
      bossSubtitle: this.level.boss.subtitle,
      bossHp: this.boss.hp,
      bossMaxHp: this.boss.maxHp,
      bossVulnerable: this.boss.phase === 'vulnerable',
      bossStunRemainingSec: Math.max(0, this.boss.stunTimer),
      statusBanner: this.statusBanner,
      lastStageBonus: this.lastStageBonus,
    };
  }

  private emitHud(): void {
    this.callbacks.onHudUpdate(this.buildSnapshot());
  }

  private draw(ctx: CanvasRenderingContext2D): void {
    const shakeMag = this.shakeTimer > 0 ? this.shakeIntensity * (this.shakeTimer / 0.3) : 0;
    const shakeX = shakeMag > 0 ? (Math.random() - 0.5) * 2 * shakeMag : 0;
    const shakeY = shakeMag > 0 ? (Math.random() - 0.5) * 2 * shakeMag : 0;
    const nearbySign = this.findNearbyWallSign();

    renderGameScene(ctx, {
      level: this.level,
      cameraX: this.cameraX,
      shakeX,
      shakeY,
      worldTime: this.worldTime,
      player: this.player,
      boxes: this.boxes,
      enemies: this.enemies,
      boss: this.boss,
      particles: this.particles,
      floatingTexts: this.floatingTexts,
      arenaLocked: this.arenaLocked,
      arenaLeftWall: this.arenaLeftWall,
      nearbySignId: nearbySign?.id ?? null,
      isMobile: this.isMobile,
      viewportCssW: this.viewportCssW,
      viewportCssH: this.viewportCssH,
    });
  }
}
