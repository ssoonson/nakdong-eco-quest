/**
 * 아직 이미지 파일이 public/assets/에 없을 때 자동으로 표시되는 16비트 픽셀 스타일 폴백 렌더러
 */
export function drawFallbackBackground(ctx, bgKey, W, H) {
  if (bgKey === 'bg_title') {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#8ecae6');
    grad.addColorStop(0.55, '#cfeef7');
    grad.addColorStop(0.56, '#7cb86e');
    grad.addColorStop(1, '#589755');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#53a5d1';
    ctx.beginPath();
    ctx.moveTo(W * 0.2, H);
    ctx.quadraticCurveTo(W * 0.45, H * 0.72, W * 0.65, H * 0.56);
    ctx.lineTo(W * 0.85, H * 0.56);
    ctx.quadraticCurveTo(W * 0.6, H * 0.78, W * 0.48, H);
    ctx.closePath();
    ctx.fill();
    return;
  }

  if (bgKey === 'bg_encounter_day' || bgKey === 'bg_encounter_night') {
    const night = bgKey === 'bg_encounter_night';
    ctx.fillStyle = night ? '#1d2d44' : '#9bd1e5';
    ctx.fillRect(0, 0, W, H * 0.42);
    ctx.fillStyle = night ? '#27435c' : '#58a8cf';
    ctx.fillRect(0, H * 0.42, W, H * 0.58);
    // 좌하단 흙둑
    ctx.fillStyle = night ? '#3c4a3d' : '#c9a974';
    ctx.beginPath();
    ctx.ellipse(W * 0.26, H * 0.72, W * 0.32, H * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    // 우상단 물결
    ctx.strokeStyle = night ? 'rgba(180,220,255,0.45)' : 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(W * 0.69, H * 0.46, W * 0.14, H * 0.055, 0, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }

  // 고정맵 (Zone 1 / Zone 2)
  ctx.fillStyle = '#7eb263';
  ctx.fillRect(0, 0, W, H);

  // 물줄기
  ctx.fillStyle = '#5ca9d4';
  if (bgKey === 'bg_zone1_valley') {
    ctx.beginPath();
    ctx.moveTo(W * 0.66, 0);
    ctx.lineTo(W * 0.78, 0);
    ctx.lineTo(W * 0.56, H);
    ctx.lineTo(W * 0.40, H);
    ctx.closePath();
    ctx.fill();
    // 흙길 & 다리
    ctx.fillStyle = '#d4b37d';
    ctx.fillRect(W * 0.22, H * 0.46, W * 0.26, H * 0.30);
    ctx.fillRect(W * 0.70, H * 0.42, W * 0.30, H * 0.16);
    ctx.fillStyle = '#9c6e44';
    ctx.fillRect(W * 0.46, H * 0.56, W * 0.26, H * 0.12);
    // 안내소 오두막
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(W * 0.16, H * 0.18, W * 0.16, H * 0.22);
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(W * 0.14, H * 0.14, W * 0.20, H * 0.08);
  } else {
    ctx.beginPath();
    ctx.moveTo(0, H * 0.45);
    ctx.lineTo(W * 0.65, 0);
    ctx.lineTo(W * 0.78, 0);
    ctx.lineTo(W, H * 0.78);
    ctx.lineTo(W, H);
    ctx.lineTo(W * 0.25, H);
    ctx.closePath();
    ctx.fill();
    // 중앙섬 & 길
    ctx.fillStyle = '#90bd6d';
    ctx.beginPath();
    ctx.ellipse(W * 0.55, H * 0.58, W * 0.22, H * 0.13, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4b37d';
    ctx.fillRect(0, H * 0.70, W * 0.28, H * 0.14);
    ctx.fillRect(W * 0.66, H * 0.06, W * 0.18, H * 0.34);
    ctx.fillStyle = '#9c6e44';
    ctx.fillRect(W * 0.24, H * 0.58, W * 0.18, H * 0.12);
  }
}

export function drawFallbackSprite(ctx, key, cx, cy, size, label = '') {
  ctx.save();
  ctx.translate(cx, cy);
  const r = size * 0.38;

  let color = '#4ea864';
  if (key.includes('director')) color = '#f0f4f8';
  else if (key.includes('bass') || key.includes('turtle') || key.includes('vine') || key.includes('polluted')) color = '#cf4d4d';
  else if (key.includes('otter') || key.includes('swan') || key.includes('lily')) color = '#e0a82e';
  else if (key.includes('player')) color = '#5e8c4c';

  ctx.fillStyle = color;
  ctx.strokeStyle = '#1b2024';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-r, -r, r * 2, r * 2, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = key.includes('director') ? '#1b2024' : '#ffffff';
  ctx.font = `bold ${Math.max(12, Math.floor(size * 0.16))}px NeoDunggeunmo, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label || key.replace(/^(sp_|prop_|npc_|player_)/, ''), 0, 0);
  ctx.restore();
}
