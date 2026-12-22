import { MAPS_DATA } from '../data/maps.js';
import { assets } from '../engine/assetLoader.js';
import { drawFallbackBackground, drawFallbackSprite } from '../engine/fallbackRenderer.js';
import {
  isPointWalkable,
  findPathOnMap,
  findNearbyInteractable,
  findTappedTarget
} from '../engine/fixedMapEngine.js';
import { synth } from '../audio/chiptuneSynth.js';

export class OverworldScene {
  constructor(game) {
    this.game = game;
    this.time = 0;
    this.keys = {};
    this.pathQueue = []; // [{ x, y }, ...]
    this.pendingInteract = null;
    this.tapRing = null;
    this.dialogueQueue = [];
    this.activeDialogue = null;
    this.modalOpen = false;
    this.isMoving = false;

    // Debug 좌표 편집기 상태 (`D` 키 또는 상단 🛠 버튼)
    this.debugMode = false;
    this.debugHover = { x: 0, y: 0 };
    this.debugPoints = [];

    // 밤 반딧불이 입자
    this.fireflies = Array.from({ length: 18 }, () => ({
      x: Math.random(),
      y: Math.random(),
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.6
    }));
  }

  get map() {
    return MAPS_DATA[this.game.state.zoneId] || MAPS_DATA.zone1;
  }

  enter() {
    this.pathQueue = [];
    this.pendingInteract = null;
    this.playZoneBgm();
    this.renderHUD();

    if (this.game.state.zoneId === 'zone1' && !this.game.state.talkedDirectorZone1) {
      this.game.state.talkedDirectorZone1 = true;
      this.game.state.tools.ecoCamera = true;
      this.game.autoSave();
      this.queueDialogues([
        {
          speaker: '생태 연구소장',
          text: `안녕, ${this.game.state.nickname}! 금정산 계곡 대천천 상류에 잘 왔어요.`
        },
        {
          speaker: '생태 연구소장',
          text: '가고 싶은 곳을 손가락으로 톡 누르거나 방향키로 움직여 봐요! 먼저 물가의 [버들치]를 보살펴 줄까요?'
        }
      ]);
    }
  }

  exit() {
    this.keys = {};
    this.pathQueue = [];
    this.pendingInteract = null;
  }

  playZoneBgm() {
    synth.playBgm(this.game.state.timeOfDay === 'NIGHT' ? 'night' : 'field');
  }

  onKeyDown(e) {
    if (e.key === 'd' || e.key === 'D') {
      this.debugMode = !this.debugMode;
      this.renderHUD();
      return;
    }
    if (this.modalOpen) return;

    if (this.activeDialogue) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        this.advanceDialogue();
      }
      return;
    }

    const k = e.key.toLowerCase();
    this.keys[k] = true;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault();
      this.pathQueue = [];
      this.pendingInteract = null;
    }

    if (e.key === 'Enter' || e.key === ' ' || k === 'z') {
      e.preventDefault();
      this.tryInteractNearby();
    } else if (e.key === 'Escape' || k === 'x') {
      this.openEcoGear('dex');
    }
  }

  onKeyUp(e) {
    this.keys[e.key.toLowerCase()] = false;
  }

  onCanvasPointerDown(nx, ny) {
    synth.unlock();
    if (this.modalOpen) return;

    if (this.debugMode) {
      const pt = { x: Number(nx.toFixed(3)), y: Number(ny.toFixed(3)) };
      this.debugPoints.push(pt);
      this.renderHUD();
      return;
    }

    if (this.activeDialogue) {
      this.advanceDialogue();
      return;
    }

    const p = this.game.state.player;
    const tapped = findTappedTarget(
      this.map,
      nx,
      ny,
      this.game.state.clearedObstacles,
      this.game.state.clearedHotspots
    );

    if (tapped) {
      const tx = tapped.data.x;
      const ty = tapped.data.y;
      const dist = Math.hypot(p.x - tx, p.y - ty);
      if (dist <= (tapped.data.radius || 0.06) + 0.055) {
        this.executeInteraction(tapped);
        return;
      }
      const path = findPathOnMap(this.map, p.x, p.y, tx, ty, this.game.state.clearedObstacles);
      this.pathQueue = path;
      this.pendingInteract = tapped;
      this.tapRing = { x: tx, y: ty, ttl: 0.45 };
      synth.playSfx('blip');
      return;
    }

    // 일반 터치 이동 (A* 길찾기로 다리·길을 따라 자연스럽게 이동)
    const path = findPathOnMap(this.map, p.x, p.y, nx, ny, this.game.state.clearedObstacles);
    this.pathQueue = path;
    this.pendingInteract = null;
    this.tapRing = { x: nx, y: ny, ttl: 0.45 };
  }

  onCanvasPointerMove(nx, ny) {
    this.debugHover = { x: Number(nx.toFixed(3)), y: Number(ny.toFixed(3)) };
    if (this.debugMode) {
      const span = this.game.uiLayer.querySelector('#dbg-coords');
      if (span) span.textContent = `${this.debugHover.x}, ${this.debugHover.y}`;
    }
  }

  update(dt) {
    this.time += dt;
    if (this.tapRing) {
      this.tapRing.ttl -= dt;
      if (this.tapRing.ttl <= 0) this.tapRing = null;
    }
    if (this.modalOpen || this.activeDialogue) {
      this.isMoving = false;
      return;
    }

    const p = this.game.state.player;
    const speed = 0.25;
    let dx = 0;
    let dy = 0;

    if (this.keys['arrowup']) dy -= 1;
    if (this.keys['arrowdown']) dy += 1;
    if (this.keys['arrowleft']) dx -= 1;
    if (this.keys['arrowright']) dx += 1;

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      this.applyMovement((dx / len) * speed * dt, (dy / len) * speed * dt);
    } else if (this.pathQueue.length > 0) {
      const wp = this.pathQueue[0];
      const vx = wp.x - p.x;
      const vy = wp.y - p.y;
      const dist = Math.hypot(vx, vy);

      if (dist <= 0.015) {
        this.pathQueue.shift();
        if (this.pathQueue.length === 0) {
          this.isMoving = false;
          if (this.pendingInteract) {
            const target = this.pendingInteract;
            this.pendingInteract = null;
            const dTarget = Math.hypot(p.x - target.data.x, p.y - target.data.y);
            if (dTarget <= (target.data.radius || 0.06) + 0.09) {
              this.executeInteraction(target);
            }
          }
        }
      } else {
        const step = Math.min(dist, speed * dt);
        const moved = this.applyMovement((vx / dist) * step, (vy / dist) * step);
        if (!moved) {
          this.pathQueue = [];
          this.isMoving = false;
          if (this.pendingInteract) {
            const target = this.pendingInteract;
            this.pendingInteract = null;
            if (Math.hypot(p.x - target.data.x, p.y - target.data.y) < 0.14) {
              this.executeInteraction(target);
            }
          }
        }
      }
    } else {
      this.isMoving = false;
    }

    // 워프 지점 근접 자동 이동
    for (const hs of this.map.hotspots) {
      if (hs.type === 'WARP') {
        const d = Math.hypot(p.x - hs.x, p.y - hs.y);
        if (d < 0.042) {
          this.handleWarp(hs);
          break;
        }
      }
    }
  }

  applyMovement(dx, dy) {
    const p = this.game.state.player;
    const map = this.map;
    const cleared = this.game.state.clearedObstacles;

    if (Math.abs(dx) > Math.abs(dy)) {
      p.facing = dx > 0 ? 'RIGHT' : 'LEFT';
    } else if (Math.abs(dy) > 0.0001) {
      p.facing = dy > 0 ? 'DOWN' : 'UP';
    }

    const nx = p.x + dx;
    const ny = p.y + dy;

    if (isPointWalkable(map, nx, ny, cleared)) {
      p.x = nx;
      p.y = ny;
      this.isMoving = true;
      return true;
    }
    if (Math.abs(dx) > 0.0001 && isPointWalkable(map, nx, p.y, cleared)) {
      p.x = nx;
      this.isMoving = true;
      return true;
    }
    if (Math.abs(dy) > 0.0001 && isPointWalkable(map, p.x, ny, cleared)) {
      p.y = ny;
      this.isMoving = true;
      return true;
    }

    this.isMoving = false;
    return false;
  }

  tryInteractNearby() {
    const p = this.game.state.player;
    const target = findNearbyInteractable(
      this.map,
      p.x,
      p.y,
      this.game.state.clearedObstacles,
      this.game.state.clearedHotspots
    );
    if (target) {
      this.executeInteraction(target);
    }
  }

  executeInteraction(target) {
    if (target.kind === 'OBSTACLE') {
      const obs = target.data;
      if (obs.requiredTool && this.game.state.tools[obs.requiredTool]) {
        synth.playSfx('purify');
        this.game.state.clearedObstacles.push(obs.id);
        this.game.addZoneHealth(this.map.id, 15);
        this.game.autoSave();
        this.queueDialogues([
          {
            speaker: '환경 정화',
            text: obs.clearMsg,
            onDone: () => this.game.checkPhase1Completion()
          }
        ]);
      } else {
        synth.playSfx('cancel');
        this.queueDialogues([{ speaker: '안내', text: obs.blockedMsg }]);
      }
      return;
    }

    const hs = target.data;
    if (hs.type === 'NPC') {
      this.handleDirectorTalk();
    } else if (hs.type === 'BENCH') {
      synth.playSfx('care');
      this.game.state.player.hearts = this.game.state.player.maxHearts;
      this.game.autoSave();
      this.renderHUD();
      this.queueDialogues([
        { speaker: '관찰 벤치', text: '시원한 계곡 바람을 쐬며 쉬었어요! 체력(❤️❤️❤️)이 모두 회복됐어요.' }
      ]);
    } else if (hs.type === 'ENCOUNTER') {
      synth.playSfx('confirm');
      this.game.startEncounter(hs.speciesId, hs.id);
    } else if (hs.type === 'WARP') {
      this.handleWarp(hs);
    }
  }

  handleDirectorTalk() {
    const s = this.game.state;
    synth.playSfx('confirm');
    if (s.zoneId === 'zone1') {
      if (!s.ecoDex.beodeulchi) {
        this.queueDialogues([
          { speaker: '생태 연구소장', text: '물가에서 반짝이는 [버들치]를 톡 눌러 봐요! 쓰레기를 줍고 보살펴 주면 친해질 수 있어요.' }
        ]);
      } else {
        this.queueDialogues([
          { speaker: '생태 연구소장', text: '우와, 버들치와 금세 친해졌네요! 이제 나무다리를 건너 오른쪽 길로 [화명 대천천(2구역)]에 가 볼까요?' }
        ]);
      }
      return;
    }

    if (!s.tools.waterKit) {
      if (s.stats.invasiveIsolateCount >= 1) {
        s.tools.waterKit = true;
        this.game.autoSave();
        synth.playSfx('purify');
        this.queueDialogues([
          { speaker: '생태 연구소장', text: `대단해요, ${s.nickname}! 외래종을 수거망으로 안전하게 격리했군요!` },
          { speaker: '생태 연구소장', text: '이제 이 [수질 정화 키트]를 줄게요! 뿌연 거품이 낀 징검다리를 톡 눌러 깨끗이 정화해 봐요.' }
        ]);
      } else {
        this.queueDialogues([
          { speaker: '생태 연구소장', text: '화명 대천천에 외래종 [큰입배스]와 [붉은귀거북]이 들어왔어요.' },
          { speaker: '생태 연구소장', text: '먼저 외래종을 1마리 이상 격리해 오면, 오염된 징검다리를 치울 [수질 정화 키트]를 줄게요!' }
        ]);
      }
    } else if (!s.clearedObstacles.includes('z2_polluted_stones')) {
      this.queueDialogues([
        { speaker: '생태 연구소장', text: '[수질 정화 키트]가 있어요! 오염된 징검다리를 톡 눌러 깨끗이 정화하고 건너편도 살펴봐요.' }
      ]);
    } else if (s.ecoHealth.zone2 < 80) {
      this.queueDialogues([
        { speaker: '생태 연구소장', text: `징검다리가 반짝반짝해졌어요! 이제 화명 대천천 건강도를 80%까지 올려 볼까요? (현재 ${s.ecoHealth.zone2}%)` }
      ]);
    } else {
      this.queueDialogues([
        { speaker: '생태 연구소장', text: `최고예요, ${s.nickname}! 화명 대천천을 아주 건강하게 되살려 주었어요!` }
      ]);
    }
  }

  handleWarp(hs) {
    const s = this.game.state;
    if (hs.targetZone === 'zone2' && !s.ecoDex.beodeulchi) {
      synth.playSfx('cancel');
      s.player.x = Math.min(s.player.x, 0.84);
      this.pathQueue = [];
      this.pendingInteract = null;
      this.queueDialogues([
        { speaker: '안내', text: '화명 대천천으로 가기 전에, 먼저 계곡의 토종 친구 [버들치]를 보살펴 주세요!' }
      ]);
      return;
    }

    synth.playSfx('warp');
    s.zoneId = hs.targetZone;
    s.player.x = hs.targetSpawn.x;
    s.player.y = hs.targetSpawn.y;
    this.pathQueue = [];
    this.pendingInteract = null;
    this.game.autoSave();
    this.renderHUD();
    this.game.showToast(`${this.map.name}에 도착했어요!`);
  }

  queueDialogues(items) {
    this.dialogueQueue.push(...items);
    if (!this.activeDialogue) {
      this.advanceDialogue();
    }
  }

  advanceDialogue() {
    if (this.activeDialogue && this.activeDialogue.onDone) {
      const cb = this.activeDialogue.onDone;
      this.activeDialogue = null;
      cb();
      if (this.dialogueQueue.length === 0) {
        this.renderHUD();
        return;
      }
    }
    this.activeDialogue = this.dialogueQueue.shift() || null;
    if (this.activeDialogue) synth.playSfx('blip');
    this.renderHUD();
  }

  getMissionText() {
    const s = this.game.state;
    if (s.zoneId === 'zone1') {
      if (!s.ecoDex.beodeulchi) return '계곡 물가의 [버들치]를 톡 눌러 보살펴 주세요!';
      return '오른쪽 다리를 건너 [화명 대천천(2구역)]으로 이동해요!';
    }
    if (s.phase1Completed) return 'Phase 1 완료! 자유롭게 강을 탐험하거나 도감을 확인해요.';
    if (!s.tools.waterKit) {
      return s.stats.invasiveIsolateCount >= 1
        ? '중앙섬 [생태 연구소장]에게 수질 정화 키트를 받아요!'
        : '외래종(큰입배스·붉은귀거북)을 1마리 이상 격리해요!';
    }
    if (!s.clearedObstacles.includes('z2_polluted_stones')) {
      return '오염된 징검다리를 톡 눌러 수질 정화 키트로 치워요!';
    }
    return `화명 대천천 강 건강도 80% 달성하기! (현재 ${s.ecoHealth.zone2}%)`;
  }

  openEcoGear(tab = 'dex') {
    this.modalOpen = true;
    this.pathQueue = [];
    this.pendingInteract = null;
    this.game.openEcoGear(tab, () => {
      this.modalOpen = false;
      this.playZoneBgm();
      this.renderHUD();
    });
  }

  render(ctx, W, H) {
    const map = this.map;
    const bg = assets.get(map.bgKey);
    if (bg) {
      ctx.drawImage(bg, 0, 0, W, H);
    } else {
      drawFallbackBackground(ctx, map.bgKey, W, H);
    }

    // 1) 생물 조우 및 워프 마커
    for (const hs of map.hotspots) {
      if (hs.type === 'ENCOUNTER' && this.game.state.clearedHotspots.includes(hs.id)) continue;
      const hx = hs.x * W;
      const hy = hs.y * H;

      if (hs.type === 'ENCOUNTER') {
        const pulse = 1 + Math.sin(this.time * 5) * 0.16;
        ctx.save();
        ctx.strokeStyle = hs.markerKind === 'native' ? '#7dffb2' : '#ff8a7a';
        ctx.fillStyle = hs.markerKind === 'native' ? 'rgba(82, 224, 134, 0.25)' : 'rgba(235, 92, 92, 0.26)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(hx, hy, 28 * pulse, 15 * pulse, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const floatY = Math.sin(this.time * 4) * 4;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#1d2228';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(hx - 15, hy - 44 + floatY, 30, 26, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = hs.markerKind === 'native' ? '#2c8a4b' : '#c93838';
        ctx.font = 'bold 17px NeoDunggeunmo, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hs.markerKind === 'native' ? '♥' : '!', hx, hy - 31 + floatY);
        ctx.restore();
      } else if (hs.type === 'WARP') {
        const bob = Math.sin(this.time * 4.5) * 4;
        ctx.save();
        ctx.font = 'bold 15px NeoDunggeunmo, sans-serif';
        const padX = 16;
        const boxW = Math.max(128, Math.ceil(ctx.measureText(hs.label).width) + padX * 2);
        const boxH = 36;
        const margin = 10;
        const boxX = Math.max(margin, Math.min(W - boxW - margin, hx - boxW / 2));
        const boxY = hy - boxH / 2 + bob;
        ctx.fillStyle = 'rgba(255, 243, 156, 0.92)';
        ctx.strokeStyle = '#1d2228';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(boxX, boxY, boxW, boxH, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1d2228';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(hs.label, boxX + boxW / 2, boxY + boxH / 2 + 1);
        ctx.restore();
      }
    }

    // 2) 터치 이동 목표 링
    if (this.tapRing) {
      const ratio = this.tapRing.ttl / 0.45;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 232, 120, ${ratio})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(this.tapRing.x * W, this.tapRing.y * H, 26 * (1.3 - ratio * 0.5), 14 * (1.3 - ratio * 0.5), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3) Y-Sorting 엔티티 (장애물 + NPC + 플레이어)
    const drawables = [];

    for (const obs of map.obstacles || []) {
      if (this.game.state.clearedObstacles.includes(obs.id)) continue;
      drawables.push({
        y: obs.y,
        draw: () => {
          const img = assets.get(obs.spriteKey);
          const sz = H * (obs.scale || 0.16);
          if (img) {
            ctx.drawImage(img, obs.x * W - sz / 2, obs.y * H - sz / 2, sz, sz);
          } else {
            drawFallbackSprite(ctx, obs.spriteKey, obs.x * W, obs.y * H, sz * 0.75, obs.label);
          }
        }
      });
    }

    for (const hs of map.hotspots) {
      if (hs.type !== 'NPC') continue;
      drawables.push({
        y: hs.y,
        draw: () => {
          const img = assets.get(hs.spriteKey);
          const sz = H * (hs.scale || 0.13);
          const cx = hs.x * W;
          const cy = hs.y * H;
          ctx.fillStyle = 'rgba(0,0,0,0.24)';
          ctx.beginPath();
          ctx.ellipse(cx, cy + sz * 0.36, sz * 0.25, sz * 0.1, 0, 0, Math.PI * 2);
          ctx.fill();
          if (img) {
            ctx.drawImage(img, cx - sz / 2, cy - sz * 0.55, sz, sz);
          } else {
            drawFallbackSprite(ctx, hs.spriteKey, cx, cy, sz * 0.75, '소장');
          }
        }
      });
    }

    const p = this.game.state.player;
    drawables.push({
      y: p.y,
      draw: () => {
        const cx = p.x * W;
        const cy = p.y * H;
        const sz = H * 0.13;
        const bounce = this.isMoving ? Math.abs(Math.sin(this.time * 14)) * 7 : 0;
        const tilt = this.isMoving ? Math.sin(this.time * 14) * 0.065 : 0;

        let key = 'player_front';
        let flipX = false;
        if (p.facing === 'UP') key = 'player_back';
        else if (p.facing === 'RIGHT') key = 'player_side';
        else if (p.facing === 'LEFT') {
          key = 'player_side';
          flipX = true;
        }

        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + sz * 0.36, sz * (0.24 - bounce * 0.004), sz * 0.095, 0, 0, Math.PI * 2);
        ctx.fill();

        const img = assets.get(key);
        ctx.save();
        ctx.translate(cx, cy - bounce);
        ctx.rotate(tilt);
        if (flipX) ctx.scale(-1, 1);
        if (img) {
          ctx.drawImage(img, -sz / 2, -sz * 0.56, sz, sz);
        } else {
          drawFallbackSprite(ctx, key, 0, 0, sz * 0.72, '나');
        }
        ctx.restore();
      }
    });

    drawables.sort((a, b) => a.y - b.y);
    drawables.forEach((d) => d.draw());

    // 4) 밤 시간대 오버레이 & 반딧불이
    if (this.game.state.timeOfDay === 'NIGHT') {
      ctx.save();
      ctx.fillStyle = 'rgba(14, 26, 54, 0.48)';
      ctx.fillRect(0, 0, W, H);
      for (const f of this.fireflies) {
        const fx = ((f.x + Math.sin(this.time * f.speed + f.phase) * 0.03 + 1) % 1) * W;
        const fy = ((f.y + Math.cos(this.time * f.speed * 0.8 + f.phase) * 0.03 + 1) % 1) * H;
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(this.time * 2.5 + f.phase));
        ctx.fillStyle = `rgba(255, 240, 140, ${alpha})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 5) 디버그 오버레이 (`D` 키)
    if (this.debugMode) {
      ctx.save();
      for (const poly of map.walkablePolygons) {
        ctx.fillStyle = 'rgba(60, 230, 110, 0.22)';
        ctx.strokeStyle = '#47ff85';
        ctx.lineWidth = 2;
        ctx.beginPath();
        poly.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x * W, pt.y * H);
          else ctx.lineTo(pt.x * W, pt.y * H);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      for (const obs of map.obstacles || []) {
        ctx.strokeStyle = '#ff6b6b';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(obs.x * W, obs.y * H, obs.radius * W, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      for (const hs of map.hotspots) {
        ctx.strokeStyle = '#ffea61';
        ctx.setLineDash([6, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hs.x * W, hs.y * H, hs.radius * W, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#ffea61';
        ctx.font = '14px NeoDunggeunmo, sans-serif';
        ctx.fillText(`${hs.id} (${hs.x},${hs.y})`, hs.x * W - 40, hs.y * H - 14);
      }
      if (this.debugPoints.length > 0) {
        ctx.strokeStyle = '#ff66d9';
        ctx.lineWidth = 3;
        ctx.beginPath();
        this.debugPoints.forEach((pt, i) => {
          if (i === 0) ctx.moveTo(pt.x * W, pt.y * H);
          else ctx.lineTo(pt.x * W, pt.y * H);
        });
        ctx.stroke();
        this.debugPoints.forEach((pt) => {
          ctx.fillStyle = '#ff66d9';
          ctx.beginPath();
          ctx.arc(pt.x * W, pt.y * H, 6, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
    }
  }

  renderHUD() {
    const ui = this.game.uiLayer;
    const s = this.game.state;
    const pct = s.ecoHealth[s.zoneId] ?? 0;
    const heartsStr = '❤️'.repeat(s.player.hearts) + '🤍'.repeat(s.player.maxHearts - s.player.hearts);
    const isDay = s.timeOfDay === 'DAY';

    ui.innerHTML = `
      <div class="hud-top-left">
        <div class="rpg-box zone-box">${this.map.shortName}</div>
        <div class="health-box">
          <div class="health-label">
            <span>🌿 강 건강도</span>
            <strong>${pct}%</strong>
          </div>
          <div class="pixel-bar">
            <div class="pixel-bar-fill ${pct < 40 ? 'warn' : ''}" style="width:${pct}%"></div>
          </div>
        </div>
        <div class="mission-strip">🎯 ${this.getMissionText()}</div>
      </div>

      <div class="hud-top-right">
        <div class="hud-btn-row interactive">
          <button class="rpg-btn hud-pill" id="btn-time">${isDay ? '☀️ 낮' : '🌙 밤'}</button>
          <button class="rpg-btn hud-pill" id="btn-ecogear">⚙ 에코기어</button>
          <button class="rpg-btn hud-pill" id="btn-mute">${synth.muted ? '🔇' : '🔊'}</button>
          <button class="rpg-btn hud-pill ${this.debugMode ? 'active' : ''}" id="btn-debug" title="좌표 편집 디버그 (D키)">🛠</button>
        </div>
        <div class="hearts-pill">
          <span>${s.nickname}</span>
          <span>${heartsStr}</span>
        </div>
      </div>

      ${this.activeDialogue
        ? `
          <div class="rpg-box dialogue-wrap interactive" id="dialogue-box">
            <div>
              <span class="dialogue-speaker">${this.activeDialogue.speaker}</span>
              <div class="dialogue-text">${this.activeDialogue.text}</div>
            </div>
            <div class="dialogue-next">터치해서 계속 ▼</div>
          </div>
        `
        : ''
      }

      ${this.debugMode
        ? `
          <div class="debug-bar interactive">
            <span>🛠 디버그 (D키) | 커서: <strong id="dbg-coords">${this.debugHover.x}, ${this.debugHover.y}</strong> | 점: ${this.debugPoints.length}</span>
            <button id="dbg-copy">좌표 복사</button>
            <button id="dbg-undo">되돌리기</button>
            <button id="dbg-clear">점 지우기</button>
            <button id="dbg-z1">1구역 이동</button>
            <button id="dbg-z2">2구역 바로 이동</button>
            <button id="dbg-kit">정화키트 지급</button>
            <button id="dbg-hp">건강도 +20%</button>
          </div>
        `
        : ''
      }
    `;

    ui.querySelector('#btn-time').addEventListener('click', () => {
      synth.playSfx('confirm');
      s.timeOfDay = s.timeOfDay === 'DAY' ? 'NIGHT' : 'DAY';
      this.playZoneBgm();
      this.game.autoSave();
      this.renderHUD();
    });

    ui.querySelector('#btn-ecogear').addEventListener('click', () => {
      synth.playSfx('confirm');
      this.openEcoGear('dex');
    });

    ui.querySelector('#btn-mute').addEventListener('click', () => {
      synth.setMuted(!synth.muted);
      this.renderHUD();
    });

    ui.querySelector('#btn-debug').addEventListener('click', () => {
      this.debugMode = !this.debugMode;
      this.renderHUD();
    });

    const dlg = ui.querySelector('#dialogue-box');
    if (dlg) {
      dlg.addEventListener('click', () => this.advanceDialogue());
    }

    if (this.debugMode) {
      ui.querySelector('#dbg-copy').addEventListener('click', () => {
        const text = JSON.stringify(this.debugPoints);
        navigator.clipboard?.writeText(text).catch(() => {});
        this.game.showToast('좌표 JSON을 클립보드에 복사했어요!');
        console.log('DEBUG_POLYGON:', text);
      });
      ui.querySelector('#dbg-undo').addEventListener('click', () => {
        this.debugPoints.pop();
        this.renderHUD();
      });
      ui.querySelector('#dbg-clear').addEventListener('click', () => {
        this.debugPoints = [];
        this.renderHUD();
      });
      ui.querySelector('#dbg-z1').addEventListener('click', () => {
        s.zoneId = 'zone1';
        s.player.x = MAPS_DATA.zone1.spawn.x;
        s.player.y = MAPS_DATA.zone1.spawn.y;
        this.pathQueue = [];
        this.renderHUD();
      });
      ui.querySelector('#dbg-z2').addEventListener('click', () => {
        s.ecoDex.beodeulchi = 'CARED';
        s.zoneId = 'zone2';
        s.player.x = MAPS_DATA.zone2.spawn.x;
        s.player.y = MAPS_DATA.zone2.spawn.y;
        this.pathQueue = [];
        this.renderHUD();
      });
      ui.querySelector('#dbg-kit').addEventListener('click', () => {
        s.tools.waterKit = true;
        this.game.showToast('수질 정화 키트를 지급했어요!');
        this.renderHUD();
      });
      ui.querySelector('#dbg-hp').addEventListener('click', () => {
        this.game.addZoneHealth(s.zoneId, 20);
        this.game.checkPhase1Completion();
        this.renderHUD();
      });
    }
  }
}
