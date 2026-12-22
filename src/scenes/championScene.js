import { pickRandomQuizzes } from '../data/quizzes.js';
import { assets } from '../engine/assetLoader.js';
import { drawFallbackBackground, drawFallbackSprite } from '../engine/fallbackRenderer.js';
import { synth } from '../audio/chiptuneSynth.js';

/**
 * 낙동강하구에코센터 관측실 — 생태 연구소장 최종 심사 (초등 1~2학년 3지선다 퀴즈 3문제)
 */
export class ChampionScene {
  constructor(game) {
    this.game = game;
    this.viewType = 'battle';
    this.quizzes = pickRandomQuizzes(3);
    this.qIdx = 0;
    this.hearts = 3;
    this.firstTryCorrect = 0;
    this.triedCurrent = false;
    this.feedback = null; // { ok, text }
    this.time = 0;
  }

  enter() {
    synth.playBgm('champion');
    this.renderUI();
  }

  exit() {}

  update(dt) {
    this.time += dt;
  }

  render(ctx, W, H) {
    const bg = assets.get('bg_ecocenter');
    if (bg) {
      ctx.drawImage(bg, 0, 0, W, H);
    } else {
      drawFallbackBackground(ctx, 'bg_encounter_day', W, H);
    }

    // 좌하단 플레이어 (자신감 있게 손 든 포즈)
    const pImg = assets.get('player_action_quiz');
    const pX = W * 0.27;
    const pY = H * 0.56 + Math.sin(this.time * 3) * 3;
    const pSz = H * 0.42;
    if (pImg) {
      ctx.drawImage(pImg, pX - pSz / 2, pY - pSz / 2, pSz, pSz);
    } else {
      drawFallbackSprite(ctx, 'player_action_quiz', pX, pY, pSz * 0.65, this.game.state.nickname);
    }

    // 우상단 생태 연구소장
    const dImg = assets.get('npc_director_quiz');
    const dX = W * 0.71;
    const dY = H * 0.43 + Math.sin(this.time * 2.4) * 2;
    const dSz = H * 0.44;
    if (dImg) {
      ctx.drawImage(dImg, dX - dSz / 2, dY - dSz / 2, dSz, dSz);
    } else {
      drawFallbackSprite(ctx, 'npc_director_quiz', dX, dY, dSz * 0.65, '연구소장');
    }

    // 연구소장 위 3개 심사 실드 배지
    const remaining = 3 - this.qIdx;
    for (let i = 0; i < 3; i++) {
      const sx = dX - 58 + i * 58;
      const sy = dY - dSz * 0.46;
      const broken = i >= remaining;
      ctx.save();
      ctx.fillStyle = broken ? 'rgba(180,195,210,0.45)' : '#54a9ff';
      ctx.strokeStyle = '#1d2228';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx, sy, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px NeoDunggeunmo, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(broken ? '✕' : '★', sx, sy + 1);
      ctx.restore();
    }
  }

  renderUI() {
    const ui = this.game.uiLayer;
    const s = this.game.state;
    const q = this.quizzes[this.qIdx];
    const heartsStr = '❤️'.repeat(this.hearts) + '🤍'.repeat(3 - this.hearts);

    ui.innerHTML = `
      <div class="rpg-box enc-enemy-status">
        <div class="status-head">
          <strong>생태 연구소장</strong>
          <span class="tag info">최종 심사</span>
        </div>
        <div class="status-sub">문제 ${this.qIdx + 1} / 3 · 맞히면 심사 배지 클리어!</div>
      </div>

      <div class="rpg-box enc-player-status">
        <div class="status-head">
          <strong>${s.nickname}</strong>
          <span>${heartsStr}</span>
        </div>
        <div class="status-sub">에코센터 관측실 · 1~2학년 생태 퀴즈</div>
      </div>

      <div class="rpg-box quiz-panel interactive">
        ${this.feedback
          ? `
            <div style="display:flex;flex-direction:column;justify-content:space-between;height:100%;">
              <div>
                <span class="tag ${this.feedback.ok ? 'native' : 'invasive'}">${this.feedback.ok ? '정답이에요! ★' : '아쉬워요! 다시 해 볼까요?'}</span>
                <div style="font-size:1.05em;margin-top:0.45em;line-height:1.4;">${this.feedback.text}</div>
              </div>
              <div style="display:flex;justify-content:flex-end;">
                <button class="rpg-btn active" id="btn-quiz-next" style="min-width:10em;">
                  ${this.feedback.ok
                    ? (this.qIdx >= 2 ? '▶ 수료증 받기!' : '▶ 다음 문제로')
                    : '▶ 다시 고르기'
                  }
                </button>
              </div>
            </div>
          `
          : `
            <div class="quiz-question">
              <span class="tag endangered">Q${this.qIdx + 1}</span>
              <span>${q.question}</span>
            </div>
            <div class="quiz-choices">
              ${q.choices.map((c, idx) => `
                <button class="rpg-btn quiz-choice-btn" data-idx="${idx}">${c}</button>
              `).join('')}
            </div>
          `
        }
      </div>
    `;

    if (this.feedback) {
      ui.querySelector('#btn-quiz-next').addEventListener('click', () => {
        synth.playSfx('confirm');
        const wasOk = this.feedback.ok;
        this.feedback = null;
        if (wasOk) {
          this.qIdx += 1;
          this.triedCurrent = false;
          if (this.qIdx >= this.quizzes.length) {
            this.game.onChampionCleared(this.firstTryCorrect);
            return;
          }
        }
        this.renderUI();
      });
    } else {
      ui.querySelectorAll('[data-idx]').forEach((btn) => {
        btn.addEventListener('click', () => this.submitChoice(Number(btn.dataset.idx)));
      });
    }
  }

  submitChoice(idx) {
    const q = this.quizzes[this.qIdx];
    if (idx === q.answerIndex) {
      synth.playSfx('quiz_ok');
      if (!this.triedCurrent) this.firstTryCorrect += 1;
      this.feedback = { ok: true, text: q.explanation };
    } else {
      synth.playSfx('quiz_no');
      this.triedCurrent = true;
      this.hearts = Math.max(1, this.hearts - 1); // 저학년 좌절 방지: 최소 1하트 유지하며 재도전
      this.feedback = {
        ok: false,
        text: '괜찮아요! 강가에서 보살피고 촬영했던 도감 힌트를 떠올려 다시 골라 볼까요?'
      };
    }
    this.renderUI();
  }
}
