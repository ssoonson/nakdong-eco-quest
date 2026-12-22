/**
 * 16:9 고정맵 정규화 좌표 (0.0 ~ 1.0)
 * - 게임 중 `D` 키 또는 🛠 버튼으로 이동 구역(초록)과 핫스팟(노랑)을 확인·보정할 수 있습니다.
 */
export const MAPS_DATA = {
  zone1: {
    id: 'zone1',
    name: '금정산 계곡 · 대천천 상류',
    shortName: '1구역 · 대천천 상류',
    bgKey: 'bg_zone1_valley',
    spawn: { x: 0.32, y: 0.54 },
    walkablePolygons: [
      [
        { x: 0.22, y: 0.44 },
        { x: 0.39, y: 0.43 },
        { x: 0.45, y: 0.56 },
        { x: 0.52, y: 0.65 },
        { x: 0.49, y: 0.80 },
        { x: 0.23, y: 0.78 },
        { x: 0.16, y: 0.66 }
      ],
      [
        { x: 0.45, y: 0.63 },
        { x: 0.72, y: 0.50 },
        { x: 0.78, y: 0.62 },
        { x: 0.51, y: 0.75 }
      ],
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
      [
        { x: 0.02, y: 0.69 },
        { x: 0.30, y: 0.69 },
        { x: 0.31, y: 0.87 },
        { x: 0.02, y: 0.86 }
      ],
      [
        { x: 0.21, y: 0.69 },
        { x: 0.41, y: 0.54 },
        { x: 0.46, y: 0.63 },
        { x: 0.27, y: 0.78 }
      ],
      [
        { x: 0.33, y: 0.47 },
        { x: 0.54, y: 0.47 },
        { x: 0.78, y: 0.61 },
        { x: 0.76, y: 0.74 },
        { x: 0.56, y: 0.73 },
        { x: 0.38, y: 0.60 }
      ],
      [
        { x: 0.48, y: 0.45 },
        { x: 0.66, y: 0.36 },
        { x: 0.70, y: 0.46 },
        { x: 0.52, y: 0.54 }
      ],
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
        label: '가시박 덩굴',
        x: 0.80,
        y: 0.17,
        radius: 0.078,
        spriteKey: 'prop_vine_wall',
        scale: 0.20,
        requiredTool: 'weedingGloves',
        blockedMsg: '보라색 가시박 덩굴이 화명생태공원 길을 막고 있어요! 2구역 건강도를 80% 이상 올린 뒤 연구소장님께 [제초 장갑]을 받아요.',
        clearMsg: '제초 장갑으로 가시박 덩굴을 깔끔하게 치웠어요! 이제 [화명생태공원(3구역)]으로 갈 수 있어요!'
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
        id: 'z2_to_z3',
        type: 'WARP',
        label: '화명생태공원으로 ↑',
        targetZone: 'zone3',
        targetSpawn: { x: 0.10, y: 0.55 },
        x: 0.82,
        y: 0.07,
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
  },

  zone3: {
    id: 'zone3',
    name: '화명생태공원 · 낙동강 수변',
    shortName: '3구역 · 화명생태공원',
    bgKey: 'bg_zone3_park',
    spawn: { x: 0.10, y: 0.55 },
    walkablePolygons: [
      // 좌측에서 중앙 상단으로 이어지는 둑길
      [
        { x: 0.02, y: 0.49 },
        { x: 0.30, y: 0.46 },
        { x: 0.48, y: 0.25 },
        { x: 0.84, y: 0.16 },
        { x: 0.98, y: 0.14 },
        { x: 0.98, y: 0.29 },
        { x: 0.80, y: 0.31 },
        { x: 0.54, y: 0.37 },
        { x: 0.35, y: 0.59 },
        { x: 0.02, y: 0.62 }
      ],
      // 연못 나무 데크
      [
        { x: 0.56, y: 0.28 },
        { x: 0.78, y: 0.28 },
        { x: 0.78, y: 0.46 },
        { x: 0.64, y: 0.46 },
        { x: 0.64, y: 0.55 },
        { x: 0.56, y: 0.55 }
      ],
      // 하단 강가 모래터 (뉴트리아 밤 보스 및 은어 영역)
      [
        { x: 0.15, y: 0.60 },
        { x: 0.36, y: 0.60 },
        { x: 0.36, y: 0.85 },
        { x: 0.15, y: 0.85 }
      ]
    ],
    obstacles: [
      {
        id: 'z3_vine_wall',
        label: '가시박 덩굴',
        x: 0.46,
        y: 0.34,
        radius: 0.072,
        spriteKey: 'prop_vine_wall',
        scale: 0.19,
        requiredTool: 'weedingGloves',
        blockedMsg: '가시박 덩굴이 수변길을 막고 있어요! 제초 장갑이 필요해요.',
        clearMsg: '제초 장갑으로 화명생태공원의 가시박 덩굴을 깨끗이 정리했어요!'
      }
    ],
    hotspots: [
      {
        id: 'z3_to_z2',
        type: 'WARP',
        label: '← 화명 대천천으로',
        targetZone: 'zone2',
        targetSpawn: { x: 0.78, y: 0.16 },
        x: 0.05,
        y: 0.56,
        radius: 0.065
      },
      {
        id: 'z3_to_z4',
        type: 'WARP',
        label: '을숙도 습지로 →',
        targetZone: 'zone4',
        targetSpawn: { x: 0.13, y: 0.84 },
        x: 0.93,
        y: 0.21,
        radius: 0.07
      },
      {
        id: 'z3_director',
        type: 'NPC',
        label: '생태 연구소장',
        x: 0.22,
        y: 0.53,
        radius: 0.062,
        spriteKey: 'npc_director_field',
        scale: 0.135
      },
      {
        id: 'z3_muleoksae',
        type: 'ENCOUNTER',
        label: '갈대밭 억새',
        speciesId: 'muleoksae',
        x: 0.34,
        y: 0.48,
        radius: 0.06,
        markerKind: 'native'
      },
      {
        id: 'z3_goldenrod',
        type: 'ENCOUNTER',
        label: '노란 풀숲',
        speciesId: 'goldenrod',
        x: 0.57,
        y: 0.25,
        radius: 0.06,
        markerKind: 'invasive'
      },
      {
        id: 'z3_burcucumber',
        type: 'ENCOUNTER',
        label: '덩굴 숲길',
        speciesId: 'burcucumber',
        x: 0.77,
        y: 0.23,
        radius: 0.06,
        markerKind: 'invasive'
      },
      {
        id: 'z3_euneo',
        type: 'ENCOUNTER',
        label: '낙동강 물가',
        speciesId: 'euneo',
        x: 0.26,
        y: 0.79,
        radius: 0.065,
        markerKind: 'native',
        timeRequired: 'DAY'
      },
      {
        id: 'z3_nutria',
        type: 'ENCOUNTER',
        label: '밤의 보스 · 뉴트리아',
        speciesId: 'nutria',
        x: 0.26,
        y: 0.79,
        radius: 0.07,
        markerKind: 'boss',
        timeRequired: 'NIGHT'
      },
      {
        id: 'z3_prickly_lily',
        type: 'CAMERA',
        label: '가시연꽃 연못',
        speciesId: 'prickly_lily',
        x: 0.63,
        y: 0.48,
        radius: 0.07,
        markerKind: 'endangered',
        timeRequired: 'DAY',
        minHealth: 75
      }
    ]
  },

  zone4: {
    id: 'zone4',
    name: '낙동강하구둑 · 을숙도 습지',
    shortName: '4구역 · 을숙도 습지',
    bgKey: 'bg_zone4_estuary',
    spawn: { x: 0.13, y: 0.84 },
    walkablePolygons: [
      // 좌하단 진입 다리
      [
        { x: 0.04, y: 0.78 },
        { x: 0.30, y: 0.60 },
        { x: 0.38, y: 0.69 },
        { x: 0.14, y: 0.92 }
      ],
      // 중앙 전망 데크
      [
        { x: 0.22, y: 0.45 },
        { x: 0.56, y: 0.45 },
        { x: 0.58, y: 0.70 },
        { x: 0.24, y: 0.70 }
      ],
      // 우상단 관찰 데크
      [
        { x: 0.44, y: 0.44 },
        { x: 0.64, y: 0.28 },
        { x: 0.73, y: 0.37 },
        { x: 0.52, y: 0.54 }
      ]
    ],
    obstacles: [],
    hotspots: [
      {
        id: 'z4_to_z3',
        type: 'WARP',
        label: '← 화명생태공원으로',
        targetZone: 'zone3',
        targetSpawn: { x: 0.86, y: 0.21 },
        x: 0.09,
        y: 0.88,
        radius: 0.065
      },
      {
        id: 'z4_director',
        type: 'NPC',
        label: '생태 연구소장',
        x: 0.34,
        y: 0.55,
        radius: 0.065,
        spriteKey: 'npc_director_field',
        scale: 0.135
      },
      {
        id: 'z4_bass',
        type: 'ENCOUNTER',
        label: '하구 물가 배스',
        speciesId: 'bass',
        x: 0.26,
        y: 0.52,
        radius: 0.06,
        markerKind: 'invasive'
      },
      {
        id: 'z4_goldenrod',
        type: 'ENCOUNTER',
        label: '습지 외래 풀',
        speciesId: 'goldenrod',
        x: 0.51,
        y: 0.63,
        radius: 0.06,
        markerKind: 'invasive'
      },
      {
        id: 'z4_euneo',
        type: 'ENCOUNTER',
        label: '하구 은어 떼',
        speciesId: 'euneo',
        x: 0.45,
        y: 0.64,
        radius: 0.06,
        markerKind: 'native'
      },
      {
        id: 'z4_swan',
        type: 'CAMERA',
        label: '큰고니 관찰 지점',
        speciesId: 'swan',
        x: 0.55,
        y: 0.44,
        radius: 0.065,
        markerKind: 'endangered',
        timeRequired: 'DAY',
        minHealth: 80
      },
      // 밤 전용 수달 발자국 3개 (건강도 80% 이상 시 출현)
      {
        id: 'z4_print_1',
        type: 'OTTER_PRINT',
        label: '반짝이는 발자국 1',
        x: 0.42,
        y: 0.52,
        radius: 0.055,
        timeRequired: 'NIGHT',
        minHealth: 80
      },
      {
        id: 'z4_print_2',
        type: 'OTTER_PRINT',
        label: '반짝이는 발자국 2',
        x: 0.55,
        y: 0.43,
        radius: 0.055,
        timeRequired: 'NIGHT',
        minHealth: 80
      },
      {
        id: 'z4_print_3',
        type: 'OTTER_PRINT',
        label: '반짝이는 발자국 3',
        x: 0.65,
        y: 0.34,
        radius: 0.055,
        timeRequired: 'NIGHT',
        minHealth: 80
      },
      // 발자국 3개 완료 시 수달 카메라 출현
      {
        id: 'z4_otter',
        type: 'CAMERA',
        label: '수달 관찰 바위',
        speciesId: 'otter',
        x: 0.68,
        y: 0.32,
        radius: 0.07,
        markerKind: 'endangered',
        timeRequired: 'NIGHT',
        requiresOtterPrints: true
      },
      // 큰고니 + 수달 촬영 완료 시 에코센터 최종 심사 진입
      {
        id: 'z4_to_ecocenter',
        type: 'CHAMPION_WARP',
        label: '★ 에코센터 최종 심사 ★',
        x: 0.36,
        y: 0.47,
        radius: 0.07
      }
    ]
  }
};

export const WORLD_ZONES_META = [
  { id: 'zone1', name: '1구역 · 금정산 계곡 & 대천천 상류', desc: '버들치·갈겨니를 보살피며 도구를 익혀요.' },
  { id: 'zone2', name: '2구역 · 화명 대천천 중·하류', desc: '큰입배스·붉은귀거북을 격리하고 징검다리를 정화해요.' },
  { id: 'zone3', name: '3구역 · 화명생태공원 & 낙동강 수변', desc: '가시박을 치우고 낮 가시연꽃·밤 보스 뉴트리아를 만나요.' },
  { id: 'zone4', name: '4구역 · 을숙도 습지 & 에코센터', desc: '낮 큰고니·밤 수달을 촬영하고 최종 퀴즈 심사에 도전해요.' }
];
