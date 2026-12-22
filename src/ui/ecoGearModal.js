import { SPECIES_DATA, SPECIES_ORDER } from '../data/species.js';
import { WORLD_ZONES_META } from '../data/maps.js';
import { assets } from '../engine/assetLoader.js';
import { synth } from '../audio/chiptuneSynth.js';

export function renderEcoGearModal(container, state, callbacks) {
  let activeTab = callbacks.initialTab || 'dex';
  let selectedSpeciesId = 'beodeulchi';

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop interactive';

  function draw() {
    const unlockedCount = Object.keys(state.ecoDex).length;
    const isDay = state.timeOfDay === 'DAY';
    const listScroll = backdrop.querySelector('.dex-list')?.scrollTop || 0;

    backdrop.innerHTML = `
      <div class="ecogear-shell">
        <div class="rpg-box ecogear-nav">
          <div style="display:flex;align-items:center;gap:0.5em;">
            <strong>⚙ 에코기어</strong>
            <span class="tag info">도감 ${unlockedCount} / 13</span>
          </div>
          <div class="ecogear-tabs">
            <button class="rpg-btn ${activeTab === 'dex' ? 'active' : ''}" data-tab="dex">${activeTab === 'dex' ? '▶ ' : ''}도감</button>
            <button class="rpg-btn ${activeTab === 'map' ? 'active' : ''}" data-tab="map">${activeTab === 'map' ? '▶ ' : ''}지도</button>
            <button class="rpg-btn ${activeTab === 'time' ? 'active' : ''}" data-tab="time">${activeTab === 'time' ? '▶ ' : ''}낮/밤</button>
            <button class="rpg-btn ${activeTab === 'save' ? 'active' : ''}" data-tab="save">${activeTab === 'save' ? '▶ ' : ''}저장</button>
            <button class="rpg-btn" data-close="1">닫기 ✕</button>
          </div>
        </div>
        <div class="ecogear-body ${activeTab === 'dex' ? '' : 'single'}" id="ecogear-content"></div>
      </div>
    `;

    const content = backdrop.querySelector('#ecogear-content');

    if (activeTab === 'dex') {
      const listHtml = SPECIES_ORDER.map((id) => {
        const sp = SPECIES_DATA[id];
        const status = state.ecoDex[id];
        const unlocked = Boolean(status);
        const url = assets.getUrl(sp.spriteKey);
        const statusBadge = unlocked
          ? (status === 'CARED' ? '돌봄 완료' : (status === 'PHOTOGRAPHED' ? '촬영 완료' : '격리 완료'))
          : '미발견';
        return `
          <button class="rpg-btn dex-item ${selectedSpeciesId === id ? 'active' : ''}" data-sp="${id}">
            <span class="dex-item-left">
              ${url ? `<img class="dex-thumb ${unlocked ? '' : 'locked'}" src="${url}" alt="${sp.name}" />` : `<span>${unlocked ? '★' : '?'}</span>`}
              <span>${selectedSpeciesId === id ? '▶ ' : ''}${unlocked ? sp.name : '???'}</span>
            </span>
            <span style="display:flex;align-items:center;gap:0.35em;">
              <small style="color:#556;font-size:max(13px, 0.74em);">${statusBadge}</small>
              <span class="tag ${sp.category}">${sp.categoryLabel}</span>
            </span>
          </button>
        `;
      }).join('');

      const sp = SPECIES_DATA[selectedSpeciesId];
      const unlocked = Boolean(state.ecoDex[selectedSpeciesId]);
      const url = assets.getUrl(sp.spriteKey);
      const isNightCreature = sp.id === 'otter' || sp.id === 'nutria';

      content.innerHTML = `
        <div class="rpg-box dex-list">${listHtml}</div>
        <div class="rpg-box dex-detail">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <strong style="font-size:1.25em;">${unlocked ? `★ ${sp.name}` : '??? (아직 못 만났어요)'}</strong>
            <span class="tag ${sp.category}">${sp.categoryLabel}</span>
          </div>
          <div class="dex-portrait-frame ${isNightCreature ? 'night' : ''}">
            ${url
              ? `<img class="dex-portrait-img ${unlocked ? '' : 'locked'}" src="${url}" alt="${sp.name}" />`
              : `<div style="color:${isNightCreature ? '#fff' : '#234'};">${unlocked ? sp.name : '???'}</div>`
            }
          </div>
          <div class="dex-hints">
            ${unlocked
              ? `
                <div>💧 <strong>사는 곳:</strong> ${sp.habitat}</div>
                <div>🕒 <strong>나오는 때:</strong> ${sp.activeTime}</div>
                <div>✨ <strong>힌트:</strong> ${sp.hint}</div>
              `
              : `
                <div>🔍 <strong>발견 힌트:</strong> ${sp.habitat} (${sp.activeTime}) 주변을 살펴보세요!</div>
              `
            }
          </div>
        </div>
      `;

      content.querySelector('.dex-list').scrollTop = listScroll;

      content.querySelectorAll('[data-sp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          synth.playSfx('blip');
          selectedSpeciesId = btn.dataset.sp;
          draw();
        });
      });
    } else if (activeTab === 'map') {
      const cards = WORLD_ZONES_META.map((z) => {
        const isCurrent = state.zoneId === z.id;
        const pct = state.ecoHealth[z.id] ?? 0;
        return `
          <div class="zone-card ${isCurrent ? 'current' : ''}">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong>${isCurrent ? '📍 ' : ''}${z.name}</strong>
              <span class="tag native">${pct}%</span>
            </div>
            <div style="font-size:max(13px, 0.78em);color:#4a5856;">${z.desc}</div>
            <div class="pixel-bar"><div class="pixel-bar-fill" style="width:${pct}%"></div></div>
          </div>
        `;
      }).join('');

      content.innerHTML = `
        <div class="rpg-box panel-pad">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>🗺 낙동강 · 대천천 물길 지도</strong>
            <span style="font-size:max(13px, 0.82em);">지킴이: <strong>${state.nickname}</strong></span>
          </div>
          <div class="zone-map-grid">${cards}</div>
          <div class="mission-strip" style="font-size:max(13px, 0.85em);">
            🎯 <strong>지금 할 일:</strong> ${callbacks.getMissionText()}
          </div>
        </div>
      `;
    } else if (activeTab === 'time') {
      content.innerHTML = `
        <div class="rpg-box panel-pad" style="align-items:center;justify-content:safe center;text-align:center;">
          <div style="font-size:1.3em;">지금 시간은 <strong>${isDay ? '☀️ 쨍쨍한 낮' : '🌙 깜깜한 밤'}</strong>이에요!</div>
          <div style="font-size:max(13px, 0.86em);color:#4a5856;max-width:34em;line-height:1.5;">
            낮에는 가시연꽃·큰고니가 나타나고,<br/>
            밤에는 거대 뉴트리아와 반짝이는 수달 발자국을 만날 수 있어요!
          </div>
          <div style="display:flex;gap:0.8em;margin-top:0.5em;flex-wrap:wrap;justify-content:center;">
            <button class="rpg-btn ${isDay ? 'active' : ''}" data-set-time="DAY" style="min-width:9em;min-height:56px;">☀️ 낮으로 바꾸기</button>
            <button class="rpg-btn ${!isDay ? 'active' : ''}" data-set-time="NIGHT" style="min-width:9em;min-height:56px;">🌙 밤으로 바꾸기</button>
          </div>
        </div>
      `;
      content.querySelectorAll('[data-set-time]').forEach((btn) => {
        btn.addEventListener('click', () => {
          synth.playSfx('confirm');
          callbacks.onToggleTime(btn.dataset.setTime);
          draw();
        });
      });
    } else if (activeTab === 'save') {
      content.innerHTML = `
        <div class="rpg-box panel-pad" style="align-items:center;justify-content:safe center;text-align:center;">
          <div style="font-size:1.15em;">💾 <strong>${state.nickname}</strong>의 탐험 기록</div>
          <div style="font-size:max(13px, 0.86em);color:#4a5856;">
            마지막 저장 시각: <strong>${state.savedAt || '자동 저장 대기 중'}</strong><br/>
            토종 돌봄: ${state.stats.nativeCareCount}회 · 외래종 격리: ${state.stats.invasiveIsolateCount}회 · 보호종 촬영: ${state.stats.photoCount || 0}회
          </div>
          <div style="display:flex;gap:0.8em;margin-top:0.6em;flex-wrap:wrap;justify-content:center;">
            <button class="rpg-btn active" id="btn-manual-save" style="min-width:10em;min-height:54px;">💾 지금 저장하기</button>
            <button class="rpg-btn" id="btn-reset-save" style="min-width:10em;min-height:54px;">🔄 처음부터 다시하기</button>
          </div>
        </div>
      `;
      content.querySelector('#btn-manual-save').addEventListener('click', () => {
        synth.playSfx('success');
        callbacks.onManualSave();
        draw();
      });
      content.querySelector('#btn-reset-save').addEventListener('click', () => {
        if (window.confirm('정말 모든 기록을 지우고 처음부터 다시 시작할까요?')) {
          synth.playSfx('cancel');
          callbacks.onResetGame();
        }
      });
    }

    backdrop.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        synth.playSfx('blip');
        activeTab = btn.dataset.tab;
        draw();
      });
    });

    backdrop.querySelector('[data-close]').addEventListener('click', () => {
      synth.playSfx('cancel');
      backdrop.remove();
      callbacks.onClose();
    });
  }

  draw();
  container.appendChild(backdrop);
  return backdrop;
}
