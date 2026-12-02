import process from 'node:process';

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

const LEADERBOARD_HASH_KEY = 'cquest:leaderboard:entries:v1';

function getUpstashConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim() ||
    '';
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim() ||
    '';

  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

async function runRedisCommand<T = unknown>(
  config: { url: string; token: string },
  command: (string | number)[]
): Promise<T> {
  const res = await fetch(config.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Upstash HTTP ${res.status}`);
  }

  const data = (await res.json()) as { result?: T; error?: string };
  if (data.error) {
    throw new Error(data.error);
  }
  return data.result as T;
}

function sortEntries(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.timeMs - b.timeMs;
  });
}

async function fetchAllEntries(config: { url: string; token: string }): Promise<LeaderboardEntry[]> {
  const raw = await runRedisCommand<string[] | Record<string, string> | null>(config, [
    'HGETALL',
    LEADERBOARD_HASH_KEY,
  ]);

  if (!raw) return [];

  const values: string[] = [];
  if (Array.isArray(raw)) {
    for (let i = 1; i < raw.length; i += 2) {
      if (typeof raw[i] === 'string') values.push(raw[i]);
    }
  } else if (typeof raw === 'object') {
    for (const v of Object.values(raw)) {
      if (typeof v === 'string') values.push(v);
    }
  }

  const parsed: LeaderboardEntry[] = [];
  for (const item of values) {
    try {
      const obj = JSON.parse(item) as LeaderboardEntry;
      if (obj && typeof obj.id === 'string' && typeof obj.playerName === 'string') {
        parsed.push(obj);
      }
    } catch {
      // Ignore malformed entry
    }
  }

  return sortEntries(parsed);
}

export async function GET(): Promise<Response> {
  const config = getUpstashConfig();
  if (!config) {
    return Response.json(
      {
        error:
          'Placar global aguardando conexão com Upstash Redis na Vercel (Storage → Marketplace).',
        missingConfig: true,
      },
      { status: 503 }
    );
  }

  try {
    const entries = (await fetchAllEntries(config)).slice(0, 50);
    return Response.json({ entries }, { status: 200 });
  } catch (err) {
    console.error('Upstash GET leaderboard error:', err);
    return Response.json(
      { error: 'Não foi possível carregar o placar global.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const config = getUpstashConfig();
  if (!config) {
    return Response.json(
      {
        error:
          'Placar global aguardando conexão com Upstash Redis na Vercel (Storage → Marketplace).',
        missingConfig: true,
      },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: 'Payload JSON inválido.' }, { status: 400 });
  }

  const rawName = typeof body.playerName === 'string' ? body.playerName.trim() : '';
  const sanitizedName = rawName.replace(/[<>]/g, '').slice(0, 24);

  if (sanitizedName.length < 2) {
    return Response.json(
      { error: 'Informe um nome com pelo menos 2 caracteres.' },
      { status: 400 }
    );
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
    stagesCleared > 5
  ) {
    return Response.json({ error: 'Dados de pontuação inválidos.' }, { status: 400 });
  }

  const newEntry: LeaderboardEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    playerName: sanitizedName,
    score: Math.round(score),
    timeMs: Math.round(timeMs),
    stagesCleared: Math.round(stagesCleared),
    questionsCorrect: Number.isFinite(questionsCorrect)
      ? Math.max(0, Math.round(questionsCorrect))
      : 0,
    totalQuestions: Number.isFinite(totalQuestions)
      ? Math.max(0, Math.round(totalQuestions))
      : 0,
    glassesCollected: Number.isFinite(glassesCollected)
      ? Math.max(0, Math.round(glassesCollected))
      : 0,
    createdAt: new Date().toISOString(),
  };

  try {
    await runRedisCommand(config, [
      'HSET',
      LEADERBOARD_HASH_KEY,
      newEntry.id,
      JSON.stringify(newEntry),
    ]);

    const sorted = await fetchAllEntries(config);
    if (sorted.length > 100) {
      const toRemove = sorted.slice(100).map((entry) => entry.id);
      if (toRemove.length > 0) {
        await runRedisCommand(config, ['HDEL', LEADERBOARD_HASH_KEY, ...toRemove]);
      }
    }

    const top100 = sorted.slice(0, 100);
    const rank = top100.findIndex((e) => e.id === newEntry.id) + 1;

    return Response.json(
      {
        entry: newEntry,
        rank: rank > 0 ? rank : null,
        entries: top100.slice(0, 50),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Upstash POST leaderboard error:', err);
    return Response.json(
      { error: 'Falha ao salvar pontuação no placar global.' },
      { status: 500 }
    );
  }
}
