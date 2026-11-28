// Turkey Run — every drawing: the turkey, the farmer, the farm and the kitchen,
// the HUD and the screens. All art is drawn in code; nothing is fetched.
import { VIEW, GROUND_Y, STAGES, KIND, GOAL_METERS, TURKEY, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, stage, scroll, decor, time) {
  const sky = STAGES[stage].sky;
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, sky[0]);
  gradient.addColorStop(0.62, sky[1]);
  gradient.addColorStop(0.62, '#e8c98a');
  gradient.addColorStop(1, '#d9b06a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 1080, 110, 54, 54);
  ctx.fillStyle = '#ffe98a';
  ellipse(ctx, 1080, 110, 44, 44);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  for (const cloud of decor.clouds) {
    const x = ((cloud.x - scroll * 0.12) % 1500 + 1500) % 1500 - 110;
    ellipse(ctx, x, cloud.y, 56 * cloud.s, 20 * cloud.s);
    ellipse(ctx, x + 34 * cloud.s, cloud.y + 6, 40 * cloud.s, 16 * cloud.s);
    ellipse(ctx, x - 36 * cloud.s, cloud.y + 8, 34 * cloud.s, 14 * cloud.s);
  }
  void time;
}

function drawHills(ctx, stage, scroll, decor) {
  if (stage === 2) {
    // Kitchen wall: warm tiles and a window onto the farm.
    ctx.fillStyle = '#e3c39a';
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
    ctx.strokeStyle = 'rgba(120, 70, 30, 0.25)';
    ctx.lineWidth = 2;
    for (let y = 24; y < GROUND_Y; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    for (let x = 12; x < VIEW.width; x += 72) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GROUND_Y);
      ctx.stroke();
    }
    // Window onto the farm.
    ctx.fillStyle = '#f7e8c8';
    roundRect(ctx, 872, 82, 276, 206, 10);
    ctx.fill();
    ctx.fillStyle = '#7fb8d9';
    ctx.fillRect(880, 90, 260, 190);
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, 940, 130, 26, 26);
    ctx.fillStyle = '#7fae4e';
    ctx.beginPath();
    ctx.moveTo(880, 280);
    ctx.lineTo(880, 232);
    ctx.quadraticCurveTo(1010, 198, 1140, 238);
    ctx.lineTo(1140, 280);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.fillRect(1002, 90, 14, 190);
    ctx.fillRect(880, 176, 260, 14);
    // Shelf with jars and a wall clock.
    ctx.fillStyle = '#8a5a35';
    ctx.fillRect(80, 210, 240, 12);
    const jarColors = ['#d97b2f', '#7fae4e', '#c96f4a'];
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = jarColors[i];
      roundRect(ctx, 100 + i * 80, 160, 44, 50, 8);
      ctx.fill();
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(108 + i * 80, 150, 28, 12);
    }
    ctx.fillStyle = '#f7e8c8';
    ctx.beginPath();
    ctx.arc(1210, 120, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1210, 120);
    ctx.lineTo(1210, 100);
    ctx.moveTo(1210, 120);
    ctx.lineTo(1224, 126);
    ctx.stroke();
    // Hanging pots.
    ctx.strokeStyle = '#3a3a40';
    ctx.lineWidth = 4;
    for (const px of [180, 420, 660]) {
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, 74);
      ctx.stroke();
      ctx.fillStyle = '#4a4a52';
      ellipse(ctx, px, 96, 44, 26);
      ctx.fillStyle = '#33333a';
      ellipse(ctx, px, 84, 44, 12);
    }
    // Wooden floor.
    ctx.fillStyle = '#9a6b42';
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.fillStyle = '#8a5a35';
    for (let y = GROUND_Y + 24; y < VIEW.height; y += 30) ctx.fillRect(0, y, VIEW.width, 3);
    return;
  }
  // Rolling hills, autumn trees and the red barn, parallaxed.
  ctx.fillStyle = '#c99a4a';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, 500 + Math.sin((x + scroll * 0.3) / 260) * 22);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b3853c';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= VIEW.width; x += 40) {
    ctx.lineTo(x, 545 + Math.sin((x + scroll * 0.45) / 200) * 14);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Barn.
  const barnX = 820 - ((scroll * 0.5) % 1700);
  ctx.fillStyle = PALETTE.barn;
  ctx.fillRect(barnX, 380, 220, 220);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(barnX - 14, 384);
  ctx.lineTo(barnX + 110, 300);
  ctx.lineTo(barnX + 234, 384);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a2015';
  ctx.fillRect(barnX + 88, 480, 46, 120);
  ctx.strokeStyle = '#e8d9b0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(barnX + 88, 480);
  ctx.lineTo(barnX + 134, 600);
  ctx.moveTo(barnX + 134, 480);
  ctx.lineTo(barnX + 88, 600);
  ctx.stroke();
  // Trees.
  for (const tree of decor.trees) {
    const x = ((tree.x - scroll * 0.7) % 1700 + 1700) % 1700 - 60;
    const top = GROUND_Y - tree.h;
    ctx.fillStyle = '#6b4420';
    ctx.fillRect(x - 6, top + 60, 12, GROUND_Y - top - 60);
    ctx.fillStyle = tree.gold ? PALETTE.leafGold : PALETTE.leaf;
    ellipse(ctx, x, top + 30, 46, 52);
    ellipse(ctx, x - 34, top + 52, 30, 34);
    ellipse(ctx, x + 34, top + 52, 30, 34);
  }
  // Ground.
  ctx.fillStyle = STAGES[stage].ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage === 0 ? '#7fae4e' : '#a37b46';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = -((scroll * 1) % 90); x < VIEW.width; x += 90) {
    ctx.fillRect(x, GROUND_Y + 40, 46, 6);
  }
}

function drawTurkey(ctx, x, feetY, phase, sliding, invulnerable, time) {
  ctx.save();
  if (invulnerable && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.translate(x, feetY);
  const run = Math.sin(phase);
  const run2 = Math.sin(phase + Math.PI);
  if (sliding) {
    // Low slide: body flat, legs tucked, tail up.
    ctx.fillStyle = PALETTE.turkeyBody;
    ellipse(ctx, 0, -20, 44, 18);
    ctx.fillStyle = PALETTE.turkeyTail;
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(-36, -30);
      ctx.rotate(i * 0.35 - 0.5);
      ellipse(ctx, 0, -16, 9, 22);
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.turkeyDark;
    ellipse(ctx, 38, -26, 13, 11);
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(48, -28);
    ctx.lineTo(60, -24);
    ctx.lineTo(48, -20);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ellipse(ctx, 40, -30, 2.5, 2.5);
    ctx.restore();
    return;
  }
  // Legs.
  ctx.strokeStyle = PALETTE.turkeyBeak;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -26);
  ctx.lineTo(-8 + run * 14, 0);
  ctx.moveTo(8, -26);
  ctx.lineTo(8 + run2 * 14, 0);
  ctx.stroke();
  // Fanned tail.
  ctx.fillStyle = PALETTE.turkeyTail;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-30, -44);
    ctx.rotate(i * 0.38);
    ellipse(ctx, 0, -26, 11, 30);
    ctx.restore();
  }
  ctx.fillStyle = PALETTE.turkeyDark;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-30, -44);
    ctx.rotate(i * 0.38);
    ellipse(ctx, 0, -44, 5, 9);
    ctx.restore();
  }
  // Body and wing.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 0, -38, 34, 30);
  ctx.fillStyle = PALETTE.turkeyFeather;
  ctx.save();
  ctx.translate(-4, -36);
  ctx.rotate(-0.3 + run * 0.08);
  ellipse(ctx, 0, 0, 22, 14);
  ctx.restore();
  // Head, wattle and beak.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 30, -72, 14, 13);
  ctx.fillStyle = PALETTE.turkeyRed;
  ellipse(ctx, 34, -60, 5, 8);
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(40, -76);
  ctx.lineTo(56, -70);
  ctx.lineTo(40, -66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, 34, -76, 3, 3);
  ctx.restore();
}

function drawFarmer(ctx, x, feetY, phase, gap) {
  ctx.save();
  ctx.translate(x, feetY);
  const run = Math.sin(phase * 1.15);
  const run2 = Math.sin(phase * 1.15 + Math.PI);
  // Legs and boots.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + run * 16, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 + run2 * 16, 0);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  roundRect(ctx, -18, -104, 36, 56, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerShirt;
  roundRect(ctx, -20, -118, 40, 22, 8);
  ctx.fill();
  // Arms pumping, pitchfork in hand.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(12, -108);
  ctx.lineTo(28 + run * 8, -84);
  ctx.moveTo(-12, -108);
  ctx.lineTo(-26 - run * 8, -86);
  ctx.stroke();
  ctx.strokeStyle = '#8a6b3d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(28, -140);
  ctx.lineTo(34, -40);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  for (const dx of [-6, 0, 6]) {
    ctx.beginPath();
    ctx.moveTo(28 + dx, -140);
    ctx.lineTo(28 + dx, -158);
    ctx.stroke();
  }
  // Head, beard, straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 0, -128, 15, 15);
  ctx.fillStyle = '#e8e8e8';
  ellipse(ctx, 0, -116, 12, 8);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 0, -140, 24, 7);
  ctx.fillRect(-14, -156, 28, 18);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, 6, -130, 2.5, 2.5);
  // Angry shout mark when he is close.
  if (gap > 0.45) {
    ctx.fillStyle = '#d43d2a';
    ctx.font = '900 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -178);
  }
  ctx.restore();
}

function drawObstacle(ctx, item, time) {
  const x = item.x;
  switch (item.kind) {
    case KIND.FENCE: {
      ctx.fillStyle = '#8a5a35';
      ctx.fillRect(x, GROUND_Y - 78, 8, 78);
      ctx.fillRect(x + 22, GROUND_Y - 78, 8, 78);
      ctx.fillRect(x - 6, GROUND_Y - 72, 42, 9);
      ctx.fillRect(x - 6, GROUND_Y - 44, 42, 9);
      break;
    }
    case KIND.HAY: {
      ctx.fillStyle = '#d9a83c';
      ellipse(ctx, x + 38, GROUND_Y - 26, 40, 28);
      ctx.strokeStyle = '#a87c22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 8, GROUND_Y - 40);
      ctx.lineTo(x + 68, GROUND_Y - 40);
      ctx.moveTo(x + 6, GROUND_Y - 18);
      ctx.lineTo(x + 70, GROUND_Y - 18);
      ctx.stroke();
      break;
    }
    case KIND.PUMPKIN: {
      ctx.fillStyle = '#e8762a';
      ellipse(ctx, x + 28, GROUND_Y - 26, 28, 26);
      ctx.strokeStyle = '#b3541a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + 28, GROUND_Y - 26, 14, 24, 0, -1.2, 1.2);
      ctx.stroke();
      ctx.fillStyle = '#4f9e4d';
      ctx.fillRect(x + 24, GROUND_Y - 58, 8, 12);
      break;
    }
    case KIND.PUDDLE: {
      ctx.fillStyle = '#7fb8d9';
      ellipse(ctx, x + 65, GROUND_Y - 6, 64, 9);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ellipse(ctx, x + 45, GROUND_Y - 8, 26, 4);
      break;
    }
    case KIND.KNIFE: {
      const bottom = 430 + Math.sin(time * 2.6 + item.phase) * 115;
      ctx.strokeStyle = '#6b5a4a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 150);
      ctx.stroke();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(x - 8, 150, 16, 34);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(x - 12, 184);
      ctx.lineTo(x + 12, 184);
      ctx.lineTo(x, bottom);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.moveTo(x - 7, 190);
      ctx.lineTo(x - 2, 190);
      ctx.lineTo(x - 4, bottom - 24);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case KIND.OVEN: {
      const flame = Math.max(0, Math.sin(time * 2.2 + item.phase)) * 60;
      ctx.fillStyle = PALETTE.ovenBody;
      roundRect(ctx, x, GROUND_Y - 120, 130, 120, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.ovenDoor;
      roundRect(ctx, x + 16, GROUND_Y - 92, 98, 76, 6);
      ctx.fill();
      ctx.fillStyle = '#ff9a3c';
      roundRect(ctx, x + 26, GROUND_Y - 82, 78, 56, 4);
      ctx.fill();
      ctx.fillStyle = '#3a3a40';
      ctx.fillRect(x + 16, GROUND_Y - 116, 98, 10);
      for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle = '#c9c9c9';
        ellipse(ctx, x + 34 + i * 32, GROUND_Y - 111, 7, 7);
      }
      if (flame > 4) {
        ctx.fillStyle = PALETTE.flame;
        ctx.beginPath();
        ctx.moveTo(x + 20, GROUND_Y - 120);
        ctx.quadraticCurveTo(x + 40, GROUND_Y - 120 - flame, x + 60, GROUND_Y - 120);
        ctx.quadraticCurveTo(x + 80, GROUND_Y - 120 - flame * 0.8, x + 100, GROUND_Y - 120);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PALETTE.flameCore;
        ctx.beginPath();
        ctx.moveTo(x + 44, GROUND_Y - 120);
        ctx.quadraticCurveTo(x + 55, GROUND_Y - 120 - flame * 0.6, x + 76, GROUND_Y - 120);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }
    case KIND.POT: {
      ctx.strokeStyle = '#3a3a40';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 500);
      ctx.stroke();
      ctx.fillStyle = '#4a4a52';
      ellipse(ctx, x, 522, 26, 24);
      ctx.fillStyle = '#33333a';
      ellipse(ctx, x, 508, 26, 10);
      break;
    }
    default:
      break;
  }
}

function drawPickup(ctx, item, time) {
  const y = item.y + Math.sin(time * 3 + item.bob) * 6;
  if (item.kind === KIND.CORN) {
    ctx.fillStyle = PALETTE.corn;
    ellipse(ctx, item.x, y, 10, 16);
    ctx.fillStyle = PALETTE.cornHusk;
    ctx.beginPath();
    ctx.moveTo(item.x - 8, y + 8);
    ctx.lineTo(item.x - 14, y + 22);
    ctx.lineTo(item.x - 2, y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(item.x + 8, y + 8);
    ctx.lineTo(item.x + 14, y + 22);
    ctx.lineTo(item.x + 2, y + 14);
    ctx.closePath();
    ctx.fill();
  } else if (item.kind === KIND.GOLD_CORN) {
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.arc(item.x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(item.x, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b3541a';
    ctx.font = '900 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', item.x, y + 1);
  } else if (item.kind === KIND.PIE) {
    ctx.fillStyle = '#c96f2a';
    ctx.beginPath();
    ctx.moveTo(item.x, y);
    ctx.arc(item.x, y, 18, -0.5, 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.beginPath();
    ctx.moveTo(item.x, y);
    ctx.arc(item.x, y, 13, -0.5, 0.9);
    ctx.closePath();
    ctx.fill();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, state) {
  // Top bar.
  ctx.fillStyle = 'rgba(30, 18, 8, 0.55)';
  roundRect(ctx, 16, 14, VIEW.width - 32, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = '900 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${Math.floor(state.score)}`, 36, 46);
  // Distance progress: farmyard, barnyard, kitchen, woods.
  const barX = 420;
  const barW = 460;
  const progress = Math.min(1, state.distance / GOAL_METERS);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, barX, 32, barW, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd23c';
  roundRect(ctx, barX, 32, barW * progress, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = '700 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(state.distance)} m / ${GOAL_METERS} m`, barX + barW / 2, 70);
  for (const stage of STAGES) {
    const sx = barX + (stage.from / GOAL_METERS) * barW;
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(sx, 28, 2, 24);
  }
  ctx.fillStyle = '#fff3c4';
  ctx.font = '700 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(STAGES[state.stage].name, barX + barW + 16, 46);
  // Hearts.
  for (let i = 0; i < 3; i += 1) {
    const hx = VIEW.width - 130 + i * 40;
    ctx.fillStyle = i < state.lives ? '#e8452c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 52);
    ctx.bezierCurveTo(hx - 14, 36, hx - 26, 48, hx, 62);
    ctx.bezierCurveTo(hx + 26, 48, hx + 14, 36, hx, 52);
    ctx.fill();
  }
  // Stage banner.
  if (state.stageFlash > 0) {
    ctx.globalAlpha = Math.min(1, state.stageFlash);
    ctx.fillStyle = 'rgba(30, 18, 8, 0.6)';
    roundRect(ctx, VIEW.width / 2 - 200, 130, 400, 64, 12);
    ctx.fill();
    ctx.fillStyle = '#ffd23c';
    ctx.font = '900 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(STAGES[state.stage].name.toUpperCase(), VIEW.width / 2, 172);
    ctx.globalAlpha = 1;
  }
  // Farmer closing in: red vignette pulse.
  if (state.farmerGap > 0.5) {
    ctx.globalAlpha = (state.farmerGap - 0.5) * 0.5 * (0.6 + 0.4 * Math.sin(state.time * 6));
    ctx.fillStyle = '#d43d2a';
    ctx.fillRect(0, 0, 26, VIEW.height);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(30, 18, 8, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawTurkey(ctx, VIEW.width / 2, 470, 1.2, false, false, 0);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '900 92px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TURKEY RUN', VIEW.width / 2, 150);
  ctx.fillStyle = '#ffd23c';
  ctx.font = '700 30px sans-serif';
  ctx.fillText('Escape from Thanksgiving!', VIEW.width / 2, 215);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '400 22px sans-serif';
  ctx.fillText('The farmer is coming. Run 1000 m to the woods — jump the fences,', VIEW.width / 2, 520);
  ctx.fillText('slide under the carving knives, dodge the oven, grab the corn.', VIEW.width / 2, 552);
  ctx.font = '700 24px sans-serif';
  ctx.fillStyle = '#ffd23c';
  ctx.fillText('SPACE / CLICK to jump  •  DOWN to slide  •  SHIFT to dash', VIEW.width / 2, 600);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '900 30px sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO START', VIEW.width / 2, 664);
  if (best > 0) {
    ctx.font = '700 20px sans-serif';
    ctx.fillText(`Best score: ${best}`, VIEW.width / 2, 88);
  }
}

function drawEnd(ctx, state, won) {
  ctx.fillStyle = won ? 'rgba(20, 60, 25, 0.55)' : 'rgba(40, 10, 5, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (won) {
    drawTurkey(ctx, VIEW.width / 2, 430, 1.2, false, false, 0);
    ctx.fillStyle = '#ffe98a';
    ctx.font = '900 84px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESCAPED!', VIEW.width / 2, 150);
    ctx.fillStyle = '#fff3c4';
    ctx.font = '400 24px sans-serif';
    ctx.fillText('You reached the woods — free at last!', VIEW.width / 2, 215);
  } else {
    drawFarmer(ctx, VIEW.width / 2 - 40, 470, 0.6, 0.9);
    drawTurkey(ctx, VIEW.width / 2 + 60, 470, 1.2, false, false, 0);
    ctx.fillStyle = '#ff9a8a';
    ctx.font = '900 84px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAUGHT!', VIEW.width / 2, 150);
    ctx.fillStyle = '#fff3c4';
    ctx.font = '400 24px sans-serif';
    ctx.fillText(state.cause || 'The farmer caught you.', VIEW.width / 2, 215);
  }
  ctx.fillStyle = '#fff3c4';
  ctx.font = '900 30px sans-serif';
  ctx.fillText(`Score: ${Math.floor(state.score)}   •   Distance: ${Math.floor(state.distance)} m`, VIEW.width / 2, 540);
  if (state.score >= state.best && state.score > 0) {
    ctx.fillStyle = '#ffd23c';
    ctx.font = '700 24px sans-serif';
    ctx.fillText('New best score!', VIEW.width / 2, 580);
  }
  ctx.fillStyle = '#fff3c4';
  ctx.font = '900 26px sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW.width / 2, 640);
}

/** Draw one frame of `screen` over `state`. */
export function render(ctx, screen, state, paused) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, state.stage, state.scroll, state.decor, state.time);
  drawHills(ctx, state.stage, state.scroll, state.decor);
  // Drifting leaves.
  ctx.fillStyle = PALETTE.leaf;
  for (const leaf of state.decor.leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.x * 0.02);
    ctx.fillRect(-leaf.s / 2, -leaf.s / 2, leaf.s, leaf.s * 0.7);
    ctx.restore();
  }
  for (const item of state.obstacles) {
    if (item.active) drawObstacle(ctx, item, state.time);
  }
  for (const item of state.pickups) {
    if (item.active) drawPickup(ctx, item, state.time);
  }
  // The farmer chases from the left; the gap shows how close he is. On the
  // title screen the world has not started, so the title draws its own turkey.
  if (screen !== SCREEN_TITLE) {
    const farmerX = 56 - state.farmerGap * 30;
    drawFarmer(ctx, farmerX, GROUND_Y, state.runPhase, state.farmerGap);
    drawTurkey(ctx, TURKEY.x + 30, state.turkeyY, state.runPhase, state.sliding, state.invulnTimer > 0, state.time);
  }
  drawParticles(ctx, state.particles);
  if (screen === SCREEN_PLAY) {
    drawHud(ctx, state);
  } else if (screen === SCREEN_TITLE) {
    drawHud(ctx, state);
    drawTitle(ctx, state.best);
  } else if (screen === SCREEN_OVER) {
    drawEnd(ctx, state, false);
  } else if (screen === SCREEN_WIN) {
    drawEnd(ctx, state, true);
  }
  if (paused) {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff3c4';
    ctx.font = '900 56px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2);
    ctx.font = '400 22px sans-serif';
    ctx.fillText('Press P to keep running', VIEW.width / 2, VIEW.height / 2 + 48);
  }
}
