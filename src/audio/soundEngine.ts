interface StageMusicTrack {
  stepMs: number;
  melodyWave: OscillatorType;
  bassWave: OscillatorType;
  melody: number[]; // 0 = rest, >0 = Hz
  bass: number[]; // 0 = rest, >0 = Hz
  arp: number[]; // 0 = rest, >0 = Hz
}

// MIDI note helper for clean musical composition
function m(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 5 distinct looping campus environment tracks (32-step patterns)
const STAGE_TRACKS: Record<number, StageMusicTrack> = {
  // Stage 1: Campus de Entrada — Bright, bouncy C-major morning courtyard
  1: {
    stepMs: 135,
    melodyWave: 'square',
    bassWave: 'triangle',
    melody: [
      m(72), 0, m(76), 0, m(79), 0, m(76), 0,
      m(77), m(79), m(81), 0, m(79), 0, 0, 0,
      m(74), 0, m(77), 0, m(81), 0, m(79), 0,
      m(76), 0, m(74), 0, m(72), 0, 0, 0,
    ],
    bass: [
      m(48), 0, m(55), 0, m(48), 0, m(55), 0,
      m(53), 0, m(48), 0, m(55), 0, m(52), 0,
      m(50), 0, m(55), 0, m(50), 0, m(55), 0,
      m(55), 0, m(50), 0, m(48), 0, m(55), 0,
    ],
    arp: [
      m(60), 0, m(64), 0, m(67), 0, m(64), 0,
      m(65), 0, m(69), 0, m(67), 0, m(64), 0,
      m(62), 0, m(65), 0, m(69), 0, m(67), 0,
      m(64), 0, m(62), 0, m(60), 0, 0, 0,
    ],
  },
  // Stage 2: Laboratório de Controle — Crisp 16-step synth-lab Dorian groove
  2: {
    stepMs: 120,
    melodyWave: 'square',
    bassWave: 'sawtooth',
    melody: [
      m(69), 0, m(72), m(74), m(76), 0, m(74), 0,
      m(72), 0, m(71), 0, m(69), 0, m(67), 0,
      m(69), 0, m(72), m(74), m(79), 0, m(76), 0,
      m(74), m(72), m(71), 0, m(69), 0, 0, 0,
    ],
    bass: [
      m(45), m(45), 0, m(45), m(48), 0, m(50), 0,
      m(45), m(45), 0, m(45), m(43), 0, m(40), 0,
      m(45), m(45), 0, m(45), m(50), 0, m(52), 0,
      m(43), 0, m(47), 0, m(45), 0, m(48), 0,
    ],
    arp: [
      m(57), m(60), m(64), m(60), m(57), m(60), m(64), m(60),
      m(55), m(59), m(62), m(59), m(55), m(59), m(62), m(59),
      m(57), m(60), m(64), m(60), m(57), m(62), m(64), m(62),
      m(55), m(59), m(62), m(59), m(57), 0, m(64), 0,
    ],
  },
  // Stage 3: Torre da Modularização — Warm sunset observatory Lydian flow
  3: {
    stepMs: 142,
    melodyWave: 'triangle',
    bassWave: 'triangle',
    melody: [
      m(77), 0, m(81), 0, m(84), 0, m(83), 0,
      m(81), 0, m(79), 0, m(77), 0, 0, 0,
      m(74), 0, m(77), 0, m(81), 0, m(79), 0,
      m(77), 0, m(76), 0, m(77), 0, 0, 0,
    ],
    bass: [
      m(41), 0, m(48), 0, m(53), 0, m(48), 0,
      m(43), 0, m(50), 0, m(55), 0, m(50), 0,
      m(45), 0, m(52), 0, m(57), 0, m(52), 0,
      m(48), 0, m(43), 0, m(41), 0, m(48), 0,
    ],
    arp: [
      m(65), m(69), m(72), m(69), m(65), m(69), m(72), m(69),
      m(67), m(71), m(74), m(71), m(67), m(71), m(74), m(71),
      m(69), m(72), m(76), m(72), m(69), m(72), m(76), m(72),
      m(67), m(72), m(76), m(72), m(65), 0, m(72), 0,
    ],
  },
  // Stage 4: Catacumbas da Memória — Mysterious subterranean server vault
  4: {
    stepMs: 130,
    melodyWave: 'sine',
    bassWave: 'triangle',
    melody: [
      m(64), 0, m(65), 0, m(69), 0, m(68), 0,
      m(64), 0, m(62), 0, m(60), 0, 0, 0,
      m(64), 0, m(69), 0, m(72), 0, m(71), 0,
      m(69), 0, m(68), 0, m(64), 0, 0, 0,
    ],
    bass: [
      m(40), 0, m(40), m(47), m(40), 0, m(45), 0,
      m(40), 0, m(40), m(47), m(43), 0, m(41), 0,
      m(40), 0, m(40), m(47), m(45), 0, m(43), 0,
      m(41), 0, m(40), 0, m(40), 0, m(47), 0,
    ],
    arp: [
      m(52), 0, m(59), 0, m(60), 0, m(59), 0,
      m(52), 0, m(57), 0, m(55), 0, m(53), 0,
      m(52), 0, m(60), 0, m(64), 0, m(62), 0,
      m(60), 0, m(59), 0, m(52), 0, 0, 0,
    ],
  },
  // Stage 5: Reitoria Final — Heroic driving final citadel march
  5: {
    stepMs: 112,
    melodyWave: 'square',
    bassWave: 'sawtooth',
    melody: [
      m(74), 0, m(77), 0, m(81), 0, m(86), 0,
      m(85), 0, m(81), 0, m(79), 0, m(77), 0,
      m(76), 0, m(79), 0, m(82), 0, m(81), 0,
      m(77), 0, m(76), 0, m(74), 0, 0, 0,
    ],
    bass: [
      m(38), m(50), m(38), m(50), m(38), m(50), m(38), m(50),
      m(45), m(57), m(45), m(57), m(43), m(55), m(41), m(53),
      m(40), m(52), m(40), m(52), m(46), m(58), m(45), m(57),
      m(41), m(53), m(40), m(52), m(38), m(50), m(45), 0,
    ],
    arp: [
      m(62), m(65), m(69), m(65), m(62), m(65), m(69), m(65),
      m(61), m(64), m(69), m(64), m(62), m(67), m(70), m(67),
      m(64), m(67), m(70), m(67), m(65), m(69), m(74), m(69),
      m(64), m(69), m(73), m(69), m(62), 0, m(69), 0,
    ],
  },
  // Stage 6: Central de Caracteres — Crisp electronic E-minor groove
  6: {
    stepMs: 122,
    melodyWave: 'triangle',
    bassWave: 'sawtooth',
    melody: [
      m(76), 0, m(79), 0, m(83), 0, m(81), 0,
      m(79), 0, m(76), 0, m(74), 0, 0, 0,
      m(72), 0, m(76), 0, m(79), 0, m(78), 0,
      m(76), 0, m(74), 0, m(76), 0, 0, 0,
    ],
    bass: [
      m(40), m(40), 0, m(47), m(40), 0, m(43), 0,
      m(40), m(40), 0, m(47), m(45), 0, m(43), 0,
      m(48), 0, m(52), 0, m(47), 0, m(43), 0,
      m(45), 0, m(47), 0, m(40), 0, m(47), 0,
    ],
    arp: [
      m(64), m(67), m(71), m(67), m(64), m(67), m(71), m(67),
      m(60), m(64), m(67), m(64), m(62), m(66), m(69), m(66),
      m(64), m(67), m(71), m(67), m(62), m(67), m(71), m(67),
      m(60), m(64), m(69), m(64), m(64), 0, m(71), 0,
    ],
  },
  // Stage 7: Usina de Depuração — Urgent F#-minor debugging pulse
  7: {
    stepMs: 115,
    melodyWave: 'square',
    bassWave: 'triangle',
    melody: [
      m(78), 0, m(81), m(83), m(85), 0, m(83), 0,
      m(81), 0, m(78), 0, m(76), 0, 0, 0,
      m(74), 0, m(78), 0, m(81), 0, m(80), 0,
      m(78), 0, m(76), 0, m(78), 0, 0, 0,
    ],
    bass: [
      m(42), m(54), m(42), m(54), m(45), m(57), m(44), m(56),
      m(42), m(54), m(42), m(54), m(40), m(52), m(38), m(50),
      m(38), m(50), m(42), m(54), m(45), m(57), m(44), m(56),
      m(42), m(54), m(40), m(52), m(42), 0, m(49), 0,
    ],
    arp: [
      m(66), m(69), m(73), m(69), m(66), m(69), m(73), m(69),
      m(64), m(68), m(71), m(68), m(62), m(66), m(69), m(66),
      m(62), m(66), m(69), m(66), m(64), m(68), m(73), m(68),
      m(66), m(69), m(73), m(69), m(66), 0, m(73), 0,
    ],
  },
  // Stage 8: Reitoria: Teste de Mesa & Prova Final — Epic fast-paced finale
  8: {
    stepMs: 106,
    melodyWave: 'square',
    bassWave: 'sawtooth',
    melody: [
      m(76), 0, m(79), 0, m(83), 0, m(88), 0,
      m(86), 0, m(83), 0, m(81), 0, m(79), 0,
      m(77), 0, m(81), 0, m(84), 0, m(83), 0,
      m(79), 0, m(78), 0, m(76), 0, 0, 0,
    ],
    bass: [
      m(40), m(52), m(40), m(52), m(40), m(52), m(40), m(52),
      m(47), m(59), m(47), m(59), m(45), m(57), m(43), m(55),
      m(41), m(53), m(41), m(53), m(48), m(60), m(47), m(59),
      m(43), m(55), m(42), m(54), m(40), m(52), m(47), 0,
    ],
    arp: [
      m(64), m(67), m(71), m(67), m(64), m(67), m(71), m(67),
      m(62), m(66), m(71), m(66), m(64), m(69), m(72), m(69),
      m(65), m(69), m(72), m(69), m(67), m(71), m(76), m(71),
      m(66), m(71), m(75), m(71), m(64), 0, m(71), 0,
    ],
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  // BGM state
  private bgmGain: GainNode | null = null;
  private bgmTimer: number | null = null;
  private currentStageId: number | null = null;
  private bossMode = false;
  private musicPaused = false;
  private bgmStep = 0;
  private nextNoteTime = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (!this.bgmGain && this.ctx) {
      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.042;
      this.bgmGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && this.currentStageId !== null && !this.musicPaused && this.bgmTimer === null) {
      this.startScheduler();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopScheduler();
      if (this.bgmGain && this.ctx) {
        this.bgmGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      }
    } else {
      const ctx = this.ensureContext();
      if (ctx && this.bgmGain) {
        this.bgmGain.gain.setValueAtTime(
          this.musicPaused ? 0.0001 : 0.042,
          ctx.currentTime
        );
      }
      if (this.currentStageId !== null && !this.musicPaused) {
        this.startScheduler();
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playStageMusic(stageId: number, bossActive = false): void {
    const stageChanged = this.currentStageId !== stageId;
    const bossChanged = this.bossMode !== bossActive;
    this.currentStageId = stageId;
    this.bossMode = bossActive;

    if (stageChanged) {
      this.bgmStep = 0;
    }

    if (this.muted || this.musicPaused) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.bgmGain) {
      this.bgmGain.gain.setValueAtTime(0.042, ctx.currentTime);
    }

    if (stageChanged || bossChanged || this.bgmTimer === null) {
      this.nextNoteTime = ctx.currentTime + 0.05;
      this.startScheduler();
    }
  }

  public setMusicPaused(paused: boolean): void {
    this.musicPaused = paused;
    if (paused) {
      this.stopScheduler();
      if (this.bgmGain && this.ctx) {
        this.bgmGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      }
    } else if (!this.muted && this.currentStageId !== null) {
      const ctx = this.ensureContext();
      if (ctx && this.bgmGain) {
        this.bgmGain.gain.setValueAtTime(0.042, ctx.currentTime);
        this.nextNoteTime = ctx.currentTime + 0.05;
        this.startScheduler();
      }
    }
  }

  public stopMusic(): void {
    this.currentStageId = null;
    this.bossMode = false;
    this.stopScheduler();
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    }
  }

  private startScheduler(): void {
    if (typeof window === 'undefined') return;
    if (this.bgmTimer !== null) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.nextNoteTime < ctx.currentTime) {
      this.nextNoteTime = ctx.currentTime + 0.04;
    }
    this.bgmTimer = window.setInterval(() => this.scheduleBgmNotes(), 60);
  }

  private stopScheduler(): void {
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private scheduleBgmNotes(): void {
    if (this.muted || this.musicPaused || this.currentStageId === null) return;
    const ctx = this.ctx;
    const bus = this.bgmGain;
    if (!ctx || !bus || ctx.state !== 'running') return;

    const track = STAGE_TRACKS[this.currentStageId] ?? STAGE_TRACKS[1];
    const stepSec = (track.stepMs * (this.bossMode ? 0.84 : 1)) / 1000;
    const lookahead = 0.22;

    while (this.nextNoteTime < ctx.currentTime + lookahead) {
      const idx = this.bgmStep % track.melody.length;
      const melFreq = track.melody[idx];
      const bassFreq = track.bass[idx];
      const arpFreq = track.arp[idx];

      if (melFreq > 0) {
        this.scheduleBgmVoice(
          ctx,
          bus,
          melFreq * (this.bossMode ? 1.05946 : 1),
          this.nextNoteTime,
          stepSec * 0.88,
          track.melodyWave,
          0.45
        );
      }

      if (bassFreq > 0) {
        this.scheduleBgmVoice(
          ctx,
          bus,
          bassFreq,
          this.nextNoteTime,
          stepSec * 0.85,
          track.bassWave,
          0.52
        );
      }

      if (arpFreq > 0) {
        this.scheduleBgmVoice(
          ctx,
          bus,
          arpFreq,
          this.nextNoteTime,
          stepSec * 0.65,
          'triangle',
          0.26
        );
      }

      this.nextNoteTime += stepSec;
      this.bgmStep = (this.bgmStep + 1) % track.melody.length;
    }
  }

  private scheduleBgmVoice(
    ctx: AudioContext,
    bus: GainNode,
    freq: number,
    startTime: number,
    durationSec: number,
    type: OscillatorType,
    relativeGain: number
  ): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(relativeGain, startTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(g);
    g.connect(bus);

    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.015);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = 'square',
    gainPeak = 0.08,
    delaySec = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public jump(): void {
    this.playTone(260, 560, 0.14, 'square', 0.06);
  }

  public stompEnemy(): void {
    this.playTone(340, 140, 0.07, 'triangle', 0.12);
    this.playTone(460, 690, 0.1, 'square', 0.06, 0.05);
  }

  public bumpBox(): void {
    this.playTone(220, 320, 0.08, 'triangle', 0.09);
  }

  public openInfo(): void {
    this.playTone(440, 554, 0.09, 'sine', 0.08);
    this.playTone(659, 659, 0.11, 'sine', 0.06, 0.06);
  }

  public correctGlasses(): void {
    this.playTone(523.25, 523.25, 0.09, 'square', 0.06, 0);
    this.playTone(659.25, 659.25, 0.09, 'square', 0.06, 0.08);
    this.playTone(783.99, 783.99, 0.09, 'square', 0.06, 0.16);
    this.playTone(1046.5, 1046.5, 0.18, 'square', 0.07, 0.24);
  }

  public extraLife(): void {
    const notes = [330, 392, 659, 523, 587, 784];
    notes.forEach((n, i) => {
      this.playTone(n, n, 0.1, 'square', 0.07, i * 0.085);
    });
  }

  public wrongAnswer(): void {
    this.playTone(220, 160, 0.14, 'sawtooth', 0.08, 0);
    this.playTone(150, 110, 0.2, 'sawtooth', 0.08, 0.12);
  }

  public glassesBreak(): void {
    this.playTone(880, 320, 0.12, 'sawtooth', 0.09, 0);
    this.playTone(620, 180, 0.16, 'square', 0.08, 0.07);
    this.playTone(140, 75, 0.22, 'triangle', 0.12, 0.12);
  }

  public chipEquipped(): void {
    const notes = [587.33, 783.99, 987.77, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.03, 0.11, 'triangle', 0.08, i * 0.07);
    });
  }

  public chipBreak(): void {
    this.playTone(1120, 420, 0.1, 'square', 0.07, 0);
    this.playTone(760, 210, 0.15, 'sawtooth', 0.08, 0.06);
  }

  public loseLife(): void {
    const notes = [440, 392, 349, 261.6];
    notes.forEach((n, i) => {
      this.playTone(n, n * 0.94, 0.16, 'square', 0.07, i * 0.13);
    });
  }

  public bossStunned(): void {
    this.playTone(420, 880, 0.14, 'square', 0.07, 0);
    this.playTone(740, 980, 0.18, 'triangle', 0.09, 0.1);
  }

  public bossStomp(): void {
    this.playTone(180, 65, 0.16, 'sawtooth', 0.13, 0);
    this.playTone(523, 784, 0.14, 'square', 0.08, 0.07);
  }

  public stageClear(): void {
    const notes = [392, 523.25, 659.25, 783.99, 659.25, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, n, i === notes.length - 1 ? 0.35 : 0.11, 'square', 0.07, i * 0.1);
    });
  }
}

export const soundEngine = new SoundEngine();
