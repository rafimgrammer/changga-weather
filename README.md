# 하늘, 열다 · 날씨 추천 앱

오늘 날씨에 맞춰 **옷 · 음악 · 먹을거 · 할 일**을 골라 주는 웹앱입니다.
나무 창틀 너머로 실제 하늘이 보이고, 추천은 창가에 붙인 메모지로 나타납니다.

**🔗 바로 가기: https://changga-weather.netlify.app/**

## 실행

```bash
npm install
npm run dev      # 개발 서버
npm run build    # 타입 체크 + 빌드 → dist/
npm run preview  # 빌드 결과 미리 보기
```

해시 라우터(`#/city/서울?id=…`)를 쓰기 때문에 서버 설정 없이 `dist` 폴더만 Netlify 같은 정적 호스팅에 올리면 됩니다.

## 배포 (Netlify)

저장소에 `netlify.toml`이 들어 있어서, Netlify에서 이 GitHub 저장소를 연결하기만 하면 설정이 자동으로 잡힙니다.

- 빌드 명령: `npm run build`
- 배포 폴더: `dist`
- Node 버전: 22

`main` 브랜치에 푸시할 때마다 Netlify가 다시 빌드해서 배포합니다.

- 배포 주소: https://changga-weather.netlify.app/

### 카카오톡 공유 설정

공유 시트의 "카카오톡으로 보내기" 버튼은 카카오 JavaScript 키가 있을 때만 나타납니다.

1. [카카오 개발자 콘솔](https://developers.kakao.com/) → 내 애플리케이션 → **앱 키**에서 **JavaScript 키**를 복사합니다.
2. **플랫폼 → Web → 사이트 도메인**에 `https://changga-weather.netlify.app`(그리고 개발용 `http://localhost:5173`)을 등록합니다.
3. Netlify → Site configuration → **Environment variables**에 `VITE_KAKAO_JS_KEY` = JavaScript 키를 추가하고 다시 배포합니다.
4. 내 컴퓨터에서 쓸 때는 `.env.example`을 `.env.local`로 복사해 키를 넣습니다 (`.env.local`은 git에 올라가지 않습니다).

보낼 때는 공유 카드 이미지를 카카오 서버에 올려 메시지에 붙이고, 이미지 올리기가 실패하면 글자 메시지로 보냅니다.

## 공모전 조건 체크

- 날씨: Open-Meteo 예보 API와 지오코딩 API(language=ko)만 씁니다. API 키 없이 브라우저에서 바로 호출합니다.
- 국내 지역: 시·도 → 시·군·구 → 읍·면·동 목록과 좌표를 앱 안에 넣어 두고(`src/lib/korea.ts`, `src/data/dong.json`), 지오코딩 없이 좌표로 바로 날씨를 부릅니다. 읍·면·동 좌표는 통계청 SGIS 행정동 경계(공공누리 제1유형)를 vuski/admdongkor가 가공한 데이터(CC BY 4.0)에서 중심점을 계산한 것이며, 화면 아래와 이 문서에 출처를 표시합니다.
- 출처: 모든 화면 아래에 "날씨 정보: Open-Meteo (CC BY 4.0)"와 링크를 표시합니다.
- 위치: 도시 검색, 또는 브라우저 위치(navigator.geolocation)를 씁니다. 좌표는 탭 메모리에만 두고(소수 둘째 자리까지) 날씨 API 말고는 어디에도 보내거나 저장하지 않습니다. 내 위치로 연 창문은 링크 공유도 하지 않습니다. 위치 권한을 거부하면 도시 선택으로 넘어갑니다.
- 광고·제휴·쇼핑 링크는 없습니다.
- 음악은 음원 없이 "곡 제목 - 가수"로 추천합니다. 곡마다 멜론·유튜브 뮤직·스포티파이의 **검색 결과 페이지** 링크(제휴·추적 코드 없음)를 새 창으로 엽니다.
- 그림은 모두 CSS · SVG · 캔버스로 직접 그렸습니다. 글꼴은 @fontsource로 함께 묶었습니다(OFL).

## 구조

```
src/
  app/                       ← Next.js App Router 모양 (실제 Next.js는 안 씀)
    layout.tsx               공용 틀 (상단 바, 환경음 토글, 출처, 디버그 패널)
    page.tsx                 첫 화면: 창문 열 동네 고르기
    city/[name]/page.tsx     도시별 날씨 + 추천 4가지 + 시트 + 공유
    loading.tsx              스켈레톤 (Suspense fallback)
    error.tsx                Error Boundary + 오류 화면
    not-found.tsx            404
  router/                    작은 해시 라우터 (lazy 코드 스플리팅, hover prefetch, 페이지별 title/description)
  context/                   Sky(날씨×시간대) · Particles(캔버스 엔진 1개) · Sound · Toast
  components/
    window/                  창문 · 하늘 레이어 · 김 서린 창문 닦기·글씨 쓰기(시그니처) · 유리창 빗방울
    sheets/                  옷장(옷 갈아입히기) · 라디오(장르 다이얼 + 돌리는 손잡이) · 메모장(먹을거/할 일)
    MemoCard, Sheet, ShareSheet, CitySearch, RegionPicker(시·도→읍·면·동), DebugPanel, WeatherIcon, ui
  lib/
    openMeteo.ts             API 호출
    fetcher.ts               10분 캐시(sessionStorage) + AbortController + 오류 구분
    sky.ts                   WMO 코드 → 6가지 날씨, 일출·일몰 → 4가지 시간대, 색 팔레트
    recommend.ts             옷차림 추천 (옷 18벌, 옷마다 바람·비·눈·겹쳐 입기 특성)
    music.ts                 장르 13개 · 약 490곡, 날씨·시간대·계절에 맞춰 고르기 + 음원 사이트 검색 링크
    picks.ts                 먹을거·할 일 후보 (날씨·기온·계절·시간대 조건)
    korea.ts                 국내 행정구역 (시·도 → 시·군·구 → 구), 읍·면·동은 data/dong.json을 필요할 때 불러옴
    fogMask.ts               창문에 쓴 글씨를 공유 이미지로 넘겨 주는 곳
    particles.ts             비·눈·별 캔버스 (실제 풍속·풍향 반영)
    audio.ts                 Web Audio로 합성한 빗소리·바람·새·귀뚜라미·천둥
    shareImage.ts            공유용 카드 이미지를 캔버스로 그림 (창문에 쓴 글씨 포함)
  data/dong.json             읍·면·동 3,559곳의 중심 좌표 (scripts/gen-dong.mjs로 생성)
public/
  icon-*.jpg, favicon-32.jpg, apple-touch-icon.jpg   아이콘 (탭·홈 화면·링크 미리보기)
design/
  icon.svg                   아이콘 원본
scripts/
  gen-dong.mjs               행정동 경계 → dong.json 만들기 (`npm run gen:dong -- ver20261001`)
```

## 데이터 출처

- 날씨: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0)
- 읍·면·동 좌표: 본 데이터는 통계청 통계지리정보서비스(SGIS, https://sgis.kostat.go.kr)에서 공공누리 제1유형으로 개방한 행정동 경계를 가공한 것이며(가공: vuski/admdongkor, https://github.com/vuski/admdongkor), CC BY 4.0으로 배포됩니다. 이 앱은 그 경계에서 각 읍·면·동의 중심점만 계산해 씁니다.

## 개발용 디버그 패널

주소에 `?debug`를 붙이면(예: `#/city/서울?debug`) 왼쪽 아래에 날씨·시간대·바람·체감온도를 강제로 바꾸는 패널이 생깁니다.
