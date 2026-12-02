import type {
  BuildingProp,
  EnemyArchetype,
  LevelConfig,
  PlatformTile,
  WallSign,
} from '../types/game';
import { playerSprites } from './playerSprites';

export interface RenderableBox {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  used: boolean;
  bounceOffset: number;
  kind: 'info' | 'quest';
}

export interface RenderableEnemy {
  id: string;
  archetype: EnemyArchetype;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  alive: boolean;
  squashTimer: number;
  animTime: number;
}

export interface RenderableBoss {
  active: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  phase: 'idle' | 'intro' | 'question' | 'vulnerable' | 'recover' | 'defeated';
  stunTimer: number;
  animTime: number;
  facing: number;
  hitFlash: number;
}

export interface RenderablePlayer {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  facing: number;
  onGround: boolean;
  hasGlasses: boolean;
  hasChip: boolean;
  invulnTimer: number;
  animTime: number;
  idleTime: number;
  landingTimer: number;
  squashX: number;
  squashY: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  kind: 'square' | 'glass' | 'star';
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface RenderSceneState {
  level: LevelConfig;
  cameraX: number;
  shakeX: number;
  shakeY: number;
  worldTime: number;
  player: RenderablePlayer;
  boxes: RenderableBox[];
  enemies: RenderableEnemy[];
  boss: RenderableBoss;
  particles: Particle[];
  floatingTexts: FloatingText[];
  arenaLocked: boolean;
  arenaLeftWall: number;
  nearbySignId: string | null;
  isMobile: boolean;
  viewportCssW: number;
  viewportCssH: number;
}

export interface CameraViewport {
  cssW: number;
  cssH: number;
  scale: number;
  worldW: number;
  worldH: number;
  offsetY: number;
}

export const LOGICAL_WIDTH = 1280;
export const LOGICAL_HEIGHT = 720;

export function computeCameraViewport(
  cssW: number,
  cssH: number,
  isMobile: boolean
): CameraViewport {
  const safeW = Math.max(240, cssW);
  const safeH = Math.max(200, cssH);
  const mobileLandscape = isMobile && safeW > safeH;

  // Larger, more accessible proportions tailored to desktop, portrait, and handheld landscape
  const targetWorldH = isMobile ? (mobileLandscape ? 465 : 535) : 570;
  const minWorldW = isMobile ? (mobileLandscape ? 580 : 500) : 940;

  const scale = Math.min(safeH / targetWorldH, safeW / minWorldW);
  const worldW = safeW / scale;
  const worldH = safeH / scale;
  const worldBottomY = isMobile ? (mobileLandscape ? 635 : 645) : 665;
  const offsetY = safeH - worldBottomY * scale;

  return { cssW: safeW, cssH: safeH, scale, worldW, worldH, offsetY };
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  level: LevelConfig,
  cameraX: number,
  time: number,
  vp: CameraViewport
): void {
  const { theme } = level;
  const skyGrad = ctx.createLinearGradient(0, 0, 0, vp.cssH);
  skyGrad.addColorStop(0, theme.skyTop);
  skyGrad.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, vp.cssW, vp.cssH);

  ctx.save();
  ctx.translate(0, vp.offsetY);
  ctx.scale(vp.scale, vp.scale);

  const spanW = Math.max(LOGICAL_WIDTH, vp.worldW);

  if (theme.stars) {
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 197 + 50 - cameraX * 0.08) % spanW + spanW) % spanW;
      const sy = -180 + ((i * 89 + 30) % 520);
      const twinkle = 0.45 + 0.55 * Math.sin(time * 2.5 + i);
      ctx.fillStyle = `rgba(255, 255, 255, ${twinkle.toFixed(2)})`;
      ctx.fillRect(sx, sy, i % 3 === 0 ? 3 : 2, i % 3 === 0 ? 3 : 2);
    }
  } else {
    // Soft clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    for (let i = 0; i < 7; i++) {
      const cx =
        ((i * 320 + 80 - cameraX * 0.12) % (spanW + 240) + (spanW + 240)) %
          (spanW + 240) -
        120;
      const cy = 120 + (i % 3) * 58;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.arc(cx + 32, cy - 10, 42, 0, Math.PI * 2);
      ctx.arc(cx + 68, cy, 32, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Distant campus skyline silhouettes
  ctx.fillStyle = theme.horizonColor;
  const parallaxX = -(cameraX * 0.22);
  const skylineCount = Math.ceil(spanW / 240) + 4;
  for (let i = -1; i < skylineCount; i++) {
    const bx = parallaxX + i * 240;
    const bh = 120 + ((i * 53) % 90);
    ctx.fillRect(bx, 600 - bh, 180, bh);
    ctx.fillRect(bx + 30, 600 - bh - 26, 60, 26);
  }

  ctx.restore();
}

function drawBuildingAndSign(
  ctx: CanvasRenderingContext2D,
  b: BuildingProp,
  sign: WallSign | undefined,
  isNearby: boolean,
  isMobile: boolean
): void {
  const by = 600 - b.height;

  // Main building facade
  ctx.fillStyle = b.wallColor;
  ctx.fillRect(b.x, by, b.width, b.height);

  // Subtle architectural lines
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let row = by + 26; row < 590; row += 28) {
    ctx.fillRect(b.x, row, b.width, 2);
  }

  // Roof & cornice
  ctx.fillStyle = b.roofColor;
  ctx.fillRect(b.x - 10, by - 18, b.width + 20, 22);
  ctx.fillStyle = b.trimColor;
  ctx.fillRect(b.x - 4, by + 4, b.width + 8, 6);

  // Building name banner on upper facade
  ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
  roundRectPath(ctx, b.x + 18, by + 18, b.width - 36, 28, 4);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(b.name, b.x + b.width / 2, by + 37, b.width - 48);

  // Windows row
  const winCount = 4;
  const winW = 28;
  const winH = 36;
  const spacing = (b.width - 40 - winCount * winW) / (winCount - 1);
  for (let i = 0; i < winCount; i++) {
    const wx = b.x + 20 + i * (winW + spacing);
    const wy = by + 60;
    ctx.fillStyle = b.windowColor;
    ctx.fillRect(wx, wy, winW, winH);
    ctx.strokeStyle = b.roofColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(wx, wy, winW, winH);
    ctx.beginPath();
    ctx.moveTo(wx + winW / 2, wy);
    ctx.lineTo(wx + winW / 2, wy + winH);
    ctx.moveTo(wx, wy + winH / 2);
    ctx.lineTo(wx + winW, wy + winH / 2);
    ctx.stroke();
  }

  // Door on the far left of the building
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(b.x + 18, 534, 34, 66);
  ctx.strokeStyle = b.trimColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x + 18, 534, 34, 66);

  // Mounted Wall Sign (Placa na parede do imóvel)
  if (sign) {
    const sx = b.x + 64;
    const sw = b.width - 78;
    const padX = 12;
    const maxTextW = sw - padX * 2;

    const titleFont = '700 11px "Plus Jakarta Sans", sans-serif';
    const codeFont = '700 11.5px "JetBrains Mono", monospace';

    ctx.font = titleFont;
    const titleLines = wrapTextLines(ctx, sign.title, maxTextW);

    ctx.font = codeFont;
    const codeLines = wrapTextLines(ctx, sign.wallSnippet, maxTextW);

    const titleLineH = 14;
    const codeLineH = 15;
    const sh = Math.max(
      70,
      14 +
        titleLines.length * titleLineH +
        5 +
        codeLines.length * codeLineH +
        (isMobile ? 16 : 0) +
        10
    );
    const sy = 582 - sh;

    // Wall bracket shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRectPath(ctx, sx + 3, sy + 4, sw, sh, 6);
    ctx.fill();

    // Plaque board (dark chalkboard / slate)
    ctx.fillStyle = isNearby ? '#0f172a' : '#162032';
    roundRectPath(ctx, sx, sy, sw, sh, 6);
    ctx.fill();

    ctx.strokeStyle = isNearby ? '#fbbf24' : '#94a3b8';
    ctx.lineWidth = isNearby ? 3 : 2;
    roundRectPath(ctx, sx, sy, sw, sh, 6);
    ctx.stroke();

    // Corner rivets
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(sx + 5, sy + 5, 4, 4);
    ctx.fillRect(sx + sw - 9, sy + 5, 4, 4);

    // Clip text inside plaque bounds as a strict safeguard
    ctx.save();
    roundRectPath(ctx, sx + 2, sy + 2, sw - 4, sh - 4, 5);
    ctx.clip();

    ctx.textAlign = 'left';
    let cursorY = sy + 22;

    // Title without "PLACA:" prefix, wrapped cleanly
    ctx.fillStyle = '#fbbf24';
    ctx.font = titleFont;
    for (const line of titleLines) {
      ctx.fillText(line, sx + padX, cursorY);
      cursorY += titleLineH;
    }

    cursorY += 4;

    // Monospace C snippet wrapped cleanly across lines
    ctx.fillStyle = '#67e8f9';
    ctx.font = codeFont;
    for (const line of codeLines) {
      ctx.fillText(line, sx + padX, cursorY);
      cursorY += codeLineH;
    }

    if (isMobile) {
      ctx.fillStyle = isNearby ? '#fde68a' : '#cbd5e1';
      ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Toque na placa para ler', sx + padX, sy + sh - 10);
    }

    ctx.restore();
  }
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  const pushWrappedToken = (token: string) => {
    let chunk = '';
    for (const ch of token) {
      const next = chunk + ch;
      if (chunk.length > 0 && ctx.measureText(next).width > maxWidth) {
        lines.push(chunk);
        chunk = ch;
      } else {
        chunk = next;
      }
    }
    if (chunk) {
      currentLine = chunk;
    }
  };

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = '';
      }
      if (ctx.measureText(word).width <= maxWidth) {
        currentLine = word;
      } else {
        pushWrappedToken(word);
      }
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines.length > 0 ? lines : [''];
}

function drawPlatform(
  ctx: CanvasRenderingContext2D,
  p: PlatformTile,
  level: LevelConfig
): void {
  if (p.height >= 80) {
    // Ground segment extended downward so taller viewports never expose gaps below dirt
    const visualH = Math.max(p.height, 260);
    ctx.fillStyle = level.theme.groundBody;
    ctx.fillRect(p.x, p.y + 14, p.width, visualH - 14);

    ctx.fillStyle = level.theme.groundTop;
    ctx.fillRect(p.x, p.y, p.width, 16);

    // Subtle tile mortar details
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = p.x; x < p.x + p.width; x += 48) {
      ctx.fillRect(x, p.y + 16, 2, visualH - 16);
    }
  } else {
    // Floating platform
    const bg =
      p.kind === 'steel'
        ? '#475569'
        : p.kind === 'terminal'
        ? '#312e81'
        : p.kind === 'stone'
        ? '#57534e'
        : '#9a3412';
    const top =
      p.kind === 'steel'
        ? '#94a3b8'
        : p.kind === 'terminal'
        ? '#818cf8'
        : p.kind === 'stone'
        ? '#a8a29e'
        : '#fb923c';

    ctx.fillStyle = bg;
    roundRectPath(ctx, p.x, p.y, p.width, p.height, 4);
    ctx.fill();

    ctx.fillStyle = top;
    ctx.fillRect(p.x + 2, p.y, p.width - 4, 6);

    ctx.strokeStyle = 'rgba(15,23,42,0.75)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, p.x, p.y, p.width, p.height, 4);
    ctx.stroke();

    // Brick seams
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (let x = p.x + 32; x < p.x + p.width - 8; x += 32) {
      ctx.fillRect(x, p.y + 6, 2, p.height - 6);
    }
  }
}

function drawBox(ctx: CanvasRenderingContext2D, box: RenderableBox, time: number): void {
  const by = box.y + box.bounceOffset;
  const pulse = box.used ? 0 : Math.sin(time * 5) * 1.5;

  if (box.kind === 'quest') {
    ctx.fillStyle = box.used ? '#475569' : '#d97706';
    roundRectPath(ctx, box.x, by + pulse, box.width, box.height, 6);
    ctx.fill();

    ctx.strokeStyle = box.used ? '#1e293b' : '#fef08a';
    ctx.lineWidth = 3;
    roundRectPath(ctx, box.x, by + pulse, box.width, box.height, 6);
    ctx.stroke();

    // Inner bevel
    ctx.fillStyle = box.used ? '#334155' : '#f59e0b';
    ctx.fillRect(box.x + 5, by + pulse + 5, box.width - 10, box.height - 10);

    ctx.fillStyle = box.used ? '#94a3b8' : '#ffffff';
    ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(box.used ? '✓' : '?', box.x + box.width / 2, by + pulse + 30);
  } else {
    // Info box [i]
    ctx.fillStyle = box.used ? '#1e3a5f' : '#0284c7';
    roundRectPath(ctx, box.x, by, box.width, box.height, 6);
    ctx.fill();

    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, box.x, by, box.width, box.height, 6);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 20px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('i', box.x + box.width / 2, by + 29);
  }
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: RenderableEnemy): void {
  if (!e.alive) return;

  ctx.save();
  const cx = e.x + e.width / 2;
  const bottomY = e.y + e.height;
  ctx.translate(cx, bottomY);

  if (e.squashTimer > 0) {
    ctx.scale(1.35, 0.35);
  } else {
    const bob = Math.sin(e.animTime * 8) * 2;
    ctx.translate(0, bob);
  }

  const w = e.width;
  const h = e.height;

  switch (e.archetype) {
    case 'syntax_bug': {
      // Hopping semicolon bug
      ctx.fillStyle = '#dc2626';
      roundRectPath(ctx, -w / 2, -h, w, h - 6, 10);
      ctx.fill();
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(';', 0, -h / 2 + 6);
      // Angry eyes
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-10, -h + 8, 5, 5);
      ctx.fillRect(5, -h + 8, 5, 5);
      break;
    }
    case 'garbage_slime': {
      ctx.fillStyle = '#65a30d';
      roundRectPath(ctx, -w / 2, -h + 6, w, h - 6, 14);
      ctx.fill();
      ctx.fillStyle = '#bef264';
      ctx.fillRect(-10, -h + 14, 6, 6);
      ctx.fillRect(4, -h + 14, 6, 6);
      ctx.fillStyle = '#1a2e05';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('???', 0, -8);
      break;
    }
    case 'infinite_orb': {
      ctx.fillStyle = '#0891b2';
      ctx.beginPath();
      ctx.arc(0, -h / 2, w / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#cffafe';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('∞', 0, -h / 2 + 6);
      break;
    }
    case 'dangling_imp': {
      ctx.fillStyle = '#e11d48';
      roundRectPath(ctx, -w / 2, -h, w, h, 8);
      ctx.fill();
      // Horns
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(-w / 2 + 4, -h - 6, 6, 8);
      ctx.fillRect(w / 2 - 10, -h - 6, 6, 8);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('else', 0, -h / 2 + 5);
      break;
    }
    case 'overflow_beetle': {
      ctx.fillStyle = '#ea580c';
      roundRectPath(ctx, -w / 2, -h + 4, w, h - 4, 12);
      ctx.fill();
      ctx.fillStyle = '#431407';
      ctx.fillRect(-w / 2 + 4, -12, w - 8, 6);
      ctx.fillStyle = '#fef3c7';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('v[N]', 0, -h / 2 + 2);
      break;
    }
    case 'neg_index_bat': {
      // Wings
      const flap = Math.sin(e.animTime * 16) * 8;
      ctx.fillStyle = '#7c3aed';
      ctx.beginPath();
      ctx.moveTo(0, -h / 2);
      ctx.lineTo(-w / 2 - 10, -h / 2 - 8 + flap);
      ctx.lineTo(-w / 2 + 4, -h / 2 + 8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -h / 2);
      ctx.lineTo(w / 2 + 10, -h / 2 - 8 + flap);
      ctx.lineTo(w / 2 - 4, -h / 2 + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4c1d95';
      ctx.beginPath();
      ctx.arc(0, -h / 2, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('-1', 0, -h / 2 + 4);
      break;
    }
    case 'leak_puddle': {
      ctx.fillStyle = '#4f46e5';
      roundRectPath(ctx, -w / 2, -h + 10, w, h - 10, 10);
      ctx.fill();
      ctx.fillStyle = '#a5b4fc';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('LEAK', 0, -10);
      break;
    }
    case 'null_phantom': {
      ctx.fillStyle = 'rgba(129, 140, 248, 0.9)';
      roundRectPath(ctx, -w / 2, -h, w, h - 4, 14);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('NULL', 0, -h / 2 + 4);
      break;
    }
    case 'stack_golem': {
      ctx.fillStyle = '#991b1b';
      roundRectPath(ctx, -w / 2, -h, w, h, 6);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('STACK', 0, -h / 2 + 4);
      break;
    }
    case 'wild_pointer': {
      ctx.fillStyle = '#be185d';
      roundRectPath(ctx, -w / 2, -h, w, h, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('*p!', 0, -h / 2 + 5);
      break;
    }
  }

  ctx.restore();
}

function drawBoss(
  ctx: CanvasRenderingContext2D,
  boss: RenderableBoss,
  level: LevelConfig
): void {
  if (!boss.active || boss.phase === 'defeated') return;

  const { boss: cfg } = level;
  ctx.save();
  const cx = boss.x + boss.width / 2;
  const cy = boss.y + boss.height;
  ctx.translate(cx, cy);

  const bob =
    boss.phase === 'vulnerable'
      ? Math.sin(boss.animTime * 16) * 2
      : Math.sin(boss.animTime * 4) * 4;
  ctx.translate(0, bob);

  if (boss.hitFlash > 0) {
    ctx.globalAlpha = 0.55;
  }

  const w = boss.width;
  const h = boss.height;

  // Boss chassis
  ctx.fillStyle = cfg.colorPrimary;
  roundRectPath(ctx, -w / 2, -h, w, h, 14);
  ctx.fill();

  ctx.strokeStyle = boss.phase === 'vulnerable' ? '#22c55e' : cfg.colorAccent;
  ctx.lineWidth = 4;
  roundRectPath(ctx, -w / 2, -h, w, h, 14);
  ctx.stroke();

  // Boss visor / screen
  ctx.fillStyle = '#0f172a';
  roundRectPath(ctx, -w / 2 + 12, -h + 18, w - 24, 34, 6);
  ctx.fill();

  if (boss.phase === 'vulnerable') {
    // Dizzy X eyes
    ctx.fillStyle = '#4ade80';
    ctx.font = '800 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('X   X', 0, -h + 41);

    // Spinning stars & stomp arrow above head!
    for (let s = 0; s < 3; s++) {
      const ang = boss.animTime * 5 + (s * Math.PI * 2) / 3;
      const sx = Math.cos(ang) * 30;
      const sy = -h - 20 + Math.sin(ang) * 7;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pulsing STOMP indicator
    const arrowBob = Math.sin(boss.animTime * 10) * 5;
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.moveTo(0, -h - 32 + arrowBob);
    ctx.lineTo(-12, -h - 48 + arrowBob);
    ctx.lineTo(12, -h - 48 + arrowBob);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#bbf7d0';
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PULE NA CABEÇA!', 0, -h - 56 + arrowBob);
  } else {
    // Fierce glowing eyes
    ctx.fillStyle = cfg.colorAccent;
    ctx.fillRect(-20, -h + 29, 12, 10);
    ctx.fillRect(8, -h + 29, 12, 10);
  }

  // Boss emblem text on chest
  const badgeText =
    cfg.emblemText ??
    (cfg.archetype === 'compiler_mech'
      ? 'gcc'
      : cfg.archetype === 'baron_while'
      ? 'scanf(&)'
      : cfg.archetype === 'sentinel_array'
      ? '== vs ='
      : cfg.archetype === 'segfault_wraith'
      ? 'switch'
      : 'frete()');
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 14px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(badgeText, 0, -24);

  ctx.restore();
}

function drawFloatingChip(
  ctx: CanvasRenderingContext2D,
  pose: 'front' | 'right' | 'left',
  anchor: { x: number; y: number; w: number; h: number },
  worldTime: number
): void {
  const floatY = Math.sin(worldTime * 4.2) * 2.8;
  const cx = anchor.x + anchor.w / 2;
  const cy = anchor.y + anchor.h / 2 + floatY;
  const pulseAlpha = 0.22 + 0.12 * Math.sin(worldTime * 5.5);

  ctx.save();
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 16);
  glow.addColorStop(0, `rgba(34, 211, 238, ${pulseAlpha.toFixed(2)})`);
  glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.fill();

  const chipImg = playerSprites.getChipSprite(pose);
  if (chipImg) {
    ctx.drawImage(chipImg, anchor.x, anchor.y + floatY, anchor.w, anchor.h);
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2;
    roundRectPath(ctx, cx - 6, cy - 8, 12, 16, 3);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawNerdPlayer(
  ctx: CanvasRenderingContext2D,
  p: RenderablePlayer,
  worldTime: number
): void {
  if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 18) % 2 === 0) {
    return;
  }

  const selection = playerSprites.selectSprite({
    vx: p.vx,
    onGround: p.onGround,
    facing: p.facing,
    animTime: p.animTime,
    idleTime: p.idleTime,
    landingTimer: p.landingTimer,
  });

  ctx.save();
  const cx = p.x + p.width / 2;
  const bottomY = p.y + p.height;
  ctx.translate(cx, bottomY);

  if (selection.img) {
    const s = selection.scale;
    ctx.scale(p.squashX * s, p.squashY * s);

    // Floating Neon Microchip behind the character near the head
    if (p.hasChip) {
      drawFloatingChip(ctx, selection.pose, selection.chipAnchor, worldTime);
    }

    // 204x280 sprite rendered cleanly at 56x77 logical px (normalized per pose), feet grounded on platform
    const drawW = 56;
    const drawH = 77;
    ctx.drawImage(selection.img, -drawW / 2, -drawH + 3, drawW, drawH);

    // VR Goggles shield overlay aligned per sprite pose
    if (p.hasGlasses) {
      const vrImg = playerSprites.getVrGoggles(selection.pose);
      const { x: gX, y: gY, w: gW, h: gH } = selection.vrAnchor;
      if (vrImg) {
        ctx.drawImage(vrImg, gX, gY, gW, gH);
      } else {
        // Fallback VR visor if image still decoding
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.4;
        ctx.fillStyle = '#06b6d4';
        roundRectPath(ctx, gX + gW * 0.18, gY + gH * 0.25, gW * 0.64, gH * 0.48, 3);
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore();
    return;
  }

  // Fallback vector nerd if sprite is still decoding
  ctx.scale(p.facing * p.squashX, p.squashY);
  const running = p.onGround && Math.abs(p.vx) > 20;
  const stride = running ? Math.sin(p.animTime * 16) * 6 : 0;

  ctx.fillStyle = '#b45309';
  roundRectPath(ctx, -18, -36, 10, 22, 3);
  ctx.fill();
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(-9 + stride, -14, 7, 14);
  ctx.fillRect(2 - stride, -14, 7, 14);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-10 + stride, -4, 9, 4);
  ctx.fillRect(1 - stride, -4, 9, 4);
  ctx.fillStyle = '#2563eb';
  roundRectPath(ctx, -12, -36, 24, 23, 5);
  ctx.fill();
  ctx.fillStyle = '#fed7aa';
  roundRectPath(ctx, -12, -53, 24, 19, 6);
  ctx.fill();
  ctx.fillStyle = '#292524';
  roundRectPath(ctx, -13, -57, 26, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(4, -46, 4, 5);

  ctx.restore();
}

export function renderGameScene(
  ctx: CanvasRenderingContext2D,
  scene: RenderSceneState
): void {
  const { level, cameraX, shakeX, shakeY, worldTime, isMobile, viewportCssW, viewportCssH } =
    scene;
  const vp = computeCameraViewport(viewportCssW, viewportCssH, isMobile);

  ctx.save();
  ctx.clearRect(0, 0, vp.cssW, vp.cssH);

  drawBackground(ctx, level, cameraX, worldTime, vp);

  ctx.translate(0, vp.offsetY);
  ctx.scale(vp.scale, vp.scale);
  ctx.translate(-cameraX + shakeX, shakeY);

  // Buildings & wall signs
  for (let i = 0; i < level.buildings.length; i++) {
    const b = level.buildings[i];
    const sign = level.wallSigns.find((s) => s.buildingIndex === i);
    drawBuildingAndSign(ctx, b, sign, sign?.id === scene.nearbySignId, scene.isMobile);
  }

  // Boss Arena gate marker if locked
  if (scene.arenaLocked) {
    ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
    ctx.fillRect(scene.arenaLeftWall - 6, 360, 6, 240);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(scene.arenaLeftWall - 4, 360, 4, 240);
  }

  // Platforms
  for (const p of level.platforms) {
    drawPlatform(ctx, p, level);
  }

  // Info & Quest Boxes
  for (const box of scene.boxes) {
    drawBox(ctx, box, worldTime);
  }

  // Enemies
  for (const e of scene.enemies) {
    drawEnemy(ctx, e);
  }

  // Boss
  drawBoss(ctx, scene.boss, level);

  // Nerd Player
  drawNerdPlayer(ctx, scene.player, worldTime);

  // Particles
  for (const pt of scene.particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    if (pt.kind === 'glass') {
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.life * 10);
      ctx.fillRect(-pt.size / 2, -2, pt.size, 4);
    } else {
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.restore();
  }

  // Floating Texts
  for (const ft of scene.floatingTexts) {
    const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '800 15px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();
}
