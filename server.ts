import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

const DATA_DIR = path.resolve(__dirname, 'data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');

function ensureDataFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(LEADERBOARD_FILE)) {
    fs.writeFileSync(LEADERBOARD_FILE, JSON.stringify([], null, 2), 'utf8');
  }
}

function readEntries(): LeaderboardEntry[] {
  try {
    ensureDataFile();
    const raw = fs.readFileSync(LEADERBOARD_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as LeaderboardEntry[];
  } catch {
    return [];
  }
}

function writeEntries(entries: LeaderboardEntry[]): void {
  ensureDataFile();
  fs.writeFileSync(LEADERBOARD_FILE, JSON.stringify(entries, null, 2), 'utf8');
}

function sortEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.timeMs - b.timeMs;
  });
}

async function startServer(): Promise<void> {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/leaderboard', (_req: Request, res: Response) => {
    const entries = sortEntries(readEntries()).slice(0, 50);
    res.json({ entries });
  });

  app.post('/api/leaderboard', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const rawName = typeof body.playerName === 'string' ? body.playerName.trim() : '';
    const sanitizedName = rawName.replace(/[<>]/g, '').slice(0, 24);

    if (sanitizedName.length < 2) {
      res.status(400).json({ error: 'Informe um nome com pelo menos 2 caracteres.' });
      return;
    }

    const score = Number(body.score);
    const timeMs = Number(body.timeMs);
    const stagesCleared = Number(body.stagesCleared);
    const questionsCorrect = Number(body.questionsCorrect);
    const totalQuestions = Number(body.totalQuestions);
    const glassesCollected = Number(body.glassesCollected);

    if (
      !Number.isFinite(score) ||
      score < 0 ||
      score > 250000 ||
      !Number.isFinite(timeMs) ||
      timeMs < 1000 ||
      timeMs > 7200000 ||
      !Number.isFinite(stagesCleared) ||
      stagesCleared < 0 ||
      stagesCleared > 8
    ) {
      res.status(400).json({ error: 'Dados de pontuação inválidos.' });
      return;
    }

    const newEntry: LeaderboardEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      playerName: sanitizedName,
      score: Math.round(score),
      timeMs: Math.round(timeMs),
      stagesCleared: Math.round(stagesCleared),
      questionsCorrect: Number.isFinite(questionsCorrect) ? Math.max(0, Math.round(questionsCorrect)) : 0,
      totalQuestions: Number.isFinite(totalQuestions) ? Math.max(0, Math.round(totalQuestions)) : 0,
      glassesCollected: Number.isFinite(glassesCollected) ? Math.max(0, Math.round(glassesCollected)) : 0,
      createdAt: new Date().toISOString(),
    };

    const current = readEntries();
    current.push(newEntry);
    const sorted = sortEntries(current).slice(0, 100);
    writeEntries(sorted);

    const rank = sorted.findIndex((e) => e.id === newEntry.id) + 1;
    res.status(201).json({
      entry: newEntry,
      rank: rank > 0 ? rank : null,
      entries: sorted.slice(0, 50),
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`C-Adventure server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
