export type GameState =
  | 'TITLE_MENU'
  | 'WORLD_MAP'
  | 'PLAYING'
  | 'PAUSED'
  | 'STAGE_CLEAR'
  | 'VICTORY'
  | 'GAME_OVER'
  | 'LEADERBOARD';

export interface Question {
  id: string;
  prompt: string;
  code?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface InfoBoxData {
  id: string;
  x: number;
  y: number;
  title: string;
  summary: string;
  code: string;
}

export interface QuestBoxData {
  id: string;
  x: number;
  y: number;
  questionId: string;
}

export interface WallSign {
  id: string;
  buildingIndex: number;
  title: string;
  wallSnippet: string;
  detail: string;
  code: string;
}

export interface BuildingProp {
  x: number;
  width: number;
  height: number;
  name: string;
  style: 'brick' | 'glass' | 'stone' | 'vault' | 'citadel';
  wallColor: string;
  trimColor: string;
  roofColor: string;
  windowColor: string;
}

export interface PlatformTile {
  x: number;
  y: number;
  width: number;
  height: number;
  kind: 'ground' | 'brick' | 'steel' | 'stone' | 'terminal';
}

export type EnemyArchetype =
  | 'syntax_bug'
  | 'garbage_slime'
  | 'infinite_orb'
  | 'dangling_imp'
  | 'overflow_beetle'
  | 'neg_index_bat'
  | 'leak_puddle'
  | 'null_phantom'
  | 'stack_golem'
  | 'wild_pointer';

export interface EnemySpawn {
  id: string;
  archetype: EnemyArchetype;
  name: string;
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
}

export type BossArchetype =
  | 'compiler_mech'
  | 'baron_while'
  | 'sentinel_array'
  | 'segfault_wraith'
  | 'rector_kernel';

export interface BossConfig {
  name: string;
  subtitle: string;
  archetype: BossArchetype;
  x: number;
  y: number;
  width: number;
  height: number;
  colorPrimary: string;
  colorAccent: string;
  arenaMinX: number;
  arenaMaxX: number;
  maxHits: number;
  questionTimeLimitSec: number;
  emblemText?: string;
  questions: Question[];
}

export interface LevelTheme {
  skyTop: string;
  skyBottom: string;
  horizonColor: string;
  groundTop: string;
  groundBody: string;
  accent: string;
  stars: boolean;
}

export interface LevelConfig {
  id: number;
  codeTag: string;
  title: string;
  topic: string;
  parTimeSec: number;
  worldWidth: number;
  arenaTriggerX: number;
  playerStartX: number;
  playerStartY: number;
  theme: LevelTheme;
  platforms: PlatformTile[];
  buildings: BuildingProp[];
  wallSigns: WallSign[];
  infoBoxes: InfoBoxData[];
  questBoxes: QuestBoxData[];
  questQuestions: Question[];
  enemies: EnemySpawn[];
  boss: BossConfig;
}

export interface ActiveQuestionModal {
  source: 'quest_box' | 'boss';
  question: Question;
  timeLimitSec: number | null;
  remainingSec: number | null;
  boxId?: string;
  resolvedFeedback?: {
    correct: boolean;
    explanation: string;
    unlockedChip?: boolean;
    questStreak?: number;
  };
}

export interface ActiveInfoModal {
  title: string;
  summary: string;
  code: string;
}

export interface HudSnapshot {
  stageIndex: number;
  totalStages: number;
  stageTitle: string;
  stageTopic: string;
  lives: number;
  hasGlasses: boolean;
  hasChip: boolean;
  questStreak: number;
  glassesTotal: number;
  glassesTowardLife: number;
  score: number;
  elapsedMs: number;
  stageElapsedMs: number;
  stagesClearedInRun: number;
  questionsCorrect: number;
  totalQuestions: number;
  nearbySign: WallSign | null;
  activeSignModal: WallSign | null;
  activeInfo: ActiveInfoModal | null;
  activeQuestion: ActiveQuestionModal | null;
  bossActive: boolean;
  bossName: string;
  bossSubtitle: string;
  bossHp: number;
  bossMaxHp: number;
  bossVulnerable: boolean;
  bossStunRemainingSec: number;
  statusBanner: string | null;
  lastStageBonus: {
    stageTitle: string;
    stageTimeMs: number;
    timeBonus: number;
    clearBonus: number;
  } | null;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  timeMs: number;
  stagesCleared: number;
  questionsCorrect: number;
  totalQuestions: number;
  glassesCollected: number;
  createdAt: string;
}
