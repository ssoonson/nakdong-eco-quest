const SAVE_KEY = 'nakdong_eco_quest_p1_v1';

export function createInitialState(nickname = '생태 지킴이') {
  const cleanName = (nickname || '').trim().slice(0, 8) || '생태 지킴이';
  return {
    version: '1.0.0',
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
      zone3: 0,
      zone4: 0
    },
    tools: {
      magnifierTongs: true,
      ecoCamera: false,
      waterKit: false,
      weedingGloves: false
    },
    inventory: {
      captureNet: 9
    },
    ecoDex: {}, // speciesId -> 'CARED' | 'ISOLATED'
    clearedObstacles: [],
    clearedHotspots: [],
    talkedDirectorZone1: false,
    phase1Completed: false,
    phase1PopupShown: false,
    stats: {
      nativeCareCount: 0,
      invasiveIsolateCount: 0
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
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.player) return null;
    return {
      ...createInitialState(parsed.nickname),
      ...parsed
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
  } catch (_) {}
}
