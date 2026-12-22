import { assets } from '../engine/assetLoader.js';
import { drawFallbackBackground } from '../engine/fallbackRenderer.js';
import { synth } from '../audio/chiptuneSynth.js';

/**
 * 전당등록 · 낙동강 생태 지킴이 수료증 (S~C등급 + PNG 다운로드)
 */
export class CertificateScene {
  constructor(game) {
    this.game = game;
    this.viewType = 'cover';
    this.result = this.calculateRank();
  }

  calculateRank() {
    const s = this.game.state;
    const avgHealth = Math.round(
      ((s.ecoHealth.zone1 || 0) +
        (s.ecoHealth.zone2 || 0) +
        (s.ecoHealth.zone3 || 0) +
        (s.ecoHealth.zone4 || 0)) / 4
    );
    const dexCount = Object.keys(s.ecoDex).length;
    const quizScore = s.stats.quizFirstTryCorrect || 0;

    // PRD v2.0 배점: 건강도 30 + 도감 30 + 생태행동 20 + 퀴즈 20
    const pHealth = Math.min(30, Math.round((avgHealth / 95) * 30));
    const pDex = Math.min(30, Math.round((dexCount / 13) * 30));
    const actions = (s.stats.nativeCareCount || 0) + (s.stats.invasiveIsolateCount || 0) + (s.stats.photoCount || 0);
    const pAct = Math.min(20, Math.round((actions / 10) * 20));
    const pQuiz = Math.min(20, Math.round((quizScore / 3) * 20));
    const total = pHealth + pDex + pAct + pQuiz;

    let rank = 'C';
    let title = '새싹 지킴이';
    if (total >= 90) { rank = 'S'; title = '최고 지킴이'; }
    else if (total >= 75) { rank = 'A'; title = '으뜸 지킴이'; }
    else if (total >= 60) { rank = 'B'; title = '정식 지킴이'; }

    return { avgHealth, dexCount, quizScore, total, rank, title };
  }

  enter() {
    synth.stopBgm();
    synth.playSfx('fanfare');
    this.renderUI();
  }

  exit() {}
  update() {}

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
    const s = this.game.state;
    const r = this.result;

    const portraitUrl = assets.getUrl('player_portrait');
    const otterUrl = assets.getUrl('sp_otter');
    const swanUrl = assets.getUrl('sp_swan');

    ui.innerHTML = `
      <div class="modal-backdrop interactive" style="background:rgba(16,28,24,0.45);">
        <div class="rpg-box cert-card">
          <div class="cert-header">
            <div style="font-size:max(13px, 0.75em);color:#3f9b5b;">★ 낙동강 · 대천천 생태 복원 완주 ★</div>
            <h2 style="margin:0.1em 0;font-size:1.5em;">낙동강 생태 지킴이 수료증</h2>
            <div class="cert-medal">
              <span class="tag endangered" style="font-size:max(13px, 0.95em);padding:0.25em 0.7em;">🏅 ${r.rank}등급 · ${r.title} (${r.total}점)</span>
            </div>
          </div>

          <div class="cert-grid">
            <div class="cert-left">
              ${portraitUrl ? `<img src="${portraitUrl}" alt="지킴이" class="cert-portrait" />` : ''}
              <div style="font-size:1.08em;"><strong>이름: ${s.nickname}</strong></div>
              <div style="font-size:max(13px, 0.8em);color:#41504c;line-height:1.45;word-break:keep-all;">
                위 어린이는 낙동강과 대천천의 토종 생물을 보살피고
                외래종을 안전하게 격리하여 멸종위기 친구들을
                지켜냈으므로 이 수료증을 수여합니다.
              </div>
            </div>

            <div class="cert-right">
              <div class="cert-polaroids">
                <div class="polaroid">
                  <div class="polaroid-pic night">
                    ${otterUrl ? `<img src="${otterUrl}" alt="수달" />` : '수달'}
                  </div>
                  <span>수달 (Ⅰ급)</span>
                </div>
                <div class="polaroid">
                  <div class="polaroid-pic">
                    ${swanUrl ? `<img src="${swanUrl}" alt="큰고니" />` : '큰고니'}
                  </div>
                  <span>큰고니 (Ⅱ급)</span>
                </div>
              </div>
              <div class="cert-scores">
                <div>🌿 평균 강 건강도 : <strong>${r.avgHealth}%</strong></div>
                <div>📖 생태 도감 : <strong>${r.dexCount} / 13</strong></div>
                <div>✅ 최종 퀴즈 : <strong>${r.quizScore} / 3</strong></div>
              </div>
            </div>
          </div>

          <div class="cert-actions">
            <button class="rpg-btn active" id="btn-save-png" style="min-width:10em;min-height:48px;">▶ 이미지 저장</button>
            <button class="rpg-btn" id="btn-back-world" style="min-width:9em;min-height:48px;">강가 더 탐험하기</button>
            <button class="rpg-btn" id="btn-to-title" style="min-width:8em;min-height:48px;">처음으로</button>
          </div>
        </div>
      </div>
    `;

    ui.querySelector('#btn-save-png').addEventListener('click', () => {
      synth.playSfx('confirm');
      this.downloadCertificatePng();
    });
    ui.querySelector('#btn-back-world').addEventListener('click', () => {
      synth.playSfx('confirm');
      this.game.returnToOverworld();
    });
    ui.querySelector('#btn-to-title').addEventListener('click', () => {
      synth.playSfx('cancel');
      this.game.goToTitle();
    });
  }

  downloadCertificatePng() {
    const s = this.game.state;
    const r = this.result;
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 720;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const bg = assets.get('bg_title');
    if (bg) ctx.drawImage(bg, 0, 0, 1280, 720);
    else drawFallbackBackground(ctx, 'bg_title', 1280, 720);

    // 수료증 카드 배경
    ctx.fillStyle = '#fffdf4';
    ctx.strokeStyle = '#1d2228';
    ctx.lineWidth = 8;
    ctx.fillRect(100, 60, 1080, 600);
    ctx.strokeRect(100, 60, 1080, 600);
    ctx.lineWidth = 3;
    ctx.strokeRect(114, 74, 1052, 572);

    ctx.fillStyle = '#181c20';
    ctx.font = 'bold 42px NeoDunggeunmo, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('낙동강 생태 지킴이 수료증', 640, 140);

    ctx.fillStyle = '#d99d26';
    ctx.font = 'bold 28px NeoDunggeunmo, sans-serif';
    ctx.fillText(`★ ${r.rank}등급 · ${r.title} (${r.total}점) ★`, 640, 188);

    const pImg = assets.get('player_portrait');
    if (pImg) ctx.drawImage(pImg, 210, 220, 220, 220);

    ctx.fillStyle = '#181c20';
    ctx.font = 'bold 30px NeoDunggeunmo, sans-serif';
    ctx.fillText(`이름: ${s.nickname}`, 320, 480);

    ctx.font = '20px NeoDunggeunmo, sans-serif';
    ctx.fillStyle = '#3c4a46';
    ctx.fillText('낙동강과 대천천의 소중한 생물들을', 320, 526);
    ctx.fillText('지켜낸 멋진 생태 지킴이입니다!', 320, 558);

    // 폴라로이드 2장
    const drawPol = (x, y, imgKey, label, night) => {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#1d2228';
      ctx.lineWidth = 4;
      ctx.fillRect(x, y, 210, 230);
      ctx.strokeRect(x, y, 210, 230);
      ctx.fillStyle = night ? '#1b2d47' : '#a8d5e5';
      ctx.fillRect(x + 14, y + 14, 182, 165);
      const im = assets.get(imgKey);
      if (im) ctx.drawImage(im, x + 26, y + 20, 158, 158);
      ctx.fillStyle = '#181c20';
      ctx.font = 'bold 22px NeoDunggeunmo, sans-serif';
      ctx.fillText(label, x + 105, y + 208);
    };
    drawPol(620, 220, 'sp_otter', '수달 (Ⅰ급)', true);
    drawPol(860, 220, 'sp_swan', '큰고니 (Ⅱ급)', false);

    ctx.fillStyle = '#f3faf5';
    ctx.strokeStyle = '#1d2228';
    ctx.lineWidth = 4;
    ctx.fillRect(620, 475, 450, 130);
    ctx.strokeRect(620, 475, 450, 130);
    ctx.fillStyle = '#181c20';
    ctx.textAlign = 'left';
    ctx.font = 'bold 24px NeoDunggeunmo, sans-serif';
    ctx.fillText(`🌿 평균 강 건강도 : ${r.avgHealth}%`, 650, 515);
    ctx.fillText(`📖 생태 도감 : ${r.dexCount} / 13`, 650, 550);
    ctx.fillText(`✅ 최종 퀴즈 : ${r.quizScore} / 3`, 650, 585);

    const a = document.createElement('a');
    a.download = `낙동강_생태지킴이_수료증_${s.nickname}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
    this.game.showToast('수료증 이미지를 저장했어요!');
  }
}
