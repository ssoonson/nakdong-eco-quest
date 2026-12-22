# 낙동강 생태 지킴이: 에코 퀘스트 (Phase 1)

초등 1~2학년 눈높이에 맞춰 제작한 **16비트 레트로 픽셀 생태 탐험 RPG**입니다.
GitHub 저장소(`ssoonson/nakdong-eco-quest`)와 **Cloudflare Pages** 정적 배포 구조에 맞춰 구성되어 있습니다.

---

## 1. 이미지 에셋 넣는 방법 (WebP / PNG 모두 자동 지원)

코드(`src/engine/assetLoader.js`)가 **`.webp`를 먼저 찾고, 없으면 `.png`를 자동으로 불러옵니다.**
또한 캐릭터·소품·생물 이미지에 흰 배경이 남아 있더라도 테두리부터 연결된 바깥 흰 배경을 자동으로 투명 처리해 줍니다.

### Phase 1 필수 에셋 (20장)

| 폴더 (`public/assets/...`) | 파일명 (`.webp` 또는 `.png`) | 설명 |
|---|---|---|
| `backgrounds/` | `bg_title` | 타이틀 배경 (16:9) |
| `backgrounds/` | `bg_zone1_valley` | 1구역 금정산 계곡 고정맵 (16:9) |
| `backgrounds/` | `bg_zone2_stream` | 2구역 화명 대천천 고정맵 (16:9) |
| `backgrounds/` | `bg_encounter_day` | 낮 조우 배경 (16:9) |
| `backgrounds/` | `bg_encounter_night` | 밤 조우 배경 (16:9) |
| `characters/` | `player_front` | 주인공 앞모습 기본컷 |
| `characters/` | `player_back` | 주인공 뒷모습 기본컷 |
| `characters/` | `player_side` | 주인공 옆모습 기본컷 (오른쪽) |
| `characters/` | `player_action_care` | 토종 돌봄 조우 뒷모습 (돋보기·집게) |
| `characters/` | `player_action_net` | 외래종 격리 조우 뒷모습 (수거망) |
| `characters/` | `player_portrait` | 수료/완료용 주인공 정면 초상화 |
| `characters/` | `npc_director_field` | 필드 생태 연구소장 NPC |
| `props/` | `prop_polluted_water` | 오염된 징검다리 거품 |
| `props/` | `prop_vine_wall` | 가시박 덩굴 장벽 (Phase 2 예고) |
| `props/` | `prop_trash_bottle` | 물에 뜬 페트병 쓰레기 |
| `species/` | `sp_beodeulchi` | 버들치 (토종) |
| `species/` | `sp_galgyeoni` | 갈겨니 (토종) |
| `species/` | `sp_kkeokji` | 꺾지 (토종) |
| `species/` | `sp_bass` | 큰입배스 (외래종) |
| `species/` | `sp_turtle` | 붉은귀거북 (외래종) |

> **WebP 변환 팁:** `squoosh.app`이나 이미지 일괄 변환 도구에서 **Lossless WebP(또는 품질 90)**로 변환해 넣으면 교실 태블릿 동시 접속 시 로딩 속도가 훨씬 빨라집니다.

---

## 2. 로컬 실행 및 Cloudflare Pages 배포

### 로컬 테스트
```bash
npm install
npm run dev
```

### GitHub + Cloudflare Pages 배포
1. 이 폴더 내용을 GitHub 저장소(`ssoonson/nakdong-eco-quest`)에 푸시합니다.
2. Cloudflare 대시보드 → **Workers & Pages** → **Create application** → **Pages** → **Import an existing Git repository**에서 저장소를 선택합니다.
3. 빌드 설정을 아래처럼 입력하고 배포합니다.
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. `public/_headers` 파일이 자동으로 적용되어 이미지가 브라우저에 캐시됩니다.

---

## 3. 조작법 & `D` 키 좌표 편집 모드

- **태블릿 / 모바일:** 가고 싶은 길이나 생물·NPC를 손가락으로 **톡 터치**하면 자동으로 이동하고 상호작용합니다.
- **PC:** 방향키 / `WASD` 이동, `Space` / `Enter` 확인, `Esc` 에코기어, 마우스 클릭 이동.
- **좌표 보정 디버그 모드 (`D` 키):**
  - 게임 중 키보드 **`D`**를 누르면 이동 가능 영역(초록 다각형)과 핫스팟(노란 원)이 표시됩니다.
  - 화면을 클릭해 새 다각형 좌표를 찍은 뒤 **`좌표 복사`**를 눌러 `src/data/maps.js`에 바로 붙여넣을 수 있습니다.
  - `1구역 이동` / `2구역 바로 이동` / `정화키트 지급` / `건강도 +20%` 테스트 버튼도 함께 제공됩니다.
