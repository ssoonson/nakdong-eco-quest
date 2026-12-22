import { ASSET_MANIFEST } from '../data/assetManifest.js';

/**
 * 스마트 에셋 로더
 * 1) `.webp` 우선 로드 → 실패 시 `.png` 자동 재시도
 * 2) 스프라이트 외곽이 흰 배경일 경우 테두리 연결 Flood-Fill로 자동 투명화
 * 3) 이미지가 아직 폴더에 없더라도 null을 안전하게 반환해 폴백 그래픽으로 실행 유지
 */
class AssetLoader {
  constructor() {
    this.cache = new Map(); // key -> HTMLImageElement | HTMLCanvasElement | null
    this.dataUrlCache = new Map(); // key -> string (for DOM <img> in EcoGear)
  }

  loadImageElement(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Missing asset: ${url}`));
      img.src = url;
    });
  }

  /**
   * 이미지 테두리(네 모서리)가 불투명한 흰색일 때만 외곽 연결 흰 배경을 투명화합니다.
   * 이미 투명 PNG/WebP인 경우 원본 그대로 반환합니다.
   */
  stripOuterWhiteBg(img, tolerance = 26) {
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return img;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);

    let imageData;
    try {
      imageData = ctx.getImageData(0, 0, w, h);
    } catch (_) {
      return img;
    }

    const d = imageData.data;
    const isNearWhite = (idx) => {
      const a = d[idx + 3];
      if (a < 20) return false;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      const minC = Math.min(r, g, b);
      const maxC = Math.max(r, g, b);
      return minC >= 255 - tolerance && (maxC - minC) <= 18;
    };

    // 4개 모서리 중 하나라도 이미 투명하다면 투명 에셋으로 간주하고 원본 유지
    const corners = [
      0,
      (w - 1) * 4,
      ((h - 1) * w) * 4,
      ((h - 1) * w + (w - 1)) * 4
    ];
    const hasTransparentCorner = corners.some((idx) => d[idx + 3] < 20);
    const hasWhiteCorner = corners.some((idx) => isNearWhite(idx));
    if (hasTransparentCorner || !hasWhiteCorner) {
      return img;
    }

    // 외곽 테두리 픽셀에서 시작하는 BFS Flood-Fill
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const enqueue = (x, y) => {
      const pos = y * w + x;
      if (visited[pos]) return;
      const idx = pos * 4;
      if (isNearWhite(idx)) {
        visited[pos] = 1;
        queue[tail++] = pos;
      }
    };

    for (let x = 0; x < w; x++) {
      enqueue(x, 0);
      enqueue(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      enqueue(0, y);
      enqueue(w - 1, y);
    }

    while (head < tail) {
      const pos = queue[head++];
      const idx = pos * 4;
      d[idx + 3] = 0; // 투명 처리

      const x = pos % w;
      const y = (pos - x) / w;
      if (x > 0) enqueue(x - 1, y);
      if (x < w - 1) enqueue(x + 1, y);
      if (y > 0) enqueue(x, y - 1);
      if (y < h - 1) enqueue(x, y + 1);
    }

    ctx.putImageData(imageData, 0, 0);
    return canvas;
  }

  async loadKey(key) {
    if (this.cache.has(key)) return this.cache.get(key);
    const entry = ASSET_MANIFEST[key];
    if (!entry) return null;

    let img = null;
    for (const ext of ['.webp', '.png']) {
      try {
        img = await this.loadImageElement(`${entry.basePath}${ext}`);
        break;
      } catch (_) {
        // 다음 확장자 시도
      }
    }

    if (!img) {
      this.cache.set(key, null);
      return null;
    }

    const processed = entry.removeWhiteBg
      ? this.stripOuterWhiteBg(img, entry.tolerance ?? 26)
      : img;

    this.cache.set(key, processed);

    if (processed instanceof HTMLCanvasElement) {
      try {
        this.dataUrlCache.set(key, processed.toDataURL('image/png'));
      } catch (_) {}
    } else {
      this.dataUrlCache.set(key, processed.src);
    }

    return processed;
  }

  async preloadKeys(keys) {
    await Promise.all(keys.map((k) => this.loadKey(k)));
  }

  get(key) {
    return this.cache.get(key) || null;
  }

  getUrl(key) {
    return this.dataUrlCache.get(key) || null;
  }
}

export const assets = new AssetLoader();
