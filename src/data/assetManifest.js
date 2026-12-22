/**
 * 전체 에셋 매니페스트
 * - assetLoader가 각 basePath에 대해 `.webp`를 먼저 찾고, 없으면 `.png`를 자동으로 불러옵니다.
 * - 두 파일 모두 없어도 게임이 멈추지 않고 임시 16비트 픽셀 그래픽으로 자동 대체됩니다.
 * - removeWhiteBg: true 인 스프라이트는 바깥 테두리가 흰색일 때 자동으로 투명 처리합니다.
 */
export const ASSET_MANIFEST = {
  // ===== 배치 1: 16:9 순수 배경 =====
  bg_title: { basePath: 'assets/backgrounds/bg_title', removeWhiteBg: false },
  bg_zone1_valley: { basePath: 'assets/backgrounds/bg_zone1_valley', removeWhiteBg: false },
  bg_zone2_stream: { basePath: 'assets/backgrounds/bg_zone2_stream', removeWhiteBg: false },
  bg_zone3_park: { basePath: 'assets/backgrounds/bg_zone3_park', removeWhiteBg: false },
  bg_zone4_estuary: { basePath: 'assets/backgrounds/bg_zone4_estuary', removeWhiteBg: false },
  bg_ecocenter: { basePath: 'assets/backgrounds/bg_ecocenter', removeWhiteBg: false },
  bg_encounter_day: { basePath: 'assets/backgrounds/bg_encounter_day', removeWhiteBg: false },
  bg_encounter_night: { basePath: 'assets/backgrounds/bg_encounter_night', removeWhiteBg: false },

  // ===== 배치 2: 캐릭터 & NPC (1:1) =====
  player_front: { basePath: 'assets/characters/player_front', removeWhiteBg: true },
  player_back: { basePath: 'assets/characters/player_back', removeWhiteBg: true },
  player_side: { basePath: 'assets/characters/player_side', removeWhiteBg: true },
  player_action_care: { basePath: 'assets/characters/player_action_care', removeWhiteBg: true },
  player_action_net: { basePath: 'assets/characters/player_action_net', removeWhiteBg: true },
  player_action_quiz: { basePath: 'assets/characters/player_action_quiz', removeWhiteBg: true },
  player_portrait: { basePath: 'assets/characters/player_portrait', removeWhiteBg: true },
  npc_director_field: { basePath: 'assets/characters/npc_director_field', removeWhiteBg: true },
  npc_director_quiz: { basePath: 'assets/characters/npc_director_quiz', removeWhiteBg: true },

  // ===== 배치 2: 소품 & 장애물 (1:1) =====
  prop_vine_wall: { basePath: 'assets/props/prop_vine_wall', removeWhiteBg: true },
  prop_polluted_water: { basePath: 'assets/props/prop_polluted_water', removeWhiteBg: true },
  prop_trash_bottle: { basePath: 'assets/props/prop_trash_bottle', removeWhiteBg: true },
  prop_otter_print: { basePath: 'assets/props/prop_otter_print', removeWhiteBg: true },

  // ===== 배치 3: 등장 생물 13종 (1:1) =====
  sp_beodeulchi: { basePath: 'assets/species/sp_beodeulchi', removeWhiteBg: true },
  sp_galgyeoni: { basePath: 'assets/species/sp_galgyeoni', removeWhiteBg: true },
  sp_kkeokji: { basePath: 'assets/species/sp_kkeokji', removeWhiteBg: true },
  sp_muleoksae: { basePath: 'assets/species/sp_muleoksae', removeWhiteBg: true, tolerance: 18 },
  sp_euneo: { basePath: 'assets/species/sp_euneo', removeWhiteBg: true },
  sp_bass: { basePath: 'assets/species/sp_bass', removeWhiteBg: true },
  sp_turtle: { basePath: 'assets/species/sp_turtle', removeWhiteBg: true },
  sp_goldenrod: { basePath: 'assets/species/sp_goldenrod', removeWhiteBg: true },
  sp_burcucumber: { basePath: 'assets/species/sp_burcucumber', removeWhiteBg: true },
  sp_nutria: { basePath: 'assets/species/sp_nutria', removeWhiteBg: true },
  sp_prickly_lily: { basePath: 'assets/species/sp_prickly_lily', removeWhiteBg: true },
  sp_swan: { basePath: 'assets/species/sp_swan', removeWhiteBg: true, tolerance: 15 },
  sp_otter: { basePath: 'assets/species/sp_otter', removeWhiteBg: true, tolerance: 20 }
};

/** Phase 1 구동에 먼저 불러올 핵심 18개 에셋 */
export const PHASE1_ASSET_KEYS = [
  'bg_title',
  'bg_zone1_valley',
  'bg_zone2_stream',
  'bg_encounter_day',
  'bg_encounter_night',
  'player_front',
  'player_back',
  'player_side',
  'player_action_care',
  'player_action_net',
  'player_portrait',
  'npc_director_field',
  'prop_vine_wall',
  'prop_polluted_water',
  'prop_trash_bottle',
  'sp_beodeulchi',
  'sp_galgyeoni',
  'sp_kkeokji',
  'sp_bass',
  'sp_turtle'
];
