import { assets } from '../engine/assetLoader.js';
import { drawFallbackBackground } from '../engine/fallbackRenderer.js';
import { hasSaveData, loadGame } from '../engine/storage.js';
import { synth } from '../audio/chiptuneSynth.js';

export class TitleScene {
  constructor(game) {
    this.game = game;
    this.time = 0;
  }

  enter() {
    synth.stopBgm();
    this.renderUI();
  }

  exit() {}

  update(dt) {
    this.time += dt;
  }

  render(ctx, W, H) {
    const bg = assets.get('bg_title');
    if (bg) {
      ctx.drawImage(bg, 0, 0, W, H);
    } else {
      drawFallbackBackground(ctx, 'bg_title', W, H);
    }
  }

  renderUI() {
    const ui = this.game.uiLayer;
    const saved = loadGame();
    const canContinue = hasSaveData();

    ui.innerHTML = `
      <div class="title-overlay">
        <div class="rpg-box title-banner">
          <div class="title-sub">🌿 낙동강 · 대천천 생태 탐험 RPG</div>
          <h1 class="title-main">낙동강 생태 지킴이: 에코 퀘스트</h1>
          <div class="title-phase">Phase 1 · 금정산 계곡 &amp; 화명 대천천 복원 작전</div>
        </div>

        <div class="rpg-box title-card">
          <div class="nickname-row">
            <label for="nickname-input">🎒 지킴이 별명:</label>
            <input
              id="nickname-input"
              class="nickname-input"
              type="text"
              maxlength="8"
              placeholder="생태 지킴이"
              value="${saved ? saved.nickname : ''}"
            />
          </div>
          <div class="title-actions">
            <button class="rpg-btn active title-btn-two-line" id="btn-new-game">
              <span>▶ 새로</span>
              <span>시작하기</span>
            </button>
            ${canContinue
              ? `<button class="rpg-btn title-btn-two-line" id="btn-continue">
                  <span>📂 이어하기</span>
                  <span>(${saved.nickname})</span>
                </button>`
              : ''
            }
          </div>
          <div style="font-size:0.74em;color:#4f5d5a;">
            토종은 보살피고, 외래종은 수거망으로 안전하게 격리해요! (좌표 편집: D키)
          </div>
        </div>
      </div>
    `;

    const input = ui.querySelector('#nickname-input');
    ui.querySelector('#btn-new-game').addEventListener('click', () => {
      synth.playSfx('confirm');
      this.game.startNewGame(input.value);
    });

    const contBtn = ui.querySelector('#btn-continue');
    if (contBtn) {
      contBtn.addEventListener('click', () => {
        synth.playSfx('confirm');
        this.game.continueSavedGame();
      });
    }
  }
}
