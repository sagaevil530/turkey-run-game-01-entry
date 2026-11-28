// Turkey Run — the simulation: the turkey, the farmer, the obstacles, the corn,
// the distance to freedom. Everything moves in fixed steps; rendering only draws.
import { VIEW, GROUND_Y, STEP, GOAL_METERS, PIXELS_PER_METER, TURKEY, RUN, STAGES, KIND, POINTS } from './config.js';
import { makeRandom, randomInt, randomPick } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

const KNIFE_SWING = 115;
const KNIFE_BASE = 430;

/** The hitbox an obstacle or collectible occupies, in screen space. */
function obstacleBox(item, time) {
  switch (item.kind) {
    case KIND.FENCE: return { x: item.x, y: GROUND_Y - 78, w: 30, h: 78 };
    case KIND.HAY: return { x: item.x, y: GROUND_Y - 58, w: 76, h: 58 };
    case KIND.PUMPKIN: return { x: item.x, y: GROUND_Y - 56, w: 56, h: 56 };
    case KIND.PUDDLE: return { x: item.x, y: GROUND_Y - 14, w: 130, h: 14 };
    case KIND.KNIFE: {
      const bottom = KNIFE_BASE + Math.sin(time * 2.6 + item.phase) * KNIFE_SWING;
      return { x: item.x - 14, y: 150, w: 28, h: bottom - 150, bottom };
    }
    case KIND.OVEN: return { x: item.x, y: GROUND_Y - 120, w: 130, h: 120 };
    case KIND.POT: return { x: item.x - 22, y: 500, w: 44, h: 46 };
    default: return { x: item.x, y: item.y, w: 30, h: 30 };
  }
}

function flameHeight(item, time) {
  return Math.max(0, Math.sin(time * 2.2 + item.phase)) * 60;
}

function makeDecor(random) {
  const clouds = [];
  for (let i = 0; i < 9; i += 1) {
    clouds.push({ x: random() * 2400, y: 40 + random() * 140, s: 0.6 + random() * 0.9 });
  }
  const trees = [];
  for (let i = 0; i < 14; i += 1) {
    trees.push({ x: i * 260 + random() * 120, h: 90 + random() * 80, gold: random() > 0.5 });
  }
  const leaves = [];
  for (let i = 0; i < 26; i += 1) {
    leaves.push({ x: random() * VIEW.width, y: random() * 420, s: 4 + random() * 5, drift: 12 + random() * 26 });
  }
  return { clouds, trees, leaves };
}

export function makeWorld(seed) {
  const world = {
    state: null,
    reset(nextSeed) {
      const random = makeRandom(nextSeed);
      this.state = {
        seed: nextSeed,
        random,
        time: 0,
        scroll: 0,
        distance: 0,
        score: 0,
        lives: RUN.startLives,
        speed: RUN.baseSpeed,
        turkeyY: GROUND_Y,
        turkeyVy: 0,
        grounded: true,
        sliding: false,
        slideLeft: 0,
        runPhase: 0,
        stumbleTimer: 0,
        invulnTimer: 0,
        slowTimer: 0,
        dashTimer: 0,
        dashCooldown: 0,
        farmerGap: 0.12,
        stage: 0,
        stageFlash: 0,
        obstacles: [],
        pickups: [],
        particles: [],
        decor: makeDecor(random),
        spawnIn: 420,
        gameOver: null,
        cause: '',
        best: 0,
      };
      return this.state;
    },
    stageOf(distance) {
      for (let i = STAGES.length - 1; i >= 0; i -= 1) {
        if (distance >= STAGES[i].from) return i;
      }
      return 0;
    },
    spawnPattern() {
      const s = this.state;
      const stage = s.stage;
      const r = s.random;
      const at = VIEW.width + 60;
      const roll = r();
      if (stage === 0) {
        if (roll < 0.3) this.addObstacle(KIND.FENCE, at);
        else if (roll < 0.55) this.addObstacle(KIND.HAY, at);
        else if (roll < 0.75) this.addObstacle(KIND.PUMPKIN, at);
        else this.addObstacle(KIND.PUDDLE, at);
        if (r() < 0.6) this.addCornArc(at + 40);
      } else if (stage === 1) {
        if (roll < 0.22) this.addObstacle(KIND.FENCE, at);
        else if (roll < 0.4) this.addObstacle(KIND.HAY, at);
        else if (roll < 0.58) this.addObstacle(KIND.PUMPKIN, at);
        else if (roll < 0.74) this.addObstacle(KIND.KNIFE, at);
        else if (roll < 0.88) this.addObstacle(KIND.PUDDLE, at);
        else { this.addObstacle(KIND.FENCE, at); this.addObstacle(KIND.HAY, at + Math.max(420, s.speed * 1.15)); }
        if (r() < 0.65) this.addCornArc(at + 40);
      } else {
        if (roll < 0.2) this.addObstacle(KIND.OVEN, at);
        else if (roll < 0.38) this.addObstacle(KIND.KNIFE, at);
        else if (roll < 0.54) this.addObstacle(KIND.POT, at);
        else if (roll < 0.72) this.addObstacle(KIND.PUMPKIN, at);
        else if (roll < 0.88) this.addObstacle(KIND.FENCE, at);
        else { this.addObstacle(KIND.OVEN, at); this.addObstacle(KIND.POT, at + Math.max(420, s.speed * 1.15)); }
        if (r() < 0.7) this.addCornArc(at + 40);
      }
      if (r() < 0.08) this.addPickup(KIND.GOLD_CORN, at + 200, GROUND_Y - 130);
      if (r() < 0.1) this.addPickup(KIND.PIE, at + 260, GROUND_Y - 60);
      s.spawnIn = s.speed * 1.3 + r() * 220;
    },
    addObstacle(kind, x) {
      this.state.obstacles.push({ kind, x, phase: this.state.random() * Math.PI * 2, active: true, splashed: false });
    },
    addPickup(kind, x, y) {
      this.state.pickups.push({ kind, x, y, active: true, bob: this.state.random() * Math.PI * 2 });
    },
    addCornArc(x) {
      const s = this.state;
      for (let i = 0; i < 4; i += 1) {
        const y = GROUND_Y - 90 - Math.sin((i / 3) * Math.PI) * 110;
        s.pickups.push({ kind: KIND.CORN, x: x + i * 44, y, active: true, bob: i });
      }
    },
    burst(x, y, color, count, power) {
      const s = this.state;
      for (let i = 0; i < count; i += 1) {
        s.particles.push({
          x, y,
          vx: (s.random() - 0.5) * power,
          vy: -s.random() * power * 0.8,
          life: 0.6 + s.random() * 0.5,
          age: 0,
          color,
          size: 3 + s.random() * 5,
        });
      }
    },
    turkeyBox() {
      const s = this.state;
      if (s.sliding) return { x: TURKEY.x, y: GROUND_Y - TURKEY.slideHeight, w: TURKEY.slideWidth, h: TURKEY.slideHeight };
      return { x: TURKEY.x, y: s.turkeyY - TURKEY.height, w: TURKEY.width, h: TURKEY.height };
    },
    overlaps(a, b) {
      return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    },
    hitObstacle(item) {
      const s = this.state;
      if (s.invulnTimer > 0) return;
      s.lives -= 1;
      s.invulnTimer = RUN.invulnerableTime;
      s.stumbleTimer = RUN.stumbleTime;
      s.farmerGap = Math.min(0.95, s.farmerGap + 0.3);
      this.burst(TURKEY.x + 30, s.turkeyY - 40, '#c98a3f', 14, 260);
      item.active = false;
      if (s.lives <= 0) {
        s.gameOver = 'caught';
        s.cause = 'The farmer caught you — Thanksgiving dinner is served.';
      }
    },
    /** Advance the run one fixed step. `act` is { jump, slide }. Returns event names. */
    step(dt, act) {
      const s = this.state;
      const events = [];
      if (s.gameOver) return events;
      s.time += dt;

      // Speed grows with distance; a stumble or a puddle slows the turkey down.
      let speed = Math.min(RUN.maxSpeed, RUN.baseSpeed + s.distance * RUN.speedPerMeter);
      if (s.stumbleTimer > 0) speed *= RUN.stumbleSlow;
      if (s.slowTimer > 0) speed *= 0.55;
      if (act.dash && s.dashCooldown <= 0) {
        s.dashTimer = 0.5;
        s.dashCooldown = 2.2;
        events.push('dash');
      }
      if (s.dashTimer > 0) {
        speed *= 1.6;
        s.dashTimer -= dt;
      }
      if (s.dashCooldown > 0) s.dashCooldown -= dt;
      s.speed = speed;
      s.distance += (speed * dt) / PIXELS_PER_METER;
      s.score += (speed * dt) / PIXELS_PER_METER;
      s.scroll += speed * dt;
      s.runPhase += dt * (6 + speed / 90);

      // Stage changes as the turkey runs from the farmyard into the kitchen.
      const stage = this.stageOf(s.distance);
      if (stage !== s.stage) {
        s.stage = stage;
        s.stageFlash = 2.4;
        events.push('stage');
      }
      if (s.stageFlash > 0) s.stageFlash -= dt;
      if (s.stumbleTimer > 0) s.stumbleTimer -= dt;
      if (s.invulnTimer > 0) s.invulnTimer -= dt;
      if (s.slowTimer > 0) s.slowTimer -= dt;
      s.farmerGap += (0.12 - s.farmerGap) * dt * 0.12;

      // The turkey: jump, slide, fall, land.
      if (act.jump && s.grounded) {
        s.turkeyVy = TURKEY.jumpVelocity;
        s.grounded = false;
        s.sliding = false;
        events.push('jump');
      }
      if (act.slide && s.grounded) {
        if (!s.sliding) events.push('slide');
        s.sliding = true;
        s.slideLeft = 0.9;
      }
      if (s.sliding) {
        s.slideLeft -= dt;
        if (s.slideLeft <= 0 || !s.grounded) s.sliding = false;
      }
      if (!s.grounded) {
        s.turkeyVy = Math.min(TURKEY.maxFall, s.turkeyVy + TURKEY.gravity * dt);
        s.turkeyY += s.turkeyVy * dt;
        if (s.turkeyY >= GROUND_Y) {
          s.turkeyY = GROUND_Y;
          s.turkeyVy = 0;
          s.grounded = true;
        }
      }

      // Spawn the next pattern once the last one has scrolled in.
      s.spawnIn -= speed * dt;
      if (s.spawnIn <= 0) this.spawnPattern();

      // Move everything left, and drop what scrolled off.
      for (const item of s.obstacles) {
        item.x -= speed * dt;
        if (item.kind === KIND.PUMPKIN) item.x -= 130 * dt;
      }
      for (const item of s.pickups) item.x -= speed * dt;
      s.obstacles = s.obstacles.filter((item) => item.active && item.x > -220);
      s.pickups = s.pickups.filter((item) => item.active && item.x > -80);

      // Pick up corn, golden corn and pie.
      const box = this.turkeyBox();
      for (const item of s.pickups) {
        if (!item.active) continue;
        const bobY = item.y + Math.sin(s.time * 3 + item.bob) * 6;
        if (this.overlaps(box, { x: item.x - 14, y: bobY - 14, w: 28, h: 28 })) {
          item.active = false;
          s.score += POINTS[item.kind === KIND.CORN ? 'corn' : item.kind === KIND.GOLD_CORN ? 'goldcorn' : 'pie'];
          this.burst(item.x, bobY, item.kind === KIND.GOLD_CORN ? '#ffd23c' : '#ffe98a', 8, 140);
          events.push(item.kind === KIND.CORN ? 'corn' : item.kind === KIND.GOLD_CORN ? 'gold' : 'pie');
        }
      }

      // Hit an obstacle, splash through a puddle, or get burned by an oven flame.
      for (const item of s.obstacles) {
        if (!item.active) continue;
        const ob = obstacleBox(item, s.time);
        if (item.kind === KIND.PUDDLE) {
          if (this.overlaps(box, ob) && s.grounded && !item.splashed) {
            item.splashed = true;
            s.slowTimer = 0.55;
            this.burst(item.x + 60, GROUND_Y - 8, '#7fb8d9', 10, 180);
            events.push('splash');
          }
          continue;
        }
        if (item.kind === KIND.OVEN) {
          const flame = flameHeight(item, s.time);
          if (this.overlaps(box, ob)) {
            this.hitObstacle(item);
            events.push('hit');
          } else if (flame > 55 && box.x + box.w > ob.x && box.x < ob.x + ob.w && box.y + box.h > ob.y - flame && box.y < ob.y) {
            this.hitObstacle(item);
            events.push('burn');
          }
          continue;
        }
        if (this.overlaps(box, ob)) {
          this.hitObstacle(item);
          events.push('hit');
        }
        if (s.gameOver) break;
      }

      // Particles: feathers, sparkles, drifting leaves.
      for (const p of s.particles) {
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 500 * dt;
      }
      s.particles = s.particles.filter((p) => p.age < p.life && p.y < VIEW.height + 20);
      if (s.random() < dt * 6) {
        s.decor.leaves.push({ x: VIEW.width + 10, y: s.random() * 380, s: 4 + s.random() * 5, drift: 12 + s.random() * 26 });
      }
      for (const leaf of s.decor.leaves) {
        leaf.x -= (speed * 0.25 + leaf.drift) * dt;
        leaf.y += 22 * dt;
      }
      s.decor.leaves = s.decor.leaves.filter((leaf) => leaf.x > -20 && leaf.y < VIEW.height);

      // Freedom: reach the woods at 1000 metres.
      if (s.distance >= GOAL_METERS) {
        s.gameOver = 'escaped';
        s.cause = 'You reached the woods — free at last!';
        events.push('escaped');
      }
      return events;
    },
  };
  world.reset(seed);
  return world;
}
