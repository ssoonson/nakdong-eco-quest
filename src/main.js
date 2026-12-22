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
    this.shell = document.getElementById('stage-shell');
    this.view = { x0: 0, x1: 1, labelScale: 1, pxUnit: 1 }; // 화면에 보이는 가로 범위 등 (씬에서 사용)

    this.state = createInitialState();
    this.currentScene = null;
    this.lastTime = 0;
    this.toastTimer = null;

    this.bindEvents();
    this.layout();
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

    window.addEventListener('resize', () => this.layout());

    const toNorm = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        nx: (clientX - rect.left) / rect.width,
        ny: (clientY - rect.top) / rect.height
      };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!e.isPrimary) return; // 두 번째 손가락·손바닥 터치 무시
      const { nx, ny } = toNorm(e.clientX, e.clientY);
      this.currentScene?.onCanvasPointerDown?.(nx, ny);
    });

    // 지도를 누른 손가락을 뗄 때, 방금 새로 뜬 버튼까지 눌리는 것을 방지
    this.canvas.addEventListener('touchend', (e) => e.preventDefault(), { passive: false });

    this.canvas.addEventListener('pointermove', (e) => {
      const { nx, ny } = toNorm(e.clientX, e.clientY);
      this.currentScene?.onCanvasPointerMove?.(nx, ny);
    });
  }

  /**
   * 화면 크기에 따라 배치 모드 결정
   * - wide: 태블릿 가로·PC / compact: 폰 가로 / portrait: 세로 화면
   */
  layout() {
    const W = this.shell.clientWidth;
    const H = this.shell.clientHeight;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const mode = W < H * 0.95 ? 'portrait' : (H < 540 ? 'compact' : 'wide');
    this.shell.className = `mode-${mode}`;

    const stageW = Math.min(W, (H * 16) / 9);
    let fs;
    if (mode === 'portrait') fs = clamp(W * 0.044, 15, 24);
    else if (mode === 'compact') fs = clamp(H * 0.045, 15, 20);
    else fs = clamp(stageW * 0.0175, 16, 26);

    const ui = this.uiLayer;
    ui.style.fontSize = `${fs.toFixed(1)}px`;
    if (mode === 'wide') {
      const stageH = (stageW * 9) / 16;
      ui.style.inset = `${(H - stageH) / 2}px ${(W - stageW) / 2}px`;
    } else {
      ui.style.inset = ''; // CSS에서 노치 영역만 제외하고 전체 화면 사용
    }
    this.screen = { W, H, mode, fs, uiTop: ui.offsetTop };
    this.updateView();
  }

  /** 씬 종류(scene.viewType)에 맞춰 캔버스 크기·위치 조정. 세로 화면 지도는 주인공을 따라감 */
  updateView() {
    const { W, H, mode, fs, uiTop } = this.screen;
    const type = this.currentScene?.viewType || 'cover';
    let cw = Math.min(W, (H * 16) / 9);
    let left = (W - cw) / 2;
    let top = (H - (cw * 9) / 16) / 2;

    if (type === 'cover' && mode !== 'wide') {
      cw = Math.max(W, (H * 16) / 9);
      left = (W - cw) / 2;
      top = (H - (cw * 9) / 16) / 2;
    } else if (mode === 'portrait') {
      top = uiTop + fs * (type === 'map' ? 7 : 7.2);
      const zoom = { map: 2.1, battle: 1.3 }[type] || 1;
      const maxH = H - top - fs * 9.5;
      cw = Math.max(W, Math.min(W * zoom, (maxH * 16) / 9));
      const focus = type === 'map' ? this.state.player.x : 0.48;
      left = Math.round(Math.max(W - cw, Math.min(0, W / 2 - focus * cw)));
    }

    const ch = (cw * 9) / 16;
    const key = `${cw.toFixed(1)}|${left.toFixed(1)}|${top.toFixed(1)}`;
    if (key === this.viewKey) return;
    this.viewKey = key;
    this.canvas.style.width = `${cw}px`;
    this.canvas.style.height = `${ch}px`;
    this.canvas.style.transform = `translate(${left}px, ${top}px)`;
    this.shell.style.setProperty('--below', `${top + ch - uiTop}px`);
    this.view = {
      x0: Math.max(0, -left / cw),
      x1: Math.min(1, (W - left) / cw),
      labelScale: Math.max(1, Math.min(2.2, 1100 / cw)), // 작은 화면에서도 지도 글자가 13px 안팎
      pxUnit: 1280 / cw // 화면 1px = 캔버스 몇 px
    };
  }

  setScene(scene) {
    this.currentScene?.exit?.();
    this.currentScene = scene;
    this.uiLayer.innerHTML = '';
    this.updateView();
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
    this.updateView();
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.currentScene?.render?.(this.ctx, this.canvas.width, this.canvas.height);

    requestAnimationFrame((nextTs) => this.loop(nextTs));
  }
}

const app = new NakdongEcoQuestApp();
app.init();
