import { SPECIES_DATA } from '../data/species.js';
import { assets } from '../engine/assetLoader.js';
import { drawFallbackBackground, drawFallbackSprite } from '../engine/fallbackRenderer.js';
import { synth } from '../audio/chiptuneSynth.js';

/**
 * 멸종위기보호종 생태 카메라 촬영 씬 (가시연꽃 · 큰고니 · 수달)
 */
export class CameraScene {
  constructor(game, speciesId, hotspotId) {
    this.game = game;
    this.species = SPECIES_DATA[speciesId];
    this.hotspotId = hotspotId;
    this.isNight = speciesId === 'otter' || this.game.state.timeOfDay === 'NIGHT';
    this.taken = false;
    this.flashAlpha = 0;
    this.time = 0;
    this.message = this.species.cameraMsg;
  }

  enter() {
    synth.playBgm(this.isNight ? 'night' : 'field');
    this.renderUI();
  }

  exit() {}

  update(dt) {
    this.time += dt;
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.2);
    }
  }

  render(ctx, W, H) {
    const bgKey = this.isNight ? 'bg_encounter_night' : 'bg_encounter_day';
    const bg = assets.get(bgKey);
    if (bg) {
      ctx.drawImage(bg, 0, 0, W, H);
    } else {
      drawFallbackBackground(ctx, bgKey, W, H);
    }

    // 보호종 스프라이트 중앙 배치
    const spImg = assets.get(this.species.spriteKey);
    const bob = Math.sin(this.time * 2.4) * 4;
    const cx = W * 0.5;
    const cy = H * 0.48 + bob;
    const sz = H * 0.42;

    if (spImg) {
      ctx.drawImage(spImg, cx - sz / 2, cy - sz / 2, sz, sz);
    } else {
      drawFallbackSprite(ctx, this.species.spriteKey, cx, cy, sz * 0.72, this.species.name);
    }

    // 카메라 뷰파인더 프레임 & 조준원
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 5;
    const padX = W * 0.05;
    const padY = H * 0.055;
    const botY = H * 0.72;
    const arm = 42;

    // 4개 모서리 브래킷
    const corners = [
      [padX, padY, 1, 1],
      [W - padX, padY, -1, 1],
      [padX, botY, 1, -1],
      [W - padX, botY, -1, -1]
    ];
    for (const [x, y, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(x, y + arm * sy);
      ctx.lineTo(x, y);
      ctx.lineTo(x + arm * sx, y);
      ctx.stroke();
    }

    // 중앙 포커스 서클
    const r = 68 + Math.sin(this.time * 4) * 3;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy);
    ctx.lineTo(cx + 18, cy);
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx, cy + 18);
    ctx.stroke();

    // REC 표시
    if (Math.floor(this.time * 2) % 2 === 0 || this.taken) {
      ctx.fillStyle = '#ff4b4b';
      ctx.beginPath();
      ctx.arc(W - padX - 88, padY + 26, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px NeoDunggeunmo, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.taken ? 'SAVED' : 'REC', W - padX - 70, padY + 27);
    ctx.restore();

    // 셔터 플래시
    if (this.flashAlpha > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${this.flashAlpha})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  renderUI() {
    const ui = this.game.uiLayer;
    ui.innerHTML = `
      <div class="rpg-box enc-enemy-status" style="top:9%;left:7.5%;">
        <div class="status-head">
          <strong>★ ${this.species.name}</strong>
          <span class="tag endangered">${this.species.categoryLabel}</span>
        </div>
        <div class="status-sub">${this.species.habitat} · ${this.isNight ? '🌙 밤' : '☀️ 낮'}</div>
      </div>

      <div class="enc-bottom">
        <div class="rpg-box enc-msg-box interactive" id="cam-msg">
          <div>${this.message}</div>
          ${this.taken ? '<div class="dialogue-next">터치해서 습지로 돌아가기 ▼</div>' : ''}
        </div>
        <div class="rpg-box interactive" style="padding:0.5em;display:flex;flex-direction:column;gap:0.45em;justify-content:center;">
          ${!this.taken
            ? `
              <button class="rpg-btn active" id="btn-shoot" style="min-height:54px;font-size:1.05em;">▶ 📷 찰칵! 촬영</button>
              <button class="rpg-btn" id="btn-cam-leave" style="min-height:44px;">물러나기</button>
            `
            : `
              <button class="rpg-btn active" id="btn-cam-done" style="min-height:60px;font-size:1.05em;">▶ 돌아가기</button>
            `
          }
        </div>
      </div>
    `;

    if (!this.taken) {
      ui.querySelector('#btn-shoot').addEventListener('click', () => {
        synth.playSfx('shutter');
        this.flashAlpha = 0.95;
        this.taken = true;
        this.message = this.species.photoDoneMsg;
        this.game.onPhotoComplete(this.species.id, this.hotspotId);
        this.renderUI();
      });
      ui.querySelector('#btn-cam-leave').addEventListener('click', () => {
        synth.playSfx('cancel');
        this.game.returnToOverworld();
      });
    } else {
      const done = () => {
        synth.playSfx('confirm');
        this.game.returnToOverworld();
      };
      ui.querySelector('#btn-cam-done').addEventListener('click', done);
      ui.querySelector('#cam-msg').addEventListener('click', done);
    }
  }
}
