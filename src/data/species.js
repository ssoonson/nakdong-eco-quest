export const SPECIES_DATA = {
  // ===== Phase 1 등장 생물 (5종) =====
  beodeulchi: {
    id: 'beodeulchi',
    name: '버들치',
    category: 'native',
    categoryLabel: '토종',
    phase: 1,
    spriteKey: 'sp_beodeulchi',
    habitat: '금정산 맑은 계곡 (1급수)',
    activeTime: '낮과 밤 모두',
    hint: '버들치가 살면 물이 아주 깨끗하다는 뜻이에요!',
    introMsg: '맑은 계곡 토종 친구 버들치가 반갑게 다가왔어요! 살 곳을 깨끗하게 지켜 줄까요?',
    careMsg: {
      trash: '집게로 페트병 쓰레기를 쏙 주웠어요! 버들치가 기뻐하며 헤엄쳐요.',
      clean: '물가 돌 틈의 흙탕물을 깨끗이 정리했어요! 물이 반짝거려요.',
      observe: '돋보기로 관찰했어요! 등 쪽의 작은 점과 맑은 물이 도감에 기록됐어요.'
    },
    completeMsg: '버들치와 아주 친해졌어요! 강 건강도가 오르고 체력이 회복됐어요!'
  },
  galgyeoni: {
    id: 'galgyeoni',
    name: '갈겨니',
    category: 'native',
    categoryLabel: '토종',
    phase: 1,
    spriteKey: 'sp_galgyeoni',
    habitat: '대천천 맑은 여울',
    activeTime: '해가 뜬 낮',
    hint: '여울을 빠르게 헤엄치는 우리 강 토종 물고기예요!',
    introMsg: '반짝이는 토종 친구 갈겨니가 물결 사이로 보여요! 어떻게 도와줄까요?',
    careMsg: {
      trash: '물가에 떠내려온 쓰레기를 치워 주었어요! 갈겨니가 신나게 점프해요.',
      clean: '갈겨니가 쉬는 여울을 맑게 정리해 주었어요!',
      observe: '돋보기로 관찰했어요! 옆구리의 짙은 줄무늬가 멋져요.'
    },
    completeMsg: '갈겨니와 친구가 되었어요! 대천천이 더 맑아졌어요!'
  },
  kkeokji: {
    id: 'kkeokji',
    name: '꺾지',
    category: 'native',
    categoryLabel: '토종',
    phase: 1,
    spriteKey: 'sp_kkeokji',
    habitat: '화명 대천천 바위 틈',
    activeTime: '낮과 밤 모두',
    hint: '바위 틈에 숨어 사는 씩씩한 우리 토종 물고기예요!',
    introMsg: '돌 틈 사이로 토종 친구 꺾지가 고개를 내밀었어요! 살 곳을 보살펴 줄까요?',
    careMsg: {
      trash: '바위 사이에 낀 쓰레기를 집게로 깔끔하게 치웠어요!',
      clean: '꺾지가 숨어 쉴 수 있게 깨끗한 돌 쉼터를 정리해 주었어요.',
      observe: '돋보기로 관찰했어요! 아가미 뚜껑에 있는 동그란 무늬가 특징이에요.'
    },
    completeMsg: '꺾지가 안심하고 바위 틈으로 들어갔어요! 화명 대천천이 더 건강해졌어요!'
  },
  bass: {
    id: 'bass',
    name: '큰입배스',
    category: 'invasive',
    categoryLabel: '외래종',
    phase: 1,
    spriteKey: 'sp_bass',
    habitat: '화명 대천천 · 낙동강',
    activeTime: '해가 뜬 낮',
    hint: '큰 입으로 우리 토종 물고기를 잡아먹어 수거망으로 따로 옮겨요!',
    introMsg: '앗! 외래종 큰입배스가 나타났어요! 먼저 먹이로 유인해 경계심을 낮춰 볼까요?',
    lureMsg: '먹이를 던져 주의를 끌었어요! 큰입배스의 경계심이 뚝 떨어졌어요.',
    splashMsg: '큰입배스가 꼬리로 물보라를 튀겼어요! (체력 -1)',
    failNetMsg: '아직 경계심이 높아서 피해 버렸어요! 먹이 유인으로 먼저 잠잠하게 해요.',
    successMsg: '성공! 큰입배스를 수거망으로 안전하게 격리했어요! 강 건강도가 쑥 올랐어요!'
  },
  turtle: {
    id: 'turtle',
    name: '붉은귀거북',
    category: 'invasive',
    categoryLabel: '외래종',
    phase: 1,
    spriteKey: 'sp_turtle',
    habitat: '화명 대천천 강가 바위',
    activeTime: '해가 뜬 낮',
    hint: '귀 옆이 빨갛고 토종 거북의 자리를 빼앗아 수거망으로 격리해요!',
    introMsg: '강가 바위 위에서 외래종 붉은귀거북을 발견했어요! 조심조심 유인해 볼까요?',
    lureMsg: '천천히 먹이로 유인했어요! 붉은귀거북이 경계를 풀고 다가와요.',
    splashMsg: '붉은귀거북이 등껍질로 톡 밀치고 물로 숨으려 해요! (체력 -1)',
    failNetMsg: '등껍질 속으로 쏙 숨어 버렸어요! 먹이 유인으로 경계심을 먼저 낮춰요.',
    successMsg: '성공! 붉은귀거북을 수거망으로 안전하게 옮겼어요! 화명 대천천이 깨끗해졌어요!'
  },

  // ===== Phase 2 예정 생물 (8종 - 도감 미리보기용) =====
  muleoksae: {
    id: 'muleoksae',
    name: '물억새',
    category: 'native',
    categoryLabel: '토종',
    phase: 2,
    spriteKey: 'sp_muleoksae',
    habitat: '화명생태공원 수변',
    activeTime: '낮과 밤 모두',
    hint: '강가 흙을 지켜 주고 새들의 쉼터가 되는 고마운 풀이에요!'
  },
  euneo: {
    id: 'euneo',
    name: '은어',
    category: 'native',
    categoryLabel: '토종',
    phase: 2,
    spriteKey: 'sp_euneo',
    habitat: '화명생태공원 · 낙동강',
    activeTime: '해가 뜬 낮',
    hint: '강과 바다를 오가며 수박 향이 나는 토종 물고기예요!'
  },
  goldenrod: {
    id: 'goldenrod',
    name: '양미역취',
    category: 'invasive',
    categoryLabel: '외래종',
    phase: 2,
    spriteKey: 'sp_goldenrod',
    habitat: '화명생태공원 풀밭',
    activeTime: '해가 뜬 낮',
    hint: '옆에 있는 토종 풀이 못 자라게 막는 노란 외래종 식물이에요!'
  },
  burcucumber: {
    id: 'burcucumber',
    name: '가시박',
    category: 'invasive',
    categoryLabel: '외래종',
    phase: 2,
    spriteKey: 'sp_burcucumber',
    habitat: '화명생태공원 숲길',
    activeTime: '낮과 밤 모두',
    hint: '나무와 풀을 덩굴로 휘감아 햇빛을 가려 버려요!'
  },
  nutria: {
    id: 'nutria',
    name: '거대 뉴트리아',
    category: 'invasive',
    categoryLabel: '외래종',
    phase: 2,
    spriteKey: 'sp_nutria',
    habitat: '화명생태공원 수변 (밤)',
    activeTime: '깜깜한 밤',
    hint: '주황 앞니로 강가 풀과 둑을 갉아먹는 밤의 교란종이에요!'
  },
  prickly_lily: {
    id: 'prickly_lily',
    name: '가시연꽃',
    category: 'endangered',
    categoryLabel: '보호종',
    phase: 2,
    spriteKey: 'sp_prickly_lily',
    habitat: '화명생태공원 연못',
    activeTime: '해가 뜬 낮',
    hint: '가시 잎 사이로 피어나는 귀한 보라색 멸종위기 2급 꽃이에요!'
  },
  swan: {
    id: 'swan',
    name: '큰고니',
    category: 'endangered',
    categoryLabel: '보호종',
    phase: 2,
    spriteKey: 'sp_swan',
    habitat: '을숙도 하구 습지',
    activeTime: '해가 뜬 낮',
    hint: '깨끗한 겨울 습지를 찾아오는 하얀 멸종위기 2급 철새예요!'
  },
  otter: {
    id: 'otter',
    name: '수달',
    category: 'endangered',
    categoryLabel: '보호종',
    phase: 2,
    spriteKey: 'sp_otter',
    habitat: '을숙도 맑은 물가',
    activeTime: '깜깜한 밤',
    hint: '물이 깨끗해야 돌아오는 멸종위기 1급 친구! 조용히 사진만 찍어요!'
  }
};

export const SPECIES_ORDER = [
  'beodeulchi', 'galgyeoni', 'kkeokji', 'muleoksae', 'euneo',
  'bass', 'turtle', 'goldenrod', 'burcucumber', 'nutria',
  'prickly_lily', 'swan', 'otter'
];
