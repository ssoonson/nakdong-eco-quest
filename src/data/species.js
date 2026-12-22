export const SPECIES_DATA = {
  // ===== 토종 생물 (5종) =====
  beodeulchi: {
    id: 'beodeulchi',
    name: '버들치',
    category: 'native',
    categoryLabel: '토종',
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
  muleoksae: {
    id: 'muleoksae',
    name: '물억새',
    category: 'native',
    categoryLabel: '토종',
    spriteKey: 'sp_muleoksae',
    habitat: '화명생태공원 수변',
    activeTime: '낮과 밤 모두',
    hint: '강가 흙을 지켜 주고 새들의 쉼터가 되는 고마운 풀이에요!',
    introMsg: '바람에 흔들리는 토종 풀 물억새예요! 주변 쓰레기를 치우고 잘 보살펴 줄까요?',
    careMsg: {
      trash: '억새 줄기 사이에 낀 플라스틱 쓰레기를 집게로 쏙 꺼냈어요!',
      clean: '햇빛을 잘 받을 수 있게 주변 잡초와 흙을 정돈해 주었어요.',
      observe: '돋보기로 관찰했어요! 은빛 이삭이 새들의 포근한 쉼터가 된대요.'
    },
    completeMsg: '물억새가 더 튼튼하게 자라났어요! 화명생태공원이 푸릇푸릇해졌어요!'
  },
  euneo: {
    id: 'euneo',
    name: '은어',
    category: 'native',
    categoryLabel: '토종',
    spriteKey: 'sp_euneo',
    habitat: '화명생태공원 · 낙동강 하구',
    activeTime: '해가 뜬 낮',
    hint: '강과 바다를 오가며 수박 향이 나는 토종 물고기예요!',
    introMsg: '은빛으로 반짝이는 토종 친구 은어가 헤엄쳐 왔어요! 살 곳을 지켜 줄까요?',
    careMsg: {
      trash: '강물에 떠다니는 페트병을 얼른 주웠어요! 은어가 반짝이며 인사해요.',
      clean: '은어가 좋아하는 깨끗한 자갈 바닥을 정리해 주었어요.',
      observe: '돋보기로 관찰했어요! 아가미 뒤의 노란 반점과 싱그러운 수박 향이 특징이에요.'
    },
    completeMsg: '은어와 친해졌어요! 낙동강 물길이 훨씬 맑아졌어요!'
  },

  // ===== 외래종 (5종) =====
  bass: {
    id: 'bass',
    name: '큰입배스',
    category: 'invasive',
    categoryLabel: '외래종',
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
    spriteKey: 'sp_turtle',
    habitat: '화명 대천천 강가 바위',
    activeTime: '해가 뜬 낮',
    hint: '귀 옆이 빨갛고 토종 거북의 자리를 빼앗아 수거망으로 격리해요!',
    introMsg: '강가 바위 위에서 외래종 붉은귀거북을 발견했어요! 조심조심 유인해 볼까요?',
    lureMsg: '천천히 먹이로 유인했어요! 붉은귀거북이 경계를 풀고 다가와요.',
    splashMsg: '붉은귀거북이 등껍질로 톡 밀치고 물로 숨으려 해요! (체력 -1)',
    failNetMsg: '등껍질 속으로 쏙 숨어 버렸어요! 먹이 유인으로 경계심을 먼저 낮춰요.',
    successMsg: '성공! 붉은귀거북을 수거망으로 안전하게 옮겼어요! 강이 깨끗해졌어요!'
  },
  goldenrod: {
    id: 'goldenrod',
    name: '양미역취',
    category: 'invasive',
    categoryLabel: '외래종',
    isPlant: true,
    spriteKey: 'sp_goldenrod',
    habitat: '화명생태공원 풀밭',
    activeTime: '해가 뜬 낮',
    hint: '옆에 있는 토종 풀이 못 자라게 막는 노란 외래종 식물이에요!',
    introMsg: '노란 외래종 식물 양미역취가 잔뜩 퍼져 있어요! 먼저 줄기를 흔들어 씨앗이 안 날리게 정리해요.',
    lureMsg: '조심조심 줄기를 모아 묶었어요! 이제 뿌리째 뽑아 봉투에 담을 수 있어요.',
    splashMsg: '꽃가루가 폴폴 날려서 재채기가 났어요! (체력 -1)',
    failNetMsg: '줄기가 너무 엉켜 있어요! 먼저 정리해서 힘을 빼 준 뒤 수거해요.',
    successMsg: '성공! 양미역취를 뿌리째 깔끔하게 수거했어요! 토종 풀들이 숨을 쉬어요!'
  },
  burcucumber: {
    id: 'burcucumber',
    name: '가시박',
    category: 'invasive',
    categoryLabel: '외래종',
    isPlant: true,
    spriteKey: 'sp_burcucumber',
    habitat: '화명생태공원 숲길',
    activeTime: '낮과 밤 모두',
    hint: '나무와 풀을 덩굴로 휘감아 햇빛을 가려 버려요!',
    introMsg: '가시 돋친 외래종 덩굴 가시박이에요! 덩굴을 먼저 느슨하게 풀어낸 뒤 수거해요.',
    lureMsg: '제초 장갑으로 얽힌 덩굴을 조심조심 풀었어요! 이제 뽑아낼 수 있어요.',
    splashMsg: '가시 열매에 살짝 스쳤어요! (체력 -1)',
    failNetMsg: '덩굴이 나무에 꽉 감겨 있어요! 먼저 덩굴을 풀어 경계심을 낮춰요.',
    successMsg: '성공! 가시박 덩굴을 깔끔하게 제거했어요! 나무에 다시 햇빛이 비쳐요!'
  },
  nutria: {
    id: 'nutria',
    name: '거대 뉴트리아',
    category: 'invasive',
    categoryLabel: '외래종 · 보스',
    isBoss: true,
    spriteKey: 'sp_nutria',
    habitat: '화명생태공원 수변 (밤)',
    activeTime: '깜깜한 밤',
    hint: '주황 앞니로 강가 풀과 둑을 갉아먹는 밤의 교란종이에요!',
    introMsg: '어둠 속에서 밤의 보스 [거대 뉴트리아]가 나타났어요! 차분히 먹이로 유인해 경계심을 낮춰요!',
    lureMsg: '맛있는 풀 먹이로 유인했어요! 거대 뉴트리아가 주춤하며 다가와요.',
    splashMsg: '거대 뉴트리아가 주황 앞니를 드러내며 꼬리를 쳤어요! (체력 -1)',
    failNetMsg: '아직 힘이 넘쳐서 수거망을 피해 버렸어요! 먹이 유인으로 충분히 진정시켜요.',
    successMsg: '대성공!! 거대 뉴트리아를 대형 수거망으로 안전하게 격리했어요! 화명생태공원이 안전해졌어요!'
  },

  // ===== 멸종위기보호종 (3종 - 카메라 촬영) =====
  prickly_lily: {
    id: 'prickly_lily',
    name: '가시연꽃',
    category: 'endangered',
    categoryLabel: '보호종 · Ⅱ급',
    spriteKey: 'sp_prickly_lily',
    habitat: '화명생태공원 연못',
    activeTime: '해가 뜬 낮',
    hint: '가시 잎 사이로 피어나는 귀한 보라색 멸종위기 2급 꽃이에요!',
    cameraMsg: '화명생태공원이 깨끗해지자 멸종위기 2급 [가시연꽃]이 피어났어요! 꺾지 말고 사진으로 남겨요!',
    photoDoneMsg: '찰칵! 보라색 가시연꽃을 생태 도감에 멋지게 기록했어요!'
  },
  swan: {
    id: 'swan',
    name: '큰고니',
    category: 'endangered',
    categoryLabel: '보호종 · Ⅱ급',
    spriteKey: 'sp_swan',
    habitat: '을숙도 하구 습지',
    activeTime: '해가 뜬 낮',
    hint: '깨끗한 겨울 습지를 찾아오는 하얀 멸종위기 2급 철새예요!',
    cameraMsg: '우아한 멸종위기 2급 철새 [큰고니]가 을숙도 습지에 내려앉았어요! 놀라지 않게 조용히 찰칵!',
    photoDoneMsg: '찰칵! 하얀 큰고니의 멋진 모습을 생태 도감에 기록했어요!'
  },
  otter: {
    id: 'otter',
    name: '수달',
    category: 'endangered',
    categoryLabel: '보호종 · Ⅰ급',
    spriteKey: 'sp_otter',
    habitat: '을숙도 맑은 물가',
    activeTime: '깜깜한 밤',
    hint: '물이 깨끗해야 돌아오는 멸종위기 1급 친구! 조용히 사진만 찍어요!',
    cameraMsg: '멸종위기 1급 [수달]이 깨끗해진 을숙도 물가 바위로 돌아왔어요! 놀라지 않게 조용히 찰칵!',
    photoDoneMsg: '찰칵! 반가운 수달을 생태 도감에 기록했어요! 이제 에코센터 최종 심사에 도전할 수 있어요!'
  }
};

export const SPECIES_ORDER = [
  'beodeulchi', 'galgyeoni', 'kkeokji', 'muleoksae', 'euneo',
  'bass', 'turtle', 'goldenrod', 'burcucumber', 'nutria',
  'prickly_lily', 'swan', 'otter'
];
