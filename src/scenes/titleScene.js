import { assets } from '../engine/assetLoader.js';
import { drawFallbackBackground } from '../engine/fallbackRenderer.js';
import { hasSaveData, loadGame } from '../engine/storage.js';
import { synth } from '../audio/chiptuneSynth.js';

export class TitleScene {
  constructor(game) {
    this.game = game;
    this.viewType = 'cover';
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
          <h1 class="title-main">낙동강 생태 지킴이: <span style="display:inline-block;">에코 퀘스트</span></h1>
          <div class="title-phase">금정산 계곡부터 을숙도 · 에코센터까지 (전 구역 완전판)</div>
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
          <div style="font-size:max(13px, 0.74em);color:#4f5d5a;">
            게임에서는 생물 카드의 설명을 먼저 읽어요. 야외에서는 생물을 잡거나 옮기지 말고 멀리서 관찰해요.
          </div>
          <div class="rotate-hint">📱 화면을 가로로 돌리면 지도가 한눈에 보여요!</div>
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
