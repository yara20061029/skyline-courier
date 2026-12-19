// The aircraft: a twin-engine courier jet drawn from behind and
// slightly above, big enough to read at a glance. Canvas paths only,
// no image assets, so the dossier shows it as our own source.

export function drawPlane(ctx, w, h, state, time) {
  const cx = w / 2;
  const cy = h * 0.62 + state.pitch * 1.2 + (state.planeYOffset ?? 0);
  const scale = (w / 1280) * (state.planeScale ?? 1);
  const bank = state.bank;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((bank * 0.7 * Math.PI) / 180);
  ctx.scale(scale, scale);

  // Soft shadow on the ground far below, so the jet sits in the air.
  ctx.fillStyle = 'rgba(10, 25, 40, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 118, 150, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wings: wide, slightly swept, with tip lights.
  const wingGrad = ctx.createLinearGradient(0, -30, 0, 40);
  wingGrad.addColorStop(0, '#eef3f7');
  wingGrad.addColorStop(1, '#9fb2c3');
  ctx.fillStyle = wingGrad;
  ctx.beginPath();
  ctx.moveTo(-34, -6);
  ctx.lineTo(-238, 34);
  ctx.lineTo(-228, 52);
  ctx.lineTo(-30, 26);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(34, -6);
  ctx.lineTo(238, 34);
  ctx.lineTo(228, 52);
  ctx.lineTo(30, 26);
  ctx.closePath();
  ctx.fill();

  // Wing-tip navigation lights: red port, green starboard.
  const strobe = 0.55 + 0.45 * Math.sin(time * 6);
  ctx.fillStyle = `rgba(255, 70, 70, ${strobe})`;
  ctx.shadowColor = '#ff4646';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(-234, 42, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(80, 255, 120, ${strobe})`;
  ctx.shadowColor = '#50ff78';
  ctx.beginPath();
  ctx.arc(234, 42, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Tail fin with the courier's sunrise mark.
  const finGrad = ctx.createLinearGradient(0, -118, 0, -30);
  finGrad.addColorStop(0, '#ff9d45');
  finGrad.addColorStop(1, '#e4572e');
  ctx.fillStyle = finGrad;
  ctx.beginPath();
  ctx.moveTo(-26, -34);
  ctx.lineTo(-14, -118);
  ctx.lineTo(14, -118);
  ctx.lineTo(26, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(0, -88, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.arc(0, -88, 7, 0, Math.PI * 2);
  ctx.fill();

  // Fuselage: tapered rear view, lit from above.
  const bodyGrad = ctx.createLinearGradient(0, -70, 0, 60);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.55, '#cfdde9');
  bodyGrad.addColorStop(1, '#7e93a8');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-30, -52);
  ctx.quadraticCurveTo(-44, 10, -26, 58);
  ctx.quadraticCurveTo(0, 72, 26, 58);
  ctx.quadraticCurveTo(44, 10, 30, -52);
  ctx.quadraticCurveTo(0, -70, -30, -52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40, 60, 80, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Belly stripe in courier orange.
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(-33, 18);
  ctx.quadraticCurveTo(0, 30, 33, 18);
  ctx.lineTo(28, 34);
  ctx.quadraticCurveTo(0, 44, -28, 34);
  ctx.closePath();
  ctx.fill();

  // Twin engines under the wings, glowing when the throttle is up.
  const thrust = state.throttle / 100;
  for (const side of [-1, 1]) {
    const ex = side * 92;
    ctx.fillStyle = '#5b6b7c';
    ctx.beginPath();
    ctx.ellipse(ex, 34, 20, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c3846';
    ctx.beginPath();
    ctx.ellipse(ex, 34, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    if (thrust > 0.15) {
      const flicker = 0.7 + 0.3 * Math.sin(time * 31 + side * 2);
      const glow = ctx.createRadialGradient(ex, 48, 2, ex, 48, 26 + thrust * 30);
      glow.addColorStop(0, `rgba(255, 190, 80, ${0.85 * flicker})`);
      glow.addColorStop(1, 'rgba(255, 120, 40, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(ex, 48 + thrust * 14, 16, 22 + thrust * 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Registration on the rear fuselage.
  ctx.fillStyle = '#33465c';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SKY-27', 0, 8);

  ctx.restore();
}
