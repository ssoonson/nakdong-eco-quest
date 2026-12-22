/**
 * 16:9 고정맵 정규화 좌표 (0.0 ~ 1.0)
 * - 게임 중 `D` 키를 눌러 초록 이동 구역과 노란 핫스팟을 보면서 좌표를 쉽게 보정할 수 있습니다.
 */
export const MAPS_DATA = {
  zone1: {
    id: 'zone1',
    name: '금정산 계곡 · 대천천 상류',
    shortName: '1구역 · 대천천 상류',
    bgKey: 'bg_zone1_valley',
    spawn: { x: 0.32, y: 0.54 },
    // 걸을 수 있는 다각형 영역 (안내소 앞 흙길 + 나무다리 + 우측 길)
    walkablePolygons: [
      // 안내소 앞 ~ 벤치 ~ 다리 입구
      [
        { x: 0.22, y: 0.44 },
        { x: 0.39, y: 0.43 },
        { x: 0.45, y: 0.56 },
        { x: 0.52, y: 0.65 },
        { x: 0.49, y: 0.80 },
        { x: 0.23, y: 0.78 },
        { x: 0.16, y: 0.66 }
      ],
      // 나무다리
      [
        { x: 0.45, y: 0.63 },
        { x: 0.72, y: 0.50 },
        { x: 0.78, y: 0.62 },
        { x: 0.51, y: 0.75 }
      ],
      // 다리 건너 우측 출구 길
      [
        { x: 0.68, y: 0.47 },
        { x: 0.98, y: 0.34 },
        { x: 0.98, y: 0.54 },
        { x: 0.74, y: 0.64 }
      ]
    ],
    obstacles: [],
    hotspots: [
      {
        id: 'z1_director',
        type: 'NPC',
        label: '생태 연구소장',
        x: 0.35,
        y: 0.45,
        radius: 0.065,
        spriteKey: 'npc_director_field',
        scale: 0.135
      },
      {
        id: 'z1_bench',
        type: 'BENCH',
        label: '관찰 벤치',
        x: 0.21,
        y: 0.65,
        radius: 0.06
      },
      {
        id: 'z1_beodeulchi',
        type: 'ENCOUNTER',
        label: '맑은 계곡 물가',
        speciesId: 'beodeulchi',
        x: 0.44,
        y: 0.55,
        radius: 0.065,
        markerKind: 'native'
      },
      {
        id: 'z1_galgyeoni',
        type: 'ENCOUNTER',
        label: '반짝이는 여울',
        speciesId: 'galgyeoni',
        x: 0.74,
        y: 0.48,
        radius: 0.065,
        markerKind: 'native'
      },
      {
        id: 'z1_to_z2',
        type: 'WARP',
        label: '화명 대천천으로 →',
        targetZone: 'zone2',
        targetSpawn: { x: 0.13, y: 0.77 },
        x: 0.93,
        y: 0.44,
        radius: 0.075
      }
    ]
  },

  zone2: {
    id: 'zone2',
    name: '화명 대천천 중·하류',
    shortName: '2구역 · 화명 대천천',
    bgKey: 'bg_zone2_stream',
    spawn: { x: 0.13, y: 0.77 },
    walkablePolygons: [
      // 좌하단 흙길
      [
        { x: 0.02, y: 0.69 },
        { x: 0.30, y: 0.69 },
        { x: 0.31, y: 0.87 },
        { x: 0.02, y: 0.86 }
      ],
      // 나무다리
      [
        { x: 0.21, y: 0.69 },
        { x: 0.41, y: 0.54 },
        { x: 0.46, y: 0.63 },
        { x: 0.27, y: 0.78 }
      ],
      // 중앙 풀섬
      [
        { x: 0.33, y: 0.47 },
        { x: 0.54, y: 0.47 },
        { x: 0.78, y: 0.61 },
        { x: 0.76, y: 0.74 },
        { x: 0.56, y: 0.73 },
        { x: 0.38, y: 0.60 }
      ],
      // 징검다리
      [
        { x: 0.48, y: 0.45 },
        { x: 0.66, y: 0.36 },
        { x: 0.70, y: 0.46 },
        { x: 0.52, y: 0.54 }
      ],
      // 우상단 흙길 (Zone 3 방향)
      [
        { x: 0.62, y: 0.34 },
        { x: 0.76, y: 0.04 },
        { x: 0.88, y: 0.05 },
        { x: 0.84, y: 0.38 },
        { x: 0.66, y: 0.43 }
      ]
    ],
    obstacles: [
      {
        id: 'z2_polluted_stones',
        label: '오염된 징검다리',
        x: 0.575,
        y: 0.445,
        radius: 0.072,
        spriteKey: 'prop_polluted_water',
        scale: 0.17,
        requiredTool: 'waterKit',
        blockedMsg: '징검다리에 뿌연 오염 거품이 가득해요! 연구소장님께 [수질 정화 키트]를 받아 정화해야 건널 수 있어요.',
        clearMsg: '수질 정화 키트로 오염 거품을 깨끗이 정화했어요! 이제 징검다리를 건널 수 있어요!'
      },
      {
        id: 'z2_vine_wall',
        label: '가시박 덩굴 (Phase 2)',
        x: 0.80,
        y: 0.14,
        radius: 0.08,
        spriteKey: 'prop_vine_wall',
        scale: 0.21,
        requiredTool: 'weedingGloves',
        blockedMsg: '보라색 가시박 덩굴이 화명생태공원(3구역) 길을 막고 있어요! 제초 장갑은 Phase 2 업데이트에서 열려요.'
      }
    ],
    hotspots: [
      {
        id: 'z2_to_z1',
        type: 'WARP',
        label: '← 대천천 상류로',
        targetZone: 'zone1',
        targetSpawn: { x: 0.86, y: 0.45 },
        x: 0.05,
        y: 0.77,
        radius: 0.065
      },
      {
        id: 'z2_director',
        type: 'NPC',
        label: '생태 연구소장',
        x: 0.46,
        y: 0.54,
        radius: 0.065,
        spriteKey: 'npc_director_field',
        scale: 0.135
      },
      {
        id: 'z2_turtle_1',
        type: 'ENCOUNTER',
        label: '갈대밭 바위',
        speciesId: 'turtle',
        x: 0.37,
        y: 0.51,
        radius: 0.06,
        markerKind: 'invasive'
      },
      {
        id: 'z2_bass_1',
        type: 'ENCOUNTER',
        label: '중앙섬 물가',
        speciesId: 'bass',
        x: 0.57,
        y: 0.68,
        radius: 0.065,
        markerKind: 'invasive'
      },
      {
        id: 'z2_kkeokji',
        type: 'ENCOUNTER',
        label: '맑은 바위 틈',
        speciesId: 'kkeokji',
        x: 0.72,
        y: 0.67,
        radius: 0.065,
        markerKind: 'native'
      },
      {
        id: 'z2_bass_2',
        type: 'ENCOUNTER',
        label: '상류 갈대 물가',
        speciesId: 'bass',
        x: 0.76,
        y: 0.34,
        radius: 0.065,
        markerKind: 'invasive'
      },
      {
        id: 'z2_turtle_2',
        type: 'ENCOUNTER',
        label: '징검다리 건너편',
        speciesId: 'turtle',
        x: 0.68,
        y: 0.36,
        radius: 0.06,
        markerKind: 'invasive'
      }
    ]
  }
};

export const WORLD_ZONES_META = [
  { id: 'zone1', name: '1구역 · 금정산 계곡 & 대천천 상류', phase: 1, desc: '버들치·갈겨니를 보살피며 도구를 익혀요.' },
  { id: 'zone2', name: '2구역 · 화명 대천천 중·하류', phase: 1, desc: '큰입배스·붉은귀거북을 격리하고 징검다리를 정화해요.' },
  { id: 'zone3', name: '3구역 · 화명생태공원 (Phase 2)', phase: 2, desc: '가시박을 치우고 가시연꽃·밤 뉴트리아를 만나요.' },
  { id: 'zone4', name: '4구역 · 을숙도 습지 & 에코센터 (Phase 2)', phase: 2, desc: '큰고니·수달을 촬영하고 최종 퀴즈 심사에 도전해요.' }
];
