export type PlayerPoseCategory = 'front' | 'right' | 'left';

export interface VrAnchor {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SelectedPlayerSprite {
  img: HTMLImageElement | null;
  pose: PlayerPoseCategory;
  crouching: boolean;
  jumping: boolean;
  scale: number;
  vrAnchor: VrAnchor;
  chipAnchor: VrAnchor;
}

const SPRITE_PATHS = {
  frontIdle: '/assets/aistudio/01_parado_frente_idle_1470d16c.png',
  frontWalk1: '/assets/aistudio/02_andando_frente_01_0fa6dd2e.png',
  frontWalk2: '/assets/aistudio/03_andando_frente_02_c33f14e7.png',

  rightIdle: '/assets/aistudio/09_parado_direita_idle_9df98359.png',
  rightWalk1: '/assets/aistudio/10_andando_direita_01_ff1440db.png',
  rightWalk2: '/assets/aistudio/11_andando_direita_02_d7b38cff.png',
  rightWalk3: '/assets/aistudio/12_andando_direita_03_524cfec6.png',
  rightWalk4: '/assets/aistudio/13_andando_direita_04_d9cf4f39.png',
  rightCrouch: '/assets/aistudio/14_agachado_impulso_direita_38303c87.png',
  rightJump: '/assets/aistudio/15_pulando_direita_01_d8590c58.png',

  leftIdle: '/assets/aistudio/17_parado_esquerda_idle_524d16e9.png',
  leftWalk1: '/assets/aistudio/18_andando_esquerda_01_084e2251.png',
  leftWalk2: '/assets/aistudio/19_andando_esquerda_02_48dced36.png',
  leftWalk3: '/assets/aistudio/20_andando_esquerda_03_2fa8ec7c.png',
  leftWalk4: '/assets/aistudio/21_andando_esquerda_04_6d44c428.png',
  leftCrouch: '/assets/aistudio/22_agachado_impulso_esquerda_4de85008.png',
  leftJump: '/assets/aistudio/23_pulando_esquerda_01_7002a52c.png',

  vrFront: '/assets/aistudio/01_goggles_vr_frente_27726740.png',
  vrLeft: '/assets/aistudio/02_goggles_vr_esquerda_763ad55c.png',
  vrRight: '/assets/aistudio/03_goggles_vr_direita_ccecd52a.png',

  chipFront: '/assets/aistudio/04_microchip_neon_frente_a7f602c5.png',
  chipLeft: '/assets/aistudio/05_microchip_neon_esquerda_7655a6d8.png',
  chipRight: '/assets/aistudio/06_microchip_neon_direita_b4460a17.png',
} as const;

type SpriteKey = keyof typeof SPRITE_PATHS;
type CharacterSpriteKey = Exclude<
  SpriteKey,
  'vrFront' | 'vrLeft' | 'vrRight' | 'chipFront' | 'chipLeft' | 'chipRight'
>;

// Anchors calibrated against measured eye centers & head widths in 56x77 logical sprite space
const VR_ANCHORS: Record<CharacterSpriteKey, VrAnchor> = {
  frontIdle: { x: -14.5, y: -52.6, w: 29.5, h: 21.3 },
  frontWalk1: { x: -13.6, y: -52.3, w: 29.5, h: 21.3 },
  frontWalk2: { x: -13.8, y: -51.7, w: 29.5, h: 21.3 },

  rightIdle: { x: -19.3, y: -57.7, w: 37.5, h: 27.1 },
  rightWalk1: { x: -17.9, y: -56.9, w: 37.5, h: 27.1 },
  rightWalk2: { x: -17.4, y: -56.7, w: 37.5, h: 27.1 },
  rightWalk3: { x: -17.5, y: -57.2, w: 37.5, h: 27.1 },
  rightWalk4: { x: -17.4, y: -57.2, w: 37.5, h: 27.1 },
  rightCrouch: { x: -14.4, y: -48.4, w: 37.5, h: 27.1 },
  rightJump: { x: -19.3, y: -52.2, w: 37.5, h: 27.1 },

  leftIdle: { x: -16.4, y: -60.7, w: 36.5, h: 26.4 },
  leftWalk1: { x: -19.5, y: -60.2, w: 36.5, h: 26.4 },
  leftWalk2: { x: -18.8, y: -60.2, w: 36.5, h: 26.4 },
  leftWalk3: { x: -20.1, y: -60.2, w: 36.5, h: 26.4 },
  leftWalk4: { x: -17.8, y: -59.4, w: 36.5, h: 26.4 },
  leftCrouch: { x: -20.1, y: -51.4, w: 36.5, h: 26.4 },
  leftJump: { x: -20.2, y: -50.6, w: 36.5, h: 26.4 },
};

// Floating microchip positioned behind the character near the head
const CHIP_ANCHORS: Record<CharacterSpriteKey, VrAnchor> = {
  frontIdle: { x: 8, y: -71, w: 24, h: 17.4 },
  frontWalk1: { x: 9, y: -70.5, w: 24, h: 17.4 },
  frontWalk2: { x: 8.5, y: -70, w: 24, h: 17.4 },

  rightIdle: { x: -34, y: -71, w: 27, h: 19.5 },
  rightWalk1: { x: -33, y: -70, w: 27, h: 19.5 },
  rightWalk2: { x: -32, y: -70, w: 27, h: 19.5 },
  rightWalk3: { x: -32.5, y: -70.5, w: 27, h: 19.5 },
  rightWalk4: { x: -32, y: -70.5, w: 27, h: 19.5 },
  rightCrouch: { x: -29.5, y: -61.5, w: 27, h: 19.5 },
  rightJump: { x: -35, y: -65.5, w: 27, h: 19.5 },

  leftIdle: { x: 7, y: -74, w: 27, h: 19.5 },
  leftWalk1: { x: 4, y: -73.5, w: 27, h: 19.5 },
  leftWalk2: { x: 4.5, y: -73.5, w: 27, h: 19.5 },
  leftWalk3: { x: 3.5, y: -73.5, w: 27, h: 19.5 },
  leftWalk4: { x: 5.5, y: -72.5, w: 27, h: 19.5 },
  leftCrouch: { x: 2.5, y: -64, w: 27, h: 19.5 },
  leftJump: { x: 6, y: -64, w: 27, h: 19.5 },
};

// Normalize visual character height (204x280 assets; left-facing poses are ~8% taller inside canvas)
const SPRITE_SCALES: Record<CharacterSpriteKey, number> = {
  frontIdle: 1,
  frontWalk1: 1,
  frontWalk2: 1,

  rightIdle: 1,
  rightWalk1: 1,
  rightWalk2: 1,
  rightWalk3: 1,
  rightWalk4: 1,
  rightCrouch: 1,
  rightJump: 1,

  leftIdle: 247 / 266,
  leftWalk1: 241 / 260,
  leftWalk2: 241 / 260,
  leftWalk3: 242 / 259,
  leftWalk4: 242 / 257,
  leftCrouch: 211 / 229,
  leftJump: 221 / 222,
};

class PlayerSpriteSheet {
  private cache = new Map<SpriteKey, HTMLImageElement>();
  private initialized = false;

  public preload(): void {
    if (this.initialized || typeof Image === 'undefined') return;
    this.initialized = true;
    (Object.keys(SPRITE_PATHS) as SpriteKey[]).forEach((key) => {
      const img = new Image();
      img.src = SPRITE_PATHS[key];
      this.cache.set(key, img);
    });
  }

  private getReadyImage(key: SpriteKey): HTMLImageElement | null {
    this.preload();
    const img = this.cache.get(key);
    if (img && img.complete && img.naturalWidth > 0) {
      return img;
    }
    return null;
  }

  public getVrGoggles(pose: PlayerPoseCategory): HTMLImageElement | null {
    const key: SpriteKey =
      pose === 'front' ? 'vrFront' : pose === 'left' ? 'vrLeft' : 'vrRight';
    return this.getReadyImage(key);
  }

  public getChipSprite(pose: PlayerPoseCategory): HTMLImageElement | null {
    const key: SpriteKey =
      pose === 'front' ? 'chipFront' : pose === 'left' ? 'chipLeft' : 'chipRight';
    return this.getReadyImage(key);
  }

  public selectSprite(params: {
    vx: number;
    onGround: boolean;
    facing: number;
    animTime: number;
    idleTime: number;
    landingTimer: number;
  }): SelectedPlayerSprite {
    const { vx, onGround, facing, animTime, idleTime, landingTimer } = params;
    const isRight = facing >= 0;

    if (!onGround) {
      const key = isRight ? 'rightJump' : 'leftJump';
      return {
        img: this.getReadyImage(key),
        pose: isRight ? 'right' : 'left',
        crouching: false,
        jumping: true,
        scale: SPRITE_SCALES[key],
        vrAnchor: VR_ANCHORS[key],
        chipAnchor: CHIP_ANCHORS[key],
      };
    }

    if (landingTimer > 0) {
      const key = isRight ? 'rightCrouch' : 'leftCrouch';
      return {
        img: this.getReadyImage(key),
        pose: isRight ? 'right' : 'left',
        crouching: true,
        jumping: false,
        scale: SPRITE_SCALES[key],
        vrAnchor: VR_ANCHORS[key],
        chipAnchor: CHIP_ANCHORS[key],
      };
    }

    if (Math.abs(vx) > 15) {
      const frame = Math.floor(animTime * 11) % 4;
      const rightKeys = ['rightWalk1', 'rightWalk2', 'rightWalk3', 'rightWalk4'] as const;
      const leftKeys = ['leftWalk1', 'leftWalk2', 'leftWalk3', 'leftWalk4'] as const;
      const key = isRight ? rightKeys[frame] : leftKeys[frame];
      return {
        img: this.getReadyImage(key),
        pose: isRight ? 'right' : 'left',
        crouching: false,
        jumping: false,
        scale: SPRITE_SCALES[key],
        vrAnchor: VR_ANCHORS[key],
        chipAnchor: CHIP_ANCHORS[key],
      };
    }

    // Turn toward camera after resting > 2.2s (or at stage start)
    if (idleTime >= 2.2) {
      const cycle = idleTime % 4.0;
      let key: 'frontIdle' | 'frontWalk1' | 'frontWalk2' = 'frontIdle';
      if (cycle > 3.2 && cycle <= 3.55) {
        key = 'frontWalk1';
      } else if (cycle > 3.55 && cycle <= 3.9) {
        key = 'frontWalk2';
      }
      return {
        img: this.getReadyImage(key),
        pose: 'front',
        crouching: false,
        jumping: false,
        scale: SPRITE_SCALES[key],
        vrAnchor: VR_ANCHORS[key],
        chipAnchor: CHIP_ANCHORS[key],
      };
    }

    const key = isRight ? 'rightIdle' : 'leftIdle';
    return {
      img: this.getReadyImage(key),
      pose: isRight ? 'right' : 'left',
      crouching: false,
      jumping: false,
      scale: SPRITE_SCALES[key],
      vrAnchor: VR_ANCHORS[key],
      chipAnchor: CHIP_ANCHORS[key],
    };
  }
}

export const playerSprites = new PlayerSpriteSheet();
