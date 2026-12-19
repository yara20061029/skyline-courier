// HUD: every instrument the brief asks for, drawn lit on the glass —
// altitude, speed and heading, plus throttle, fuel, damage, the
// mission banner and the attitude ball. Also the title and end screens.

import { COLORS, MISSIONS } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.panel;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(4, w * Math.max(0, Math.min(1, frac))), h, 4);
  ctx.fill();
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 6, y + h / 2);
}

function compassLabel(heading) {
  const points = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return points[Math.round((((heading % 360) + 360) % 360) / 45) % 8];
}

export function drawHud(ctx, w, h, state, mission) {
  const pad = 16;
  ctx.textBaseline = 'alphabetic';

  // Top centre: compass strip.
  const cw = 340;
  const cx = (w - cw) / 2;
  panel(ctx, cx, pad, cw, 64);
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx, pad, cw, 44);
  ctx.clip();
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (let d = -60; d <= 60; d += 15) {
    const hd = Math.round(state.heading + d);
    const x = cx + cw / 2 + d * 2.4;
    const norm = ((hd % 360) + 360) % 360;
    const isCardinal = norm % 90 === 0;
    const label = isCardinal ? ['N', 'E', 'S', 'W'][Math.floor(norm / 90) % 4] : String(norm);
    ctx.fillStyle = isCardinal ? COLORS.hudCyan : '#cfe3f2';
    ctx.font = isCardinal ? 'bold 15px system-ui, sans-serif' : '12px system-ui, sans-serif';
    ctx.fillText(label, x, pad + 20);
    ctx.fillRect(x - 0.5, pad + 30, 1, 7);
  }
  ctx.restore();
  // Centre caret + digital heading.
  ctx.fillStyle = COLORS.hudAmber;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 7, pad + 2);
  ctx.lineTo(w / 2 + 7, pad + 2);
  ctx.lineTo(w / 2, pad + 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${String(Math.round(state.heading) % 360).padStart(3, '0')}° ${compassLabel(state.heading)}`, w / 2, pad + 56);

  // Top left: mission + objective.
  panel(ctx, pad, pad, 300, 64);
  ctx.fillStyle = COLORS.hudCyan;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(mission.def.tag, pad + 12, pad + 22);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '12px system-ui, sans-serif';
  const objective = mission.def.id === 'landing'
    ? 'Land on runway 27 — gently'
    : `${mission.targetsLeft} target${mission.targetsLeft === 1 ? '' : 's'} to go`;
  ctx.fillText(objective, pad + 12, pad + 42);
  if (mission.timeLeft > 0) {
    ctx.fillStyle = mission.timeLeft < 15 ? COLORS.hudRed : COLORS.hudAmber;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`⏱ ${Math.ceil(mission.timeLeft)}s`, pad + 12, pad + 60 - 2);
  }

  // Top right: score, fuel, damage.
  panel(ctx, w - pad - 220, pad, 220, 64);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`SCORE ${mission.score}`, w - pad - 12, pad + 22);
  bar(ctx, w - pad - 208, pad + 32, 196, 10, state.fuel / 100, state.fuel < 25 ? COLORS.hudRed : COLORS.hudGreen, 'FUEL');
  bar(ctx, w - pad - 208, pad + 48, 196, 10, 1 - state.damage / 100, state.damage > 60 ? COLORS.hudRed : COLORS.hudAmber, 'HULL');

  // Bottom left: attitude ball + altitude.
  const ax = pad + 52;
  const ay = h - pad - 52;
  ctx.save();
  ctx.beginPath();
  ctx.arc(ax, ay, 46, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(ax, ay);
  ctx.rotate((-state.bank * Math.PI) / 180);
  ctx.translate(0, state.pitch * 2.2);
  ctx.fillStyle = '#2f7fc1';
  ctx.fillRect(-60, -60, 120, 60);
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(-60, 0, 120, 60);
  ctx.fillStyle = '#fff';
  ctx.fillRect(-60, -1.5, 120, 3);
  ctx.restore();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ax, ay, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.hudAmber;
  ctx.beginPath();
  ctx.moveTo(ax - 14, ay);
  ctx.lineTo(ax - 4, ay);
  ctx.lineTo(ax, ay - 5);
  ctx.lineTo(ax + 4, ay);
  ctx.lineTo(ax + 14, ay);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.round(state.altitude)}`, pad + 116, ay - 8);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3f2';
  ctx.fillText('ALT  FT', pad + 116, ay + 12);
  ctx.fillText(state.verticalSpeed >= 0 ? `▲ ${Math.round(state.verticalSpeed)} fpm` : `▼ ${Math.round(-state.verticalSpeed)} fpm`, pad + 116, ay + 30);

  // Bottom centre: throttle + speed.
  const bx = w / 2 - 130;
  const by = h - pad - 58;
  panel(ctx, bx, by, 260, 58);
  bar(ctx, bx + 12, by + 12, 236, 12, state.throttle / 100, COLORS.hudCyan, 'THR');
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(state.speed)}`, w / 2 - 40, by + 48);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3f2';
  ctx.fillText('KT', w / 2 + 6, by + 48);
  ctx.fillText(state.speed < 95 ? 'SLOW — ADD POWER' : state.speed > 300 ? 'OVERSPEED' : 'CRUISE', w / 2 + 78, by + 48);

  // Bottom right: next-target guidance.
  const target = mission.nextTarget;
  if (target && !mission.finished) {
    const ahead = Math.max(0, Math.round((target.y - state.camY) / 10));
    const dir = state.camX < target.x - 40 ? '▶' : state.camX > target.x + 40 ? '◀' : '●';
    panel(ctx, w - pad - 240, h - pad - 58, 240, 58);
    ctx.fillStyle = COLORS.ring;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${dir} NEXT ${mission.def.id === 'rings' ? 'RING' : 'CHECKPOINT'}`, w - pad - 228, h - pad - 34);
    ctx.fillStyle = '#eaf6ff';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`${ahead} m ahead · ${target.passed ? 'done' : 'fly the gap'}`, w - pad - 228, h - pad - 12);
  }

  // Warnings, centre screen.
  const warnings = [];
  if (state.speed < 95 && state.altitude > 120) warnings.push('STALL — ADD POWER');
  if (state.fuel < 25) warnings.push('LOW FUEL');
  if (state.altitude < 150 && state.verticalSpeed < -400) warnings.push('TERRAIN — PULL UP');
  if (warnings.length > 0) {
    ctx.fillStyle = (Math.floor(performance.now() / 400) % 2 === 0) ? COLORS.hudRed : '#ffffff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(warnings[0], w / 2, h * 0.3);
  }
}

export function drawTitle(ctx, w, h, state) {
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6cf';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('SKYLINE COURIER', w / 2, h * 0.22);
  ctx.fillStyle = '#cfe3f2';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('A little jet, three sorties, one valley to learn by heart.', w / 2, h * 0.22 + 36);

  // Mission cards.
  const cardW = 300;
  const cardH = 150;
  const gap = 28;
  const totalW = cardW * 3 + gap * 2;
  const x0 = (w - totalW) / 2;
  const y0 = h * 0.36;
  state.titleCards = MISSIONS.map((m, i) => ({
    x: x0 + i * (cardW + gap),
    y: y0,
    w: cardW,
    h: cardH,
    mission: m,
  }));
  MISSIONS.forEach((m, i) => {
    const x = x0 + i * (cardW + gap);
    const hover = state.mouseX >= x && state.mouseX <= x + cardW && state.mouseY >= y0 && state.mouseY <= y0 + cardH;
    ctx.fillStyle = hover ? 'rgba(20, 44, 66, 0.92)' : COLORS.panel;
    ctx.strokeStyle = hover ? COLORS.hudCyan : COLORS.panelEdge;
    ctx.lineWidth = hover ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y0, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = COLORS.hudAmber;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`[${m.key}]  ${m.tag}`, w / 2 - totalW / 2 + i * (cardW + gap) + cardW / 2, y0 + 32);
    ctx.fillStyle = '#eaf6ff';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText(m.name, x + cardW / 2, y0 + 66);
    ctx.fillStyle = '#cfe3f2';
    ctx.font = '13px system-ui, sans-serif';
    wrapText(ctx, m.brief, x + cardW / 2, y0 + 92, cardW - 32, 18);
  });

  ctx.fillStyle = '#eaf6ff';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Fly: ↑ ↓ pitch · ← → bank · Shift / Ctrl throttle · P pause · R restart · M menu', w / 2, y0 + cardH + 44);
  ctx.fillStyle = '#9fc3dd';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Click a card or press 1, 2 or 3 to fly. Landings are judged — flare before the numbers.', w / 2, y0 + cardH + 70);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

export function drawEnd(ctx, w, h, mission) {
  ctx.fillStyle = 'rgba(6, 16, 28, 0.62)';
  ctx.fillRect(0, 0, w, h);
  const ok = mission.result === 'complete';
  ctx.textAlign = 'center';
  ctx.fillStyle = ok ? COLORS.hudGreen : COLORS.hudRed;
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText(ok ? 'SORTIE COMPLETE' : mission.result === 'crashed' ? 'DOWN IN THE VALLEY' : 'OUT OF FUEL', w / 2, h * 0.36);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '19px system-ui, sans-serif';
  ctx.fillText(mission.message, w / 2, h * 0.36 + 40);
  ctx.fillStyle = COLORS.hudAmber;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`SCORE  ${mission.score}`, w / 2, h * 0.36 + 92);
  ctx.fillStyle = '#cfe3f2';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('R — fly it again      M — back to the menu', w / 2, h * 0.36 + 136);
}
