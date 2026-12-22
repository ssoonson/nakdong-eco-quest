const SAVE_KEY = 'nakdong_eco_quest_v2_save';
const OLD_SAVE_KEY = 'nakdong_eco_quest_p1_v1'; // Phase 1 버전 저장 기록

export function createInitialState(nickname = '생태 지킴이') {
  const cleanName = (nickname || '').trim().slice(0, 8) || '생태 지킴이';
  return {
    version: '2.0.0',
    nickname: cleanName,
    zoneId: 'zone1',
    player: {
      x: 0.32,
      y: 0.54,
      facing: 'DOWN',
      hearts: 3,
      maxHearts: 3
    },
    timeOfDay: 'DAY',
    ecoHealth: {
      zone1: 40,
      zone2: 20,
      zone3: 20,
      zone4: 20
    },
    tools: {
      magnifierTongs: true,
      ecoCamera: true,
      waterKit: false,
      weedingGloves: false
    },
    inventory: {
      captureNet: 9
    },
    ecoDex: {}, // speciesId -> 'CARED' | 'ISOLATED' | 'PHOTOGRAPHED'
    clearedObstacles: [],
    clearedHotspots: [],
    otterPrintsFound: [],
    talkedDirectorZone1: false,
    finalCleared: false,
    bestRank: null,
    stats: {
      nativeCareCount: 0,
      invasiveIsolateCount: 0,
      photoCount: 0,
      quizFirstTryCorrect: 0
    },
    savedAt: null
  };
}

export function saveGame(state) {
  try {
    const payload = {
      ...state,
      savedAt: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return payload.savedAt;
  } catch (_) {
    return null;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const oldRaw = raw ? null : localStorage.getItem(OLD_SAVE_KEY);
    if (!raw && !oldRaw) return null;
    const parsed = JSON.parse(raw || oldRaw);
    if (!parsed || !parsed.player) return null;
    if (oldRaw) {
      // Phase 1 기록은 3·4구역 건강도가 0이라 그대로 쓰면 4구역 80%에 못 미침 → 새 기본값 사용
      delete parsed.ecoHealth?.zone3;
      delete parsed.ecoHealth?.zone4;
    }
    const base = createInitialState(parsed.nickname);
    return {
      ...base,
      ...parsed,
      ecoHealth: { ...base.ecoHealth, ...(parsed.ecoHealth || {}) },
      tools: { ...base.tools, ...(parsed.tools || {}) },
      stats: { ...base.stats, ...(parsed.stats || {}) }
    };
  } catch (_) {
    return null;
  }
}

export function hasSaveData() {
  return Boolean(loadGame());
}

export function clearSaveData() {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(OLD_SAVE_KEY);
  } catch (_) {}
}
