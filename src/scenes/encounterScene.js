import { SPECIES_DATA } from '../data/species.js';
import { assets } from '../engine/assetLoader.js';
import { drawFallbackBackground, drawFallbackSprite } from '../engine/fallbackRenderer.js';
import { synth } from '../audio/chiptuneSynth.js';

/**
 * 플레이어 직접 참여형 조우 씬
 * - 토종 생물: 쓰레기 줍기 / 물 깨끗이 하기 / 조용히 관찰 / 인사하고 가기 (친밀도 0 -> 100%)
 * - 외래종: 먹이 유인 / 수거망 / 도감 보기 / 물러나기 (경계심 100 -> 35% 이하 후 격리)
 * - 버튼 추천 강조(노란 배경 + ▶)는 1구역 첫 버들치 튜토리얼에서만 안내
 */
export class EncounterScene {
  constructor(game, speciesId, hotspotId) {
    this.game = game;
    this.species = SPECIES_DATA[speciesId];
    this.hotspotId = hotspotId;
    this.isNative = this.species.category === 'native';
    this.isTutorial =
      this.species.id === 'beodeulchi' && !this.game.state.ecoDex.beodeulchi;

    this.meter = this.isNative ? 20 : 100; // 토종: 친밀도, 외래종: 경계심
    this.trashCleaned = false;
    this.observed = false;
    this.message = this.species.introMsg;
    this.locked = false;
    this.finished = false;

    this.time = 0;
    this.shakeTimer = 0;
    this.sparkleTimer = 0;
    this.netAnimTimer = 0;
  }

  enter() {
    synth.playBgm('encounter');
    this.renderUI();
  }

  exit() {}

  update(dt) {
    this.time += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.sparkleTimer > 0) this.sparkleTimer = Math.max(0, this.sparkleTimer - dt);
    if (this.netAnimTimer > 0) this.netAnimTimer = Math.max(0, this.netAnimTimer - dt);
  }

  render(ctx, W, H) {
    const bgKey = this.game.state.timeOfDay === 'NIGHT' ? 'bg_encounter_night' : 'bg_encounter_day';
    const bg = assets.get(bgKey);
    if (bg) {
      ctx.drawImage(bg, 0, 0, W, H);
    } else {
      drawFallbackBackground(ctx, bgKey, W, H);
    }

    // 1) 좌하단 플레이어 뒷모습 (도구 들고 직접 참여)
    const playerKey = this.isNative ? 'player_action_care' : 'player_action_net';
    const pImg = assets.get(playerKey);
    const pBob = Math.sin(this.time * 3.5) * 3;
    const pX = W * 0.27;
    const pY = H * 0.57 + pBob;
    const pSize = H * 0.42;

    if (pImg) {
      ctx.drawImage(pImg, pX - pSize * 0.5, pY - pSize * 0.5, pSize, pSize);
    } else {
      drawFallbackSprite(ctx, playerKey, pX, pY, pSize * 0.65, this.game.state.nickname);
    }

    // 2) 우상단 생물 스프라이트
    const spImg = assets.get(this.species.spriteKey);
    const shakeX = this.shakeTimer > 0 ? Math.sin(this.time * 55) * 9 : 0;
    const floatY = Math.sin(this.time * 2.8) * 6;
    const spX = W * 0.69 + shakeX;
    const spY = H * 0.41 + floatY;
    const spSize = H * 0.34;

    if (!(this.finished && !this.isNative)) {
      if (spImg) {
        ctx.drawImage(spImg, spX - spSize * 0.5, spY - spSize * 0.5, spSize, spSize);
      } else {
        drawFallbackSprite(ctx, this.species.spriteKey, spX, spY, spSize * 0.72, this.species.name);
      }
    }

    // 3) 토종 조우 시 물에 떠 있는 페트병 쓰레기 소품
    if (this.isNative && !this.trashCleaned) {
      const bottle = assets.get('prop_trash_bottle');
      const bx = W * 0.78;
      const by = H * 0.53 + Math.sin(this.time * 4) * 3;
      const bSize = H * 0.11;
      if (bottle) {
        ctx.drawImage(bottle, bx - bSize / 2, by - bSize / 2, bSize, bSize);
      } else {
        drawFallbackSprite(ctx, 'prop_trash_bottle', bx, by, bSize * 0.8, '병');
      }
    }

    // 4) 하트 / 반짝임 이펙트
    if (this.sparkleTimer > 0) {
      ctx.save();
      ctx.font = 'bold 34px NeoDunggeunmo, sans-serif';
      ctx.textAlign = 'center';
      const lift = (1 - this.sparkleTimer) * 45;
      ctx.fillText(this.isNative ? '💖 ✨' : '✨', spX, spY - spSize * 0.38 - lift);
      ctx.restore();
    }

    // 5) 수거망 성공 이펙트
    if (this.netAnimTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#ffe37a';
      ctx.lineWidth = 6;
      const radius = spSize * 0.38 * (0.6 + this.netAnimTimer * 0.5);
      ctx.beginPath();
      ctx.arc(spX, spY, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  getTutorialGuideAction() {
    if (!this.isTutorial || this.finished) return null;
    if (!this.trashCleaned) return 'trash';
    if (!this.observed) return 'observe';
    return 'clean';
  }

  renderUI() {
    const ui = this.game.uiLayer;
    const s = this.game.state;
    const heartsStr = '❤️'.repeat(s.player.hearts) + '🤍'.repeat(s.player.maxHearts - s.player.hearts);
    const barClass = this.isNative
      ? ''
      : (this.meter <= 35 ? 'warn' : 'danger');
    const netReady = !this.isNative && this.meter <= 35;

    // 1구역 첫 버들치 튜토리얼에서만 추천 행동 강조
    const guideAct = this.getTutorialGuideAction();
    const isGuide = (act) => guideAct === act;

    ui.innerHTML = `
      <div class="rpg-box enc-enemy-status">
        <div class="status-head">
          <strong>${this.species.name}</strong>
          <span class="tag ${this.species.category}">${this.species.categoryLabel}</span>
        </div>
        <div style="display:flex;align-items:center;gap:0.5em;font-size:0.8em;">
          <span>${this.isNative ? '친밀도' : '경계심'}</span>
          <div class="pixel-bar" style="flex:1;">
            <div class="pixel-bar-fill ${barClass}" style="width:${this.meter}%"></div>
          </div>
          <span>${this.meter}%</span>
        </div>
      </div>

      <div class="rpg-box enc-player-status">
        <div class="status-head">
          <strong>${s.nickname}</strong>
          <span>${heartsStr}</span>
        </div>
        <div class="status-sub">
          ${this.isNative ? '🔍 돋보기 · 집게 준비 완료' : `🥅 수거망 보유 · ${netReady ? '지금 격리 가능!' : '경계심 35% 이하로 낮추기'}`}
        </div>
      </div>

      <div class="enc-bottom">
        <div class="rpg-box enc-msg-box interactive" id="enc-msg">
          <div>${this.message}</div>
          ${this.finished ? '<div class="dialogue-next">터치해서 강가로 돌아가기 ▼</div>' : ''}
        </div>
        <div class="rpg-box enc-cmd-box interactive">
          ${this.isNative
            ? `
              <button class="rpg-btn ${isGuide('trash') ? 'recommended' : ''}" data-act="trash" ${this.locked || this.finished ? 'disabled' : ''}>${isGuide('trash') ? '▶ ' : ''}쓰레기 줍기</button>
              <button class="rpg-btn ${isGuide('clean') ? 'recommended' : ''}" data-act="clean" ${this.locked || this.finished ? 'disabled' : ''}>${isGuide('clean') ? '▶ ' : ''}물 깨끗이</button>
              <button class="rpg-btn ${isGuide('observe') ? 'recommended' : ''}" data-act="observe" ${this.locked || this.finished ? 'disabled' : ''}>${isGuide('observe') ? '▶ ' : ''}조용히 관찰</button>
              <button class="rpg-btn ${this.finished ? 'recommended' : ''}" data-act="leave" ${this.locked ? 'disabled' : ''}>${this.finished ? '▶ 돌아가기' : '인사하고 가기'}</button>
            `
            : `
              <button class="rpg-btn" data-act="lure" ${this.locked || this.finished ? 'disabled' : ''}>먹이 유인</button>
              <button class="rpg-btn" data-act="net" ${this.locked || this.finished ? 'disabled' : ''}>수거망 격리</button>
              <button class="rpg-btn" data-act="hint" ${this.locked || this.finished ? 'disabled' : ''}>도감 힌트</button>
              <button class="rpg-btn ${this.finished ? 'recommended' : ''}" data-act="leave" ${this.locked ? 'disabled' : ''}>${this.finished ? '▶ 돌아가기' : '물러나기'}</button>
            `
          }
        </div>
      </div>
    `;

    ui.querySelectorAll('[data-act]').forEach((btn) => {
      btn.addEventListener('click', () => this.handleAction(btn.dataset.act));
    });

    if (this.finished) {
      ui.querySelector('#enc-msg').addEventListener('click', () => this.finishReturn());
    }
  }

  handleAction(act) {
    if (this.locked) return;
    if (act === 'leave') {
      synth.playSfx('cancel');
      this.finishReturn();
      return;
    }

    if (this.isNative) {
      this.handleNativeAction(act);
    } else {
      this.handleInvasiveAction(act);
    }
  }

  handleNativeAction(act) {
    let gain = 0;
    if (act === 'trash') {
      if (this.trashCleaned) {
        this.message = '주변 쓰레기는 이미 다 주웠어요! 물을 깨끗이 하거나 돋보기로 관찰해 볼까요?';
        synth.playSfx('blip');
        this.renderUI();
        return;
      }
      this.trashCleaned = true;
      gain = 45;
      this.message = this.species.careMsg.trash;
    } else if (act === 'clean') {
      gain = 35;
      this.message = this.species.careMsg.clean;
    } else if (act === 'observe') {
      this.observed = true;
      gain = 35;
      this.message = this.species.careMsg.observe;
    }

    synth.playSfx('care');
    this.sparkleTimer = 1.0;
    this.meter = Math.min(100, this.meter + gain);

    if (this.meter >= 100) {
      this.finished = true;
      this.message = this.species.completeMsg;
      this.game.onEncounterComplete(this.species.id, 'CARED', this.hotspotId);
      synth.playSfx('success');
    }
    this.renderUI();
  }

  handleInvasiveAction(act) {
    if (act === 'hint') {
      synth.playSfx('blip');
      this.message = `📖 [도감 힌트] ${this.species.hint}`;
      this.renderUI();
      return;
    }

    if (act === 'lure') {
      synth.playSfx('lure');
      this.shakeTimer = 0.35;
      const drop = 35 + Math.floor(Math.random() * 12);
      this.meter = Math.max(10, this.meter - drop);

      if (this.meter <= 35) {
        this.message = `${this.species.lureMsg} 지금 [수거망 격리]를 눌러 안전하게 옮겨요!`;
      } else {
        this.message = `${this.species.lureMsg} 한 번 더 유인하면 안전하게 격리할 수 있어요!`;
      }
      this.renderUI();
      return;
    }

    if (act === 'net') {
      if (this.meter > 35) {
        synth.playSfx('hurt');
        this.shakeTimer = 0.45;
        this.game.damagePlayer(1);
        this.message = `${this.species.failNetMsg} (${this.species.splashMsg})`;
        if (this.game.state.player.hearts <= 0) {
          this.finished = true;
          this.message = '체력이 다 떨어졌어요! 잠시 벤치에서 쉬고 다시 도전해요.';
          this.game.state.player.hearts = this.game.state.player.maxHearts;
        }
        this.renderUI();
        return;
      }

      // 안전 격리 성공!
      synth.playSfx('success');
      this.netAnimTimer = 1.0;
      this.meter = 0;
      this.finished = true;
      this.message = this.species.successMsg;
      this.game.onEncounterComplete(this.species.id, 'ISOLATED', this.hotspotId);
      this.renderUI();
    }
  }

  finishReturn() {
    this.game.returnToOverworld();
  }
}
