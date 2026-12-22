import { PHASE1_ASSET_KEYS, PHASE2_ASSET_KEYS } from './data/assetManifest.js';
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
import { CameraScene } from './scenes/cameraScene.js';
import { ChampionScene } from './scenes/championScene.js';
import { CertificateScene } from './scenes/certificateScene.js';
import { renderEcoGearModal } from './ui/ecoGearModal.js';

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

    // 1단계 핵심 에셋 먼저 로드해 빠르게 시작하고, 나머지는 백그라운드에서 이어서 로드
    await assets.preloadKeys(PHASE1_ASSET_KEYS);
    assets.preloadKeys(PHASE2_ASSET_KEYS);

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

  goToTitle() {
    this.setScene(new TitleScene(this));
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

  startCamera(speciesId, hotspotId) {
    this.setScene(new CameraScene(this, speciesId, hotspotId));
  }

  startChampion() {
    this.setScene(new ChampionScene(this));
  }

  showCertificate() {
    this.setScene(new CertificateScene(this));
  }

  returnToOverworld() {
    this.setScene(new OverworldScene(this));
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
      this.addZoneHealth(this.state.zoneId, speciesId === 'nutria' ? 25 : 20);
    }
    this.autoSave();
  }

  onPhotoComplete(speciesId, hotspotId) {
    this.state.ecoDex[speciesId] = 'PHOTOGRAPHED';
    if (hotspotId && !this.state.clearedHotspots.includes(hotspotId)) {
      this.state.clearedHotspots.push(hotspotId);
    }
    this.state.stats.photoCount = (this.state.stats.photoCount || 0) + 1;
    this.addZoneHealth(this.state.zoneId, 15);
    this.autoSave();
  }

  onChampionCleared(firstTryCorrect) {
    this.state.finalCleared = true;
    this.state.stats.quizFirstTryCorrect = Math.max(
      this.state.stats.quizFirstTryCorrect || 0,
      firstTryCorrect
    );
    this.autoSave();
    this.showCertificate();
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
