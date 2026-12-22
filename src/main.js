import { PHASE1_ASSET_KEYS } from './data/assetManifest.js';
import { assets } from './engine/assetLoader.js';
import {
  createInitialState,
  saveGame,
  loadGame,
  clearSaveData
} from './engine/storage.js';
import { TitleScene } from './scenes/titleScene.js';
import { OverworldScene } from './scenes/overworldScene.js';
import { EncounterScene } from './scenes/encounterScene.js';
import { renderEcoGearModal } from './ui/ecoGearModal.js';
import { synth } from './audio/chiptuneSynth.js';

class NakdongEcoQuestApp {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.uiLayer = document.getElementById('ui-layer');

    this.state = createInitialState();
    this.currentScene = null;
    this.lastTime = 0;
    this.toastTimer = null;

    this.bindEvents();
  }

  async init() {
    this.uiLayer.innerHTML = `
      <div class="modal-backdrop">
        <div class="rpg-box" style="padding:1.2em 2em;text-align:center;">
          🌿 낙동강 생태 지킴이 준비 중...
        </div>
      </div>
    `;

    await assets.preloadKeys(PHASE1_ASSET_KEYS);
    this.setScene(new TitleScene(this));
    requestAnimationFrame((ts) => this.loop(ts));
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      this.currentScene?.onKeyDown?.(e);
    });
    window.addEventListener('keyup', (e) => {
      this.currentScene?.onKeyUp?.(e);
    });

    const toNorm = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        nx: (clientX - rect.left) / rect.width,
        ny: (clientY - rect.top) / rect.height
      };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const { nx, ny } = toNorm(e.clientX, e.clientY);
      this.currentScene?.onCanvasPointerDown?.(nx, ny);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const { nx, ny } = toNorm(e.clientX, e.clientY);
      this.currentScene?.onCanvasPointerMove?.(nx, ny);
    });
  }

  setScene(scene) {
    this.currentScene?.exit?.();
    this.currentScene = scene;
    this.uiLayer.innerHTML = '';
    this.currentScene.enter?.();
  }

  startNewGame(nickname) {
    this.state = createInitialState(nickname);
    this.autoSave();
    this.setScene(new OverworldScene(this));
  }

  continueSavedGame() {
    const loaded = loadGame();
    this.state = loaded || createInitialState();
    this.setScene(new OverworldScene(this));
  }

  startEncounter(speciesId, hotspotId) {
    this.setScene(new EncounterScene(this, speciesId, hotspotId));
  }

  returnToOverworld() {
    const ow = new OverworldScene(this);
    this.setScene(ow);
    this.checkPhase1Completion();
  }

  onEncounterComplete(speciesId, status, hotspotId) {
    this.state.ecoDex[speciesId] = status;
    if (hotspotId && !this.state.clearedHotspots.includes(hotspotId)) {
      this.state.clearedHotspots.push(hotspotId);
    }

    if (status === 'CARED') {
      this.state.stats.nativeCareCount += 1;
      this.state.player.hearts = this.state.player.maxHearts;
      this.addZoneHealth(this.state.zoneId, this.state.zoneId === 'zone1' ? 30 : 20);
    } else if (status === 'ISOLATED') {
      this.state.stats.invasiveIsolateCount += 1;
      this.addZoneHealth(this.state.zoneId, 20);
    }
    this.autoSave();
  }

  addZoneHealth(zoneId, amount) {
    const cur = this.state.ecoHealth[zoneId] || 0;
    this.state.ecoHealth[zoneId] = Math.min(100, cur + amount);
  }

  damagePlayer(amount) {
    this.state.player.hearts = Math.max(0, this.state.player.hearts - amount);
  }

  autoSave() {
    this.state.savedAt = saveGame(this.state);
  }

  openEcoGear(initialTab, onClose) {
    renderEcoGearModal(this.uiLayer, this.state, {
      initialTab,
      getMissionText: () =>
        this.currentScene?.getMissionText ? this.currentScene.getMissionText() : '',
      onToggleTime: (t) => {
        this.state.timeOfDay = t;
        this.autoSave();
      },
      onManualSave: () => {
        this.autoSave();
        this.showToast('탐험 기록을 저장했어요!');
      },
      onResetGame: () => {
        clearSaveData();
        this.setScene(new TitleScene(this));
      },
      onClose
    });
  }

  checkPhase1Completion() {
    const s = this.state;
    const stonesCleared = s.clearedObstacles.includes('z2_polluted_stones');
    if (s.ecoHealth.zone2 >= 80 && stonesCleared) {
      s.phase1Completed = true;
      if (!s.phase1PopupShown) {
        s.phase1PopupShown = true;
        this.autoSave();
        this.showPhase1ClearModal();
      }
    }
  }

  showPhase1ClearModal() {
    synth.playSfx('success');
    const s = this.state;
    const portraitUrl = assets.getUrl('player_portrait');
    const dexCount = Object.keys(s.ecoDex).length;

    const modal = document.createElement('div');
    modal.className = 'modal-backdrop interactive';
    modal.innerHTML = `
      <div class="rpg-box clear-card">
        <span class="tag endangered">★ Phase 1 임무 완료 ★</span>
        <h2 style="margin:0.15em 0;font-size:1.5em;">화명 대천천을 되살려 냈어요!</h2>
        ${portraitUrl ? `<img src="${portraitUrl}" alt="지킴이" style="width:96px;height:96px;image-rendering:pixelated;" />` : ''}
        <div style="font-size:0.92em;line-height:1.5;">
          <strong>${s.nickname}</strong> 지킴이 덕분에 대천천 상류와 화명 대천천이 아주 깨끗해졌어요!<br/>
          다음 <strong>Phase 2</strong>에서는 화명생태공원 · 을숙도 수달 촬영 · 연구소장 최종 퀴즈가 열립니다.
        </div>
        <div class="clear-stats">
          <div class="clear-stat-box">1구역 건강도<br/><strong>${s.ecoHealth.zone1}%</strong></div>
          <div class="clear-stat-box">2구역 건강도<br/><strong>${s.ecoHealth.zone2}%</strong></div>
          <div class="clear-stat-box">생태 도감<br/><strong>${dexCount} / 13</strong></div>
        </div>
        <div style="display:flex;gap:0.8em;margin-top:0.3em;">
          <button class="rpg-btn active" id="btn-keep-play">▶ 계속 탐험하기</button>
          <button class="rpg-btn" id="btn-restart-all">🔄 처음부터</button>
        </div>
      </div>
    `;
    modal.querySelector('#btn-keep-play').addEventListener('click', () => {
      synth.playSfx('confirm');
      modal.remove();
    });
    modal.querySelector('#btn-restart-all').addEventListener('click', () => {
      synth.playSfx('cancel');
      clearSaveData();
      this.setScene(new TitleScene(this));
    });
    this.uiLayer.appendChild(modal);
  }

  showToast(text) {
    const old = this.uiLayer.querySelector('.toast-msg');
    if (old) old.remove();
    const div = document.createElement('div');
    div.className = 'toast-msg';
    div.textContent = text;
    this.uiLayer.appendChild(div);
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => div.remove(), 2200);
  }

  loop(ts) {
    const dt = Math.min(0.05, (ts - this.lastTime) / 1000 || 0.016);
    this.lastTime = ts;

    this.currentScene?.update?.(dt);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.currentScene?.render?.(this.ctx, this.canvas.width, this.canvas.height);

    requestAnimationFrame((nextTs) => this.loop(nextTs));
  }
}

const app = new NakdongEcoQuestApp();
app.init();
